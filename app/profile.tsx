import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { supabase } from './supabaseClient';
import { useAuth } from './useAuth';

export default function ProfileSettings() {
  const { session, profile, loading } = useAuth();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setPhone(profile.phone || '');
    }
  }, [profile]);

  const updateProfile = async () => {
    if (!fullName) return Alert.alert('Error', 'Full name cannot be empty');

    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName, phone })
      .eq('id', session?.user.id);

    setSaving(false);

    if (error) Alert.alert('Error', error.message);
    else Alert.alert('Success', 'Profile updated successfully');
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) Alert.alert('Error', error.message);
  };

  
  const handleChangePassword = () => router.push('/change-password');
  const handleToggleNotifications = () => router.push('/notifications');
  const handleToggleDarkMode = () => router.push('/dark-mode');
  const handleHelp = () => router.push('/help');
  const handleAbout = () => router.push('/about');

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4F46E5" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* PROFILE CARD */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={32} color="#4F46E5" />
        </View>

        <Text style={styles.name}>{fullName || 'User Name'}</Text>
        <Text style={styles.phone}>{phone || 'Phone not set'}</Text>

        <TextInput
          style={styles.input}
          value={fullName}
          onChangeText={setFullName}
          placeholder="Full Name"
          placeholderTextColor="#374151"
        />
        <TextInput
          style={styles.input}
          value={phone}
          onChangeText={setPhone}
          placeholder="Phone Number"
          placeholderTextColor="#374151"
          keyboardType="phone-pad"
        />
        <TouchableOpacity style={styles.saveBtn} onPress={updateProfile} disabled={saving}>
          <Text style={styles.saveText}>{saving ? 'Saving...' : 'Save Changes'}</Text>
        </TouchableOpacity>
      </View>

      {/* SETTINGS */}
      <View style={[styles.card, darkMode && { backgroundColor: '#0B1220' }]}>
        
        <SettingItem icon="lock-closed-outline" label="Change Password" onPress={handleChangePassword} />
        <SettingItem icon="notifications-outline" label={`Notifications ${notificationsEnabled ? 'On' : 'Off'}`} onPress={handleToggleNotifications} />
        <SettingItem icon="moon-outline" label={`Dark Mode ${darkMode ? 'On' : 'Off'}`} onPress={handleToggleDarkMode} />
      </View>

      {/* ACCOUNT */}
      <View style={[styles.card, darkMode && { backgroundColor: '#0B1220' }]}>
        <SettingItem icon="help-circle-outline" label="Help & Support" onPress={handleHelp} />
        <SettingItem icon="information-circle-outline" label="About App" onPress={handleAbout} />
        <SettingItem icon="log-out-outline" label="Logout" danger onPress={handleLogout} />
      </View>
    </ScrollView>
  );
}

function SettingItem({ icon, label, danger, onPress }: { icon: any; label: string; danger?: boolean; onPress?: () => void }) {
  return (
    <TouchableOpacity style={styles.item} onPress={onPress}>
      <Ionicons name={icon} size={22} color={danger ? '#DC2626' : '#4F46E5'} />
      <Text style={[styles.itemText, danger && { color: '#DC2626' }]}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEF2FF', padding: 15 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  profileCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
    elevation: 4,
  },
  avatar: {
    backgroundColor: '#EEF2FF',
    padding: 18,
    borderRadius: 40,
    marginBottom: 10,
  },
  name: { fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
  phone: { color: '#6B7280', marginBottom: 10 },
  input: {
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 12,
    width: '100%',
    marginBottom: 10,
  },
  saveBtn: {
    backgroundColor: '#4F46E5',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 5,
    width: '100%',
  },
  saveText: { color: '#fff', fontWeight: 'bold' },

  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    marginBottom: 15,
    overflow: 'hidden',
    elevation: 2,
  },
  item: { flexDirection: 'row', alignItems: 'center', padding: 15 },
  itemText: { flex: 1, marginLeft: 12, fontSize: 15, color: '#111827' },
});
