import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import { supabase } from './supabaseClient';
import { useAuth } from './useAuth';

export default function ChangePassword() {
  const { session, loading } = useAuth();
  const router = useRouter();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChangePassword = async () => {
    if (!session) return Alert.alert('Error', 'You must be logged in to change your password');
    if (!newPassword) return Alert.alert('Error', 'Please enter a new password');
    if (newPassword !== confirmPassword) return Alert.alert('Error', 'Passwords do not match');
    if (newPassword.length < 6) return Alert.alert('Error', 'Password must be at least 6 characters');

    setSaving(true);
    try {
      // Supabase client-side password update for the authenticated user
      // Note: behavior depends on Supabase client version; this is the standard API
      const { error } = await supabase.auth.updateUser({ password: newPassword } as any);
      setSaving(false);
      if (error) Alert.alert('Error', error.message || 'Failed to update password');
      else {
        Alert.alert('Success', 'Password updated successfully');
        router.back();
      }
    } catch (err: any) {
      setSaving(false);
      Alert.alert('Error', err.message || 'Failed to update password');
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4F46E5" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Change Password' }} />
      <Text style={styles.title}>Change Password</Text>

      <TextInput
        style={styles.input}
        placeholder="New password"
        placeholderTextColor="#374151"
        secureTextEntry
        value={newPassword}
        onChangeText={setNewPassword}
      />

      <TextInput
        style={styles.input}
        placeholder="Confirm password"
        placeholderTextColor="#374151"
        secureTextEntry
        value={confirmPassword}
        onChangeText={setConfirmPassword}
      />

      <TouchableOpacity style={styles.button} onPress={handleChangePassword} disabled={saving}>
        <Text style={styles.buttonText}>{saving ? 'Saving...' : 'Change Password'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEF2FF', padding: 20, justifyContent: 'center' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 12, textAlign: 'center' },
  input: { backgroundColor: '#fff', padding: 12, borderRadius: 10, marginBottom: 12 },
  button: { backgroundColor: '#4F46E5', padding: 14, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold' },
});
