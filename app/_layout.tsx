import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { AppThemeProvider, getEffectiveColorScheme, useAppTheme } from './app-theme';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  function Inner() {
    // read effective scheme from context or fall back to system
    const { themeChoice } = useAppTheme();
    const effective = getEffectiveColorScheme(themeChoice);

    return (
      <ThemeProvider value={effective === 'light' ? DefaultTheme : DarkTheme}>
        <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ title: 'Login' }} />
        <Stack.Screen name="register" options={{ title: 'Register' }} />
        <Stack.Screen name="dashboard" options={{ title: 'Dashboard' }} />
        <Stack.Screen name="add-loan" options={{ title: 'Add Loan' }} />
        <Stack.Screen name="view-loans" options={{ title: 'View Loans' }} />
        <Stack.Screen name="history" options={{ title: 'History' }} />
        <Stack.Screen name="borrowers" options={{ title: 'Borrowers' }} />
        <Stack.Screen name="add-borrower" options={{ title: 'Add Borrower' }} />
        <Stack.Screen name="profile" options={{ title: 'Profile' }} />
        <Stack.Screen name="edit-profile" options={{ title: 'Edit Profile' }} />
        <Stack.Screen name="change-password" options={{ title: 'Change Password' }} />
        <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
        <Stack.Screen name="dark-mode" options={{ title: 'Dark Mode' }} />
        <Stack.Screen name="help" options={{ title: 'Help & Support' }} />
        <Stack.Screen name="about" options={{ title: 'About' }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    );
  }

  return (
    <AppThemeProvider>
      <Inner />
    </AppThemeProvider>
  );
}
