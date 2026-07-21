import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { supabase } from './supabaseClient';
import { emit } from './events';
import { useAuth } from './useAuth';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';

type PaymentHistoryItem = {
  id: string;
  borrower_name: string;
  loan_amount: number;
  paid_amount: number;
  paid_date: string;
};

export default function History() {
  const { session, loading } = useAuth();
  const [history, setHistory] = useState<PaymentHistoryItem[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (session) fetchHistory();
  }, [session]);

  const fetchHistory = async () => {
    setFetching(true);

    const { data, error } = await supabase
      .from('loans')
      .select('id, borrower_id (name), amount, paid_amount, updated_at, created_at')
      .eq('user_id', session?.user.id)
      .not('paid_amount', 'is', null)
      .order('updated_at', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) {
      Alert.alert('Error', error.message);
    } else {
      const formatted = data?.map((loan: any) => {
        const dateStr = loan.updated_at || loan.created_at || null;
        const paidDate = dateStr ? new Date(dateStr).toLocaleDateString() : 'Unknown';
        return {
          id: loan.id,
          borrower_name: loan.borrower_id.name,
          loan_amount: loan.amount,
          paid_amount: loan.paid_amount,
          paid_date: paidDate,
        };
      }) || [];

      setHistory(formatted);
    }

    setFetching(false);
  };

  const exportCSV = async () => {
    if (history.length === 0) {
      Alert.alert('No Data', 'No payment history to export.');
      return;
    }

    try {
      const csvHeader = 'Borrower Name,Loan Amount,Paid Amount,Paid Date\n';
      const csvData = history.map(item =>
        `"${item.borrower_name}",${item.loan_amount},${item.paid_amount},"${item.paid_date}"`
      ).join('\n');
      const csvContent = csvHeader + csvData;

      const fileUri = FileSystem.documentDirectory + 'payment_history.csv';
      await FileSystem.writeAsStringAsync(fileUri, csvContent, { encoding: FileSystem.EncodingType.UTF8 });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri);
      } else {
        Alert.alert('Error', 'Sharing is not available on this device.');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to export CSV: ' + error.message);
    }
  };

  const exportPDF = async () => {
    if (history.length === 0) {
      Alert.alert('No Data', 'No payment history to export.');
      return;
    }

    try {
      const htmlContent = `
        <html>
          <head>
            <style>
              table { width: 100%; border-collapse: collapse; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f2f2f2; }
            </style>
          </head>
          <body>
            <h1>Payment History</h1>
            <table>
              <tr>
                <th>Borrower Name</th>
                <th>Loan Amount</th>
                <th>Paid Amount</th>
                <th>Paid Date</th>
              </tr>
              ${history.map(item => `
                <tr>
                  <td>${item.borrower_name}</td>
                  <td>K${item.loan_amount}</td>
                  <td>K${item.paid_amount}</td>
                  <td>${item.paid_date}</td>
                </tr>
              `).join('')}
            </table>
          </body>
        </html>
      `;

      const { uri } = await Print.printToFileAsync({ html: htmlContent });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri);
      } else {
        Alert.alert('Error', 'Sharing is not available on this device.');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to export PDF: ' + error.message);
    }
  };

  const deleteLoan = async (id: string) => {
    Alert.alert('Confirm Delete', 'Are you sure you want to delete this record?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const { data, error } = await supabase.from('loans').delete().eq('id', id).select('id, paid_amount');
          if (error) Alert.alert('Error', error.message);
          else {
            // update local state and notify listeners that loans changed
            setHistory(prev => prev.filter(item => item.id !== id));
            // data may be an array of deleted rows
            emit('loans-changed', { deletedId: id, deletedRows: data });
          }
        },
      },
    ]);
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
      <Text style={styles.title}>Payment History</Text>

      <View style={styles.exportContainer}>
        <TouchableOpacity style={styles.exportBtn} onPress={exportCSV}>
          <Ionicons name="document-text" size={20} color="#fff" />
          <Text style={styles.exportText}>Export CSV</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.exportBtn} onPress={exportPDF}>
          <Ionicons name="document" size={20} color="#fff" />
          <Text style={styles.exportText}>Export PDF</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<Text style={styles.emptyText}>No payments found</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.name}>{item.borrower_name}</Text>
              <Ionicons name="checkmark-circle" size={22} color="#16A34A" />
            </View>

            <Text style={styles.detail}>Loan Amount: K{item.loan_amount}</Text>
            <Text style={styles.detail}>Paid Amount: K{item.paid_amount}</Text>
            <Text style={styles.date}>Paid on: {item.paid_date}</Text>

            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => deleteLoan(item.id)}
            >
              <Text style={styles.deleteText}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEF2FF', padding: 15 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 10, color: '#111827' },
  exportContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  exportBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#4F46E5', padding: 10, borderRadius: 12, flex: 1, marginHorizontal: 5 },
  exportText: { color: '#fff', fontWeight: 'bold', marginLeft: 5 },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 15, marginBottom: 12, elevation: 3 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 16, fontWeight: 'bold' },
  detail: { marginTop: 4, color: '#374151' },
  date: { marginTop: 6, fontSize: 13, color: '#16A34A', fontWeight: 'bold' },
  deleteBtn: { marginTop: 10, backgroundColor: '#EF4444', padding: 10, borderRadius: 12, alignItems: 'center' },
  deleteText: { color: '#fff', fontWeight: 'bold' },
  emptyText: { textAlign: 'center', marginTop: 40, color: '#6B7280' },
});
