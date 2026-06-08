import React from 'react';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../../components/primitives/Button';
import { TextField } from '../../../components/primitives/TextField';
import { useTheme } from '../../../theme/ThemeProvider';
import type { AuthStackParamList } from '../../../app/navigation/types';
import { useLogin } from '../hooks';
import { loginSchema, type LoginForm } from '../schema';

export function LoginScreen() {
  const { theme } = useTheme();
  const nav = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const login = useLogin();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: 'admin@neobankx.dev', password: 'Password@123' },
  });

  const onSubmit = (form: LoginForm) => login.mutate(form);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.title, { color: theme.colors.text }]}>
          Welcome back
        </Text>
        <Text style={[styles.sub, { color: theme.colors.textMuted }]}>
          Log in to your NeoBank X account
        </Text>

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              label="Email"
              autoCapitalize="none"
              keyboardType="email-address"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.email?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              label="Password"
              secureTextEntry
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.password?.message}
            />
          )}
        />

        {login.isError && (
          <Text style={[styles.apiError, { color: theme.colors.danger }]}>
            {(login.error as Error).message}
          </Text>
        )}

        <Button
          label="Log in"
          onPress={handleSubmit(onSubmit)}
          loading={login.isPending}
        />

        <Pressable onPress={() => nav.navigate('Signup')} style={styles.link}>
          <Text style={{ color: theme.colors.textMuted }}>
            New here?{' '}
            <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>
              Create an account
            </Text>
          </Text>
        </Pressable>

        <Text style={[styles.hint, { color: theme.colors.textMuted }]}>
          Demo: admin@neobankx.dev / Password@123
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 24, paddingTop: 48 },
  title: { fontSize: 28, fontWeight: '800' },
  sub: { fontSize: 15, marginTop: 6, marginBottom: 28 },
  apiError: { fontSize: 13, marginBottom: 12 },
  link: { marginTop: 20, alignItems: 'center' },
  hint: { fontSize: 12, textAlign: 'center', marginTop: 24 },
});
