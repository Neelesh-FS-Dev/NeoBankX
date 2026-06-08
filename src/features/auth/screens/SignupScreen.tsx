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
import { useSignup } from '../hooks';
import { signupSchema, type SignupForm } from '../schema';

export function SignupScreen() {
  const { theme } = useTheme();
  const nav = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const signup = useSignup();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
    },
  });

  const fields: Array<{
    name: keyof SignupForm;
    label: string;
    keyboard?: 'email-address' | 'phone-pad';
    secure?: boolean;
  }> = [
    { name: 'firstName', label: 'First name' },
    { name: 'lastName', label: 'Last name' },
    { name: 'email', label: 'Email', keyboard: 'email-address' },
    { name: 'phone', label: 'Mobile number', keyboard: 'phone-pad' },
    { name: 'password', label: 'Password', secure: true },
  ];

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.title, { color: theme.colors.text }]}>
          Create account
        </Text>
        <Text style={[styles.sub, { color: theme.colors.textMuted }]}>
          Open your NeoBank X account in seconds
        </Text>

        {fields.map(f => (
          <Controller
            key={f.name}
            control={control}
            name={f.name}
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                label={f.label}
                autoCapitalize={f.name === 'email' ? 'none' : 'words'}
                keyboardType={f.keyboard}
                secureTextEntry={f.secure}
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                error={errors[f.name]?.message}
              />
            )}
          />
        ))}

        {signup.isError && (
          <Text style={[styles.apiError, { color: theme.colors.danger }]}>
            {(signup.error as Error).message}
          </Text>
        )}

        <Button
          label="Sign up"
          onPress={handleSubmit(d => signup.mutate(d))}
          loading={signup.isPending}
        />

        <Pressable onPress={() => nav.navigate('Login')} style={styles.link}>
          <Text style={{ color: theme.colors.textMuted }}>
            Already have an account?{' '}
            <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>
              Log in
            </Text>
          </Text>
        </Pressable>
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
});
