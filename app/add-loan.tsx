import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Modal, FlatList, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import { emit } from './events';
import { useAuth } from './useAuth';
import DateTimePicker from '@react-native-community/datetimepicker';

type Borrower = {
  id: string;
  name: string;
  phone: string | null;
};

export default function AddLoan() {
  const { session, loading } = useAuth();

  // Loan States
  const [amount, setAmount] = useState('');
  const [weeks, setWeeks] = useState('');
  const [interest, setInterest] = useState('');
  const [totalPayable, setTotalPayable] = useState(0);
  const [dueDate, setDueDate] = useState('');
  const [startDate, setStartDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Borrower States
  const [borrower, setBorrower] = useState<Borrower | null>(null);
  const [borrowers, setBorrowers] = useState<Borrower[]>([]);
  const [showBorrowers, setShowBorrowers] = useState(false);
  const [fetchingBorrowers, setFetchingBorrowers] = useState(true);

  // Fetch borrowers for logged-in user
  useEffect(() => {
    if (session) fetchBorrowers();
  }, [session]);

  const fetchBorrowers = async () => {
    setFetchingBorrowers(true);
    const { data, error } = await supabase
      .from('borrowers')
      .select('id, name, phone')
      .order('created_at', { ascending: false });

    if (error) Alert.alert('Error', error.message);
    else setBorrowers(data || []);

    setFetchingBorrowers(false);
  };

  // Calculate total amount with interest
  useEffect(() => {
    const loan = parseFloat(amount) || 0;
    const rate = parseFloat(interest) || 0;
    const interestAmount = (loan * rate) / 100;
    setTotalPayable(loan + interestAmount);
  }, [amount, interest]);

  // Recalculate due date when weeks or start date changes
  useEffect(() => {
    calculateDueDate(weeks, startDate);
  }, [weeks, startDate]);

  // Calculate due date based on weeks and start date
  const calculateDueDate = (w: string, start: Date) => {
    const numWeeks = parseInt(w) || 0;
    const date = new Date(start);
    date.setDate(date.getDate() + numWeeks * 7);
    setDueDate(date.toISOString().split('T')[0]); // YYYY-MM-DD format
  };

  // Save loan to Supabase
  const saveLoan = async () => {
    if (!borrower) return Alert.alert('Error', 'Please select a borrower');
    if (!amount || !weeks || !interest) return Alert.alert('Error', 'Please fill in all fields');

    const { error } = await supabase.from('loans').insert({
      borrower_id: borrower.id,
      amount: parseFloat(amount),
      paid_amount: 0, // initially zero
      weeks: parseInt(weeks),
      interest: parseFloat(interest),
      total_payable: totalPayable,
      start_date: startDate.toISOString().split('T')[0],
      due_date: dueDate,
      user_id: session?.user.id,
    });

    if (error) Alert.alert('Error', error.message);
    else {
      Alert.alert('Success', 'Loan added successfully!');
      // reset form
      setAmount('');
      setWeeks('');
      setInterest('');
      setTotalPayable(0);
      setDueDate('');
      setStartDate(new Date());
      setBorrower(null);
      // notify other parts of the app (dashboard) to refresh stats
      emit('loans-changed', { inserted: true });
    }
  };

  if (loading || fetchingBorrowers) {
    return (
      <View style={styles.center}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Add Loan</Text>

      {/* Borrower Selection */}
      <View style={styles.card}>
        <Text style={styles.section}>Borrower</Text>
        <TouchableOpacity style={styles.selectBox} onPress={() => setShowBorrowers(true)}>
          <Text style={styles.selectText}>{borrower ? borrower.name : 'Select Borrower'}</Text>
        </TouchableOpacity>
        {borrower && <Text style={styles.info}>Phone: {borrower.phone || 'Not provided'}</Text>}
      </View>

      {/* Loan Details */}
      <View style={styles.card}>
        <Text style={styles.section}>Loan Details</Text>
        <TextInput
          style={styles.input}
          placeholder="Loan Amount (K)"
          placeholderTextColor="#374151"
          keyboardType="numeric"
          value={amount}
          onChangeText={setAmount}
        />
        <TouchableOpacity style={styles.input} onPress={() => setShowDatePicker(true)}>
          <Text style={styles.selectText}>Start Date: {startDate.toDateString()}</Text>
        </TouchableOpacity>
        <TextInput
          style={styles.input}
          placeholder="Duration (Weeks)"
          placeholderTextColor="#374151"
          keyboardType="numeric"
          value={weeks}
          onChangeText={setWeeks}
        />
        <TextInput
          style={styles.input}
          placeholder="Interest Rate (%)"
          placeholderTextColor="#374151"
          keyboardType="numeric"
          value={interest}
          onChangeText={setInterest}
        />
        <Text style={styles.info}>Due Date: {dueDate || 'Auto calculated'}</Text>
        <Text style={styles.total}>Total Amount to Pay: <Text style={styles.amount}>K{totalPayable.toFixed(2)}</Text></Text>
      </View>

      {/* Save Button */}
      <TouchableOpacity style={styles.button} onPress={saveLoan}>
        <Text style={styles.buttonText}>Save Loan</Text>
      </TouchableOpacity>

      {/* Borrower Selection Modal */}
      <Modal visible={showBorrowers} animationType="slide">
        <View style={styles.modalContainer}>
          {/* Back Button */}
          <TouchableOpacity style={styles.backButton} onPress={() => setShowBorrowers(false)}>
            <Ionicons name="arrow-back" size={24} color="#4F46E5" />
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>

          <Text style={styles.modalTitle}>Select Borrower</Text>

          {borrowers.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No borrowers found.</Text>
            </View>
          ) : (
            <FlatList
              data={borrowers}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.borrowerItem}
                  onPress={() => {
                    setBorrower(item);
                    setShowBorrowers(false);
                  }}
                >
                  <Text style={styles.borrowerName}>{item.name}</Text>
                  <Text style={styles.borrowerPhone}>{item.phone || 'Not provided'}</Text>
                </TouchableOpacity>
              )}
            />
          )}
        </View>
      </Modal>
      {showDatePicker && (
        <DateTimePicker
          value={startDate}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) setStartDate(selectedDate);
          }}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEF2FF', padding: 15 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 10, color: '#111827' },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 15, marginBottom: 15, elevation: 3 },
  section: { fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
  input: { backgroundColor: '#F9FAFB', padding: 12, borderRadius: 12, marginBottom: 10 },
  info: { fontSize: 13, color: '#374151', marginBottom: 10 },
  total: { fontSize: 15, fontWeight: 'bold', marginTop: 10 },
  amount: { color: '#4F46E5' },
  button: { backgroundColor: '#4F46E5', padding: 15, borderRadius: 16, alignItems: 'center', marginBottom: 40 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  selectBox: { backgroundColor: '#F9FAFB', padding: 14, borderRadius: 12 },
  selectText: { color: '#374151' },
  modalContainer: { flex: 1, padding: 20, backgroundColor: '#EEF2FF' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
  borrowerItem: { backgroundColor: '#fff', padding: 15, borderRadius: 14, marginBottom: 10 },
  borrowerName: { fontSize: 16, fontWeight: 'bold' },
  borrowerPhone: { color: '#6B7280' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  backButton: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  backText: { color: '#4F46E5', fontSize: 16, marginLeft: 6, fontWeight: 'bold' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 50 },
  emptyText: { fontSize: 16, color: '#6B7280' },
});
