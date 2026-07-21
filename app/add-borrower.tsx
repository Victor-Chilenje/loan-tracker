import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useState } from 'react';
import { supabase } from './supabaseClient';
import { useAuth } from './useAuth';
import { useRouter } from 'expo-router';

export default function AddBorrower() {
  const { session } = useAuth();
  const router = useRouter();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const saveBorrower = async () => {
    if (!name) {
      return Alert.alert('Error', 'Please enter borrower name');
    }
    if (!session) {
      return Alert.alert('Error', 'User not logged in');
    }

    setLoading(true);

    const { error } = await supabase.from('borrowers').insert({
      name,           // matches your table column
      phone: phone || null, 
    });

    setLoading(false);

    if (error) {
      Alert.alert('Error', error.message);
    } else {
      Alert.alert('Success', 'Borrower added successfully!');
      // Optionally, navigate back
      router.back();
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Add Borrower</Text>

      <View style={styles.card}>
        <TextInput
          style={styles.input}
          placeholder="Full Name"
          placeholderTextColor="#374151"
          value={name}
          onChangeText={setName}
        />

        <TextInput
          style={styles.input}
          placeholder="Phone Number"
          placeholderTextColor="#374151"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
        />

        
      </View>

      <TouchableOpacity style={styles.button} onPress={saveBorrower} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? 'Saving...' : 'Save Borrower'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEF2FF',
    padding: 15,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 15,
    marginBottom: 20,
    elevation: 3,
  },
  input: {
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#4F46E5',
    padding: 15,
    borderRadius: 16,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
