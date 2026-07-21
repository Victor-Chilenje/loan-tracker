import { View, Text, StyleSheet, FlatList, ActivityIndicator, Alert, TouchableOpacity, TextInput, Modal } from 'react-native';
import { useEffect, useState } from 'react';
import { supabase } from './supabaseClient';
import { emit } from './events';
import { useAuth } from './useAuth';

type Loan = {
  id: string;
  borrower_name: string;
  amount: number;
  total_payable: number;
  paid_amount: number;
  due_date: string;
  status: 'pending' | 'paid' | 'overdue';
};

export default function Loans() {
  const { session, loading } = useAuth();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [fetching, setFetching] = useState(true);

  // Partial payment modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');

  useEffect(() => {
    if (session) fetchLoans();
  }, [session]);

  const fetchLoans = async () => {
    setFetching(true);

    const { data, error } = await supabase
      .from('loans')
      .select('id, borrower_id (name), amount, total_payable, paid_amount, due_date, status')
      .eq('user_id', session?.user.id)
      .order('created_at', { ascending: false });

    if (error) Alert.alert('Error', error.message);
    else {
      const formatted = data?.map((loan: any) => ({
        id: loan.id,
        borrower_name: loan.borrower_id.name,
        amount: loan.amount,
        total_payable: loan.total_payable,
        paid_amount: loan.paid_amount || 0,
        due_date: loan.due_date,
        status: loan.status,
      })) || [];

      setLoans(formatted);
    }

    setFetching(false);
  };

  const markAsPaid = async (loan: Loan) => {
    const { error } = await supabase
      .from('loans')
      .update({
        paid_amount: loan.total_payable,
        status: 'paid',
      })
      .eq('id', loan.id);

    if (error) Alert.alert('Error', error.message);
    else {
      fetchLoans();
      emit('loans-changed', { updated: true });
    }
  };

  const addPartialPayment = async () => {
    if (!selectedLoan) return;
    const payment = parseFloat(paymentAmount);
    if (isNaN(payment) || payment <= 0) {
      return Alert.alert('Error', 'Enter a valid payment amount');
    }

    const newPaidAmount = selectedLoan.paid_amount + payment;
    const newStatus = newPaidAmount >= selectedLoan.total_payable ? 'paid' : selectedLoan.status;

    const { error } = await supabase
      .from('loans')
      .update({
        paid_amount: newPaidAmount,
        status: newStatus,
      })
      .eq('id', selectedLoan.id);

    if (error) Alert.alert('Error', error.message);
    else {
      fetchLoans();
      emit('loans-changed', { updated: true });
      setModalVisible(false);
      setPaymentAmount('');
    }
  };

  if (loading || fetching) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4F46E5" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Loans</Text>

      <FlatList
        data={loans}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<Text style={styles.emptyText}>No loans found</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.name}>{item.borrower_name}</Text>
              <Status status={item.status} />
            </View>

            <Text style={styles.detail}>Loan Amount: K{item.amount}</Text>
            <Text style={styles.detail}>Total Payable: K{item.total_payable}</Text>
            <Text style={styles.detail}>Paid Amount: K{item.paid_amount}</Text>
            <Text style={styles.detail}>Due Date: {item.due_date}</Text>

            {/* Buttons */}
            {item.status !== 'paid' && (
              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={[styles.button, { backgroundColor: '#4F46E5' }]}
                  onPress={() => markAsPaid(item)}
                >
                  <Text style={styles.buttonText}>Mark as Paid</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.button, { backgroundColor: '#10B981' }]}
                  onPress={() => {
                    setSelectedLoan(item);
                    setModalVisible(true);
                  }}
                >
                  <Text style={styles.buttonText}>Add Payment</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      />

      {/* Partial Payment Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Payment</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Amount"
              placeholderTextColor="#374151"
              keyboardType="numeric"
              value={paymentAmount}
              onChangeText={setPaymentAmount}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalBtn} onPress={addPartialPayment}>
                <Text style={styles.modalBtnText}>Submit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: '#ccc' }]}
                onPress={() => {
                  setModalVisible(false);
                  setPaymentAmount('');
                }}
              >
                <Text style={styles.modalBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

/* STATUS BADGE */
function Status({ status }: { status: string }) {
  let bg = '#FEF3C7';
  let text = '#92400E';
  let label = 'Pending';

  if (status === 'paid') {
    bg = '#DCFCE7';
    text = '#166534';
    label = 'Paid';
  }

  if (status === 'overdue') {
    bg = '#FEE2E2';
    text = '#991B1B';
    label = 'Overdue';
  }

  return (
    <View style={[styles.statusBadge, { backgroundColor: bg }]}>
      <Text style={[styles.statusText, { color: text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEF2FF', padding: 15 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 10 },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 15, marginBottom: 12, elevation: 3 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 16, fontWeight: 'bold' },
  detail: { marginTop: 4, color: '#374151' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 12, fontWeight: 'bold' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { textAlign: 'center', marginTop: 40, color: '#6B7280' },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  button: { flex: 1, padding: 10, borderRadius: 12, alignItems: 'center', marginHorizontal: 5 },
  buttonText: { color: '#fff', fontWeight: 'bold' },
  modalContainer: { flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 20, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  modalInput: { backgroundColor: '#F3F4F6', padding: 12, borderRadius: 12, marginBottom: 12 },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  modalBtn: { flex: 1, backgroundColor: '#4F46E5', padding: 12, borderRadius: 12, marginHorizontal: 5, alignItems: 'center' },
  modalBtnText: { color: '#fff', fontWeight: 'bold' },
});
