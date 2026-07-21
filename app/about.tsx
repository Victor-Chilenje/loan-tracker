import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Stack } from 'expo-router';
import { supabase } from './supabaseClient';
import { useAuth } from './useAuth';

export default function About() {
  const { session } = useAuth();

  const handleDeleteAccount = () => {
    Alert.alert('Delete Account', 'Are you sure you want to delete your account? This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            // delete user-related rows where possible
            if (session?.user?.id) {
              await supabase.from('loans').delete().eq('user_id', session.user.id);
              await supabase.from('profiles').delete().eq('id', session.user.id);
            }

            // Note: deleting the Auth user requires a service role key on the server.
            // Here we sign the user out after removing their app data rows.
            await supabase.auth.signOut();
            Alert.alert('Account Deleted', 'Your account data has been removed locally. To fully remove your Auth account contact support.');
          } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to delete account');
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'About App' }} />
      <Text style={styles.title}>About Loan Tracker</Text>
      <Text style={styles.message}>Loan Tracker v1.0 — lightweight loan manager</Text>

      <TouchableOpacity style={styles.deleteBtn} onPress={handleDeleteAccount}>
        <Text style={styles.deleteText}>Delete Account</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEF2FF', padding: 20, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
  message: { color: '#6B7280', marginBottom: 20 },
  deleteBtn: { backgroundColor: '#EF4444', padding: 12, borderRadius: 12 },
  deleteText: { color: '#fff', fontWeight: 'bold' },
});
