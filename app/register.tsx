import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ImageBackground,
  ScrollView,
  Alert,
} from 'react-native';
import { useState } from 'react';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from './supabaseClient';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleRegister = async () => {
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    try {
      // 1️⃣ Sign up user
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (signUpError) throw signUpError;

      // 2️⃣ Insert into profiles table
      if (signUpData.user) {
        const { error: profileError } = await supabase.from('profiles').insert({
          id: signUpData.user.id, // RLS requires auth.uid() = id
          full_name: name,
          phone,
          email,
        });

        if (profileError) throw profileError;

        Alert.alert(
          'Success',
          'Account created successfully! Please check your email to confirm your account.'
        );

        // Optionally, you can navigate to login screen after signup
      }
    } catch (error: any) {
      Alert.alert('Registration Error', error.message);
    }
  };

  return (
    <ImageBackground
      source={require('@/assets/images/logo.png')} // replace with your background
      style={styles.background}
      resizeMode="cover"
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.container}>
          <Image
            source={require('@/assets/images/logo.png')} // replace with your logo
            style={styles.logo}
          />

          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Sign up to start managing your loans</Text>

          <View style={styles.form}>
            {/* Full Name */}
            <View style={styles.inputWrapper}>
              <Ionicons name="person-outline" size={20} color="#6B7280" style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder="Full Name"
                value={name}
                onChangeText={setName}
                placeholderTextColor="#374151"
              />
            </View>

            {/* Phone */}
            <View style={styles.inputWrapper}>
              <Ionicons name="call-outline" size={20} color="#6B7280" style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder="Phone Number"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                placeholderTextColor="#374151"
              />
            </View>

            {/* Email */}
            <View style={styles.inputWrapper}>
              <Ionicons name="mail-outline" size={20} color="#6B7280" style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                placeholderTextColor="#374151"
              />
            </View>

            {/* Password */}
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={20} color="#6B7280" style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                placeholderTextColor="#374151"
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowPassword(!showPassword)}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color="#6B7280"
                />
              </TouchableOpacity>
            </View>

            {/* Confirm Password */}
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={20} color="#6B7280" style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder="Confirm Password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
                placeholderTextColor="#374151"
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                <Ionicons
                  name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color="#6B7280"
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.button} onPress={handleRegister}>
              <Text style={styles.buttonText}>Sign Up</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.loginText}>
            Already have an account?{' '}
            <Link href="/login" style={styles.loginLink}>
              Login
            </Link>
          </Text>
        </View>
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  scrollContainer: { flexGrow: 1 },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  logo: { width: 100, height: 100, marginBottom: 25, borderRadius: 50 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginBottom: 6, textAlign: 'center' },
  subtitle: { fontSize: 14, color: '#E5E7EB', marginBottom: 20, textAlign: 'center' },
  form: { width: '100%', backgroundColor: '#fff', borderRadius: 20, padding: 20, elevation: 5 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', position: 'relative' },
  icon: { position: 'absolute', left: 12, zIndex: 1 },
  eyeIcon: { position: 'absolute', right: 12, zIndex: 1 },
  input: { flex: 1, backgroundColor: '#F3F4F6', paddingVertical: 14, paddingHorizontal: 40, borderRadius: 12, marginBottom: 12, fontSize: 14, color: '#111827' },
  button: { backgroundColor: '#2563EB', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 5 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  loginText: { marginTop: 15, fontSize: 14, color: '#E5E7EB', textAlign: 'center' },
  loginLink: { color: '#2563EB', fontWeight: 'bold' },
});
