import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert, TextInput, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { supabase } from './supabaseClient';
import { emit } from './events';
import { useAuth } from './useAuth';

type Borrower = {
  id: string;
  name: string;
  phone: string | null;
};

export default function Borrowers() {
  const { session, loading } = useAuth();
  const [borrowers, setBorrowers] = useState<Borrower[]>([]);
  const [fetching, setFetching] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [newBorrowerName, setNewBorrowerName] = useState('');
  const [newBorrowerPhone, setNewBorrowerPhone] = useState('');

  useEffect(() => {
    if (session) fetchBorrowers();
  }, [session]);

  const fetchBorrowers = async () => {
    setFetching(true);

    const { data, error } = await supabase
      .from('borrowers')
      .select('id, name, phone')
      .eq('user_id', session?.user.id)  // filter by logged-in user
      .order('created_at', { ascending: false });

    if (error) Alert.alert('Error', error.message);
    else setBorrowers(data || []);

    setFetching(false);
  };

  const deleteBorrower = (id: string) => {
    Alert.alert('Confirm Delete', 'Are you sure you want to delete this borrower?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const { error } = await supabase.from('borrowers').delete().eq('id', id);
          if (error) Alert.alert('Error', error.message);
          else {
            setBorrowers(prev => prev.filter(b => b.id !== id));
            emit('borrowers-changed', { deletedId: id });
          }
        },
      },
    ]);
  };

  const addBorrower = async () => {
    if (!newBorrowerName) return Alert.alert('Error', 'Please enter borrower name');

    const { error } = await supabase.from('borrowers').insert({
      name: newBorrowerName,
      phone: newBorrowerPhone || null,
      user_id: session?.user.id,  // assign borrower to current user
    });

    if (error) Alert.alert('Error', error.message);
    else {
      setNewBorrowerName('');
      setNewBorrowerPhone('');
      setModalVisible(false);
      fetchBorrowers();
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
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Borrowers</Text>
        <TouchableOpacity onPress={() => setModalVisible(true)}>
          <Ionicons name="add-circle" size={34} color="#4F46E5" />
        </TouchableOpacity>
      </View>

      {/* Borrowers List */}
      <FlatList
        data={borrowers}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<Text style={styles.emptyText}>No borrowers added yet</Text>}
        renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.name}>{item.name}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name="person-outline" size={22} color="#4F46E5" />
                  <TouchableOpacity onPress={() => deleteBorrower(item.id)} style={{ marginLeft: 12 }}>
                    <Ionicons name="trash-outline" size={20} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>
              <Text style={styles.detail}>Phone: {item.phone || 'Not provided'}</Text>
            </View>
        )}
      />

      {/* Modal for Adding Borrower */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Borrower</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Name"
              placeholderTextColor="#374151"
              value={newBorrowerName}
              onChangeText={setNewBorrowerName}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Phone (optional)"
              placeholderTextColor="#374151"
              value={newBorrowerPhone}
              onChangeText={setNewBorrowerPhone}
              keyboardType="phone-pad"
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalBtn} onPress={addBorrower}>
                <Text style={styles.modalBtnText}>Add</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: '#ccc' }]}
                onPress={() => setModalVisible(false)}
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

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEF2FF', padding: 15 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  title: { fontSize: 22, fontWeight: 'bold' },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 15, marginBottom: 12, elevation: 3 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 16, fontWeight: 'bold' },
  detail: { marginTop: 4, color: '#374151' },
  emptyText: { textAlign: 'center', marginTop: 40, color: '#6B7280' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  modalContainer: { flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 20, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  modalInput: { backgroundColor: '#F3F4F6', padding: 12, borderRadius: 12, marginBottom: 12 },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  modalBtn: { flex: 1, backgroundColor: '#4F46E5', padding: 12, borderRadius: 12, marginHorizontal: 5, alignItems: 'center' },
  modalBtnText: { color: '#fff', fontWeight: 'bold' },
});
