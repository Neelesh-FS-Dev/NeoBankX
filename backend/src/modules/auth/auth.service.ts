import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { createHash } from 'node:crypto';
import { PrismaService } from '../../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/token.dto';
import { JwtPayload } from './strategies/jwt.strategy';

const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  // ── token helpers ─────────────────────────────────────────────────────────
  private async signTokens(payload: JwtPayload) {
    const accessToken = await this.jwt.signAsync(payload, {
      secret: this.config.get<string>('jwt.accessSecret'),
      expiresIn: this.config.get<number>('jwt.accessTtl'),
    });
    const refreshToken = await this.jwt.signAsync(payload, {
      secret: this.config.get<string>('jwt.refreshSecret'),
      expiresIn: this.config.get<number>('jwt.refreshTtl'),
    });
    return { accessToken, refreshToken };
  }

  private async persistSession(userId: string, refreshToken: string, deviceId?: string) {
    const ttl = this.config.get<number>('jwt.refreshTtl', 2592000);
    await this.prisma.session.create({
      data: {
        userId,
        deviceId: deviceId ?? null,
        refreshTokenHash: sha256(refreshToken),
        expiresAt: new Date(Date.now() + ttl * 1000),
      },
    });
  }

  // ── public API ────────────────────────────────────────────────────────────
  async register(dto: RegisterDto) {
    const exists = await this.prisma.user.findFirst({
      where: { OR: [{ email: dto.email }, { phone: dto.phone }] },
    });
    if (exists) throw new ConflictException('Email or phone already registered');

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const referralCode = `NEOX${sha256(dto.email).slice(0, 6).toUpperCase()}`;

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        phone: dto.phone,
        passwordHash,
        firstName: dto.firstName,
        lastName: dto.lastName,
        status: 'ACTIVE',
        profileCompletion: 30,
        rewardAccount: { create: { referralCode } },
      },
    });

    const payload: JwtPayload = { sub: user.id, email: user.email, role: user.role };
    const tokens = await this.signTokens(payload);
    await this.persistSession(user.id, tokens.refreshToken);
    await this.audit(user.id, 'AUTH_REGISTER');
    return { user: this.sanitize(user), ...tokens };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid credentials');
    }
    if (user.status === 'BLOCKED' || user.status === 'SUSPENDED') {
      throw new UnauthorizedException(`Account is ${user.status.toLowerCase()}`);
    }

    const payload: JwtPayload = { sub: user.id, email: user.email, role: user.role };
    const tokens = await this.signTokens(payload);
    await this.persistSession(user.id, tokens.refreshToken, dto.deviceId);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date(), failedLoginCount: 0 },
    });
    await this.audit(user.id, 'AUTH_LOGIN');
    return { user: this.sanitize(user), ...tokens };
  }

  async refresh(refreshToken: string) {
    let payload: JwtPayload;
    try {
      payload = await this.jwt.verifyAsync<JwtPayload>(refreshToken, {
        secret: this.config.get<string>('jwt.refreshSecret'),
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const session = await this.prisma.session.findFirst({
      where: { userId: payload.sub, refreshTokenHash: sha256(refreshToken), revokedAt: null },
    });
    if (!session || session.expiresAt < new Date()) {
      throw new UnauthorizedException('Session expired or revoked');
    }

    const tokens = await this.signTokens({ sub: payload.sub, email: payload.email, role: payload.role });
    // rotate
    await this.prisma.session.update({
      where: { id: session.id },
      data: { refreshTokenHash: sha256(tokens.refreshToken) },
    });
    return tokens;
  }

  async logout(userId: string, refreshToken: string) {
    await this.prisma.session.updateMany({
      where: { userId, refreshTokenHash: sha256(refreshToken), revokedAt: null },
      data: { revokedAt: new Date() },
    });
    await this.audit(userId, 'AUTH_LOGOUT');
    return { message: 'Logged out' };
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    if (!(await bcrypt.compare(dto.currentPassword, user.passwordHash))) {
      throw new UnauthorizedException('Current password is incorrect');
    }
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash: await bcrypt.hash(dto.newPassword, 10) },
    });
    // revoke all other sessions for safety
    await this.prisma.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    await this.audit(userId, 'AUTH_PASSWORD_CHANGE');
    return { message: 'Password updated. Please log in again.' };
  }

  async forgotPassword(email: string) {
    // Mock: in a real system we'd email a reset link. Here we just acknowledge.
    const user = await this.prisma.user.findUnique({ where: { email } });
    return {
      message: 'If an account exists for this email, a reset link has been sent.',
      // dev convenience only — never expose this in production
      devResetToken: user ? sha256(`${user.id}:${Date.now()}`).slice(0, 24) : undefined,
    };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: { rewardAccount: true, _count: { select: { accounts: true, cards: true } } },
    });
    return this.sanitize(user);
  }

  // ── helpers ────────────────────────────────────────────────────────────────
  private sanitize<T extends { passwordHash?: string; mpinHash?: string | null }>(user: T) {
    const { passwordHash, mpinHash, ...rest } = user as any;
    return rest;
  }

  private async audit(userId: string, action: string) {
    await this.prisma.auditLog.create({
      data: { userId, action, entityType: 'User', entityId: userId },
    });
  }
}
