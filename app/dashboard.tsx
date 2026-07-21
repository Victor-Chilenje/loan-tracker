import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { subscribe } from './events';
import { useAuth } from './useAuth';
import { supabase } from './supabaseClient';

export default function Dashboard() {
  const router = useRouter();
  const { session, profile, loading } = useAuth();

  const [stats, setStats] = useState({
    totalLoans: 0,
    amountOwed: 0,
    amountPaid: 0,
    pending: 0,
    dueToday: 0,
    overdue: 0,
  });
  const [fetching, setFetching] = useState(true);

  // Protect route
  useEffect(() => {
    if (!loading && !session) {
      router.replace('/login');
    }
  }, [loading, session]);

  useEffect(() => {
    if (session) fetchStats();

    // Subscribe to loans changes to refresh stats in real-time
    const unsub = subscribe('loans-changed', () => {
      if (session) fetchStats();
    });

    return unsub; // Cleanup subscription on unmount
  }, [session]);

  const fetchStats = async () => {
    setFetching(true);
    const userId = session?.user.id;
    if (!userId) return;

    const { data, error } = await supabase
      .from('loans')
      .select('id, amount, paid_amount, total_payable, due_date')
      .eq('user_id', userId);

    if (error) {
      console.error(error.message);
      setFetching(false);
      return;
    }

    if (data) {
      const totalLoans = data.length;
      const amountPaid = data.reduce((sum, loan) => sum + (loan.paid_amount || 0), 0);
      const amountOwed = data.reduce(
        (sum, loan) => sum + ((loan.total_payable || loan.amount) - (loan.paid_amount || 0)),
        0
      );
      const pending = data.filter(
        loan => ((loan.total_payable || loan.amount) - (loan.paid_amount || 0)) > 0
      ).length;

      const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
      const dueToday = data.filter(loan => loan.due_date === today && ((loan.total_payable || loan.amount) - (loan.paid_amount || 0)) > 0).length;
      const overdue = data.filter(
        loan => loan.due_date < today && ((loan.total_payable || loan.amount) - (loan.paid_amount || 0)) > 0
      ).length;

      setStats({ totalLoans, amountOwed, amountPaid, pending, dueToday, overdue });
    }

    setFetching(false);
  };

  if (loading || fetching) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4F46E5" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello {profile?.full_name || 'User'} 👋</Text>
          <Text style={styles.phone}>{profile?.phone || 'Phone not set'}</Text>
        </View>
        <Ionicons name="notifications-outline" size={24} color="#fff" />
      </View>

      {/* STATS CARD */}
      <View style={styles.card}>
        <View style={styles.statsGrid}>
          <Stat value={stats.totalLoans} label="Total Loans" />
          <Stat value={`K${stats.amountOwed}`} label="Amount Owed" />
          <Stat value={`K${stats.amountPaid}`} label="Amount Paid" />
          <Stat value={stats.pending} label="Pending" />
          <Stat value={stats.dueToday} label="Due Today" />
          <Stat value={stats.overdue} label="Overdue" />
        </View>
      </View>

      {/* QUICK ACTIONS */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <Action icon="add-circle-outline" label="Add Loan" onPress={() => router.push('/add-loan')} />
          <Action icon="eye-outline" label="View Loans" onPress={() => router.push('/view-loans')} />
          <Action icon="people-outline" label="Borrowers" onPress={() => router.push('/borrowers')} />
          <Action icon="time-outline" label="History" onPress={() => router.push('/history')} />
          <Action icon="person-outline" label="Profile" onPress={() => router.push('/profile')} />
          <Action icon="add-outline" label="Add Borrower" onPress={() => router.push('/add-borrower')} />
        </View>
      </View>
    </ScrollView>
  );
}

/* STAT COMPONENT */
function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <View style={styles.statItem}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

/* ACTION COMPONENT */
function Action({ icon, label, onPress }: { icon: any; label: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.actionBtn} onPress={onPress}>
      <View style={styles.iconBox}>
        <Ionicons name={icon} size={24} color="#4F46E5" />
      </View>
      <Text style={styles.actionText}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEF2FF' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  /* HEADER */
  header: {
    backgroundColor: '#4F46E5',
    padding: 20,
    paddingTop: 50,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  phone: { color: '#E0E7FF', marginTop: 4 },

  /* CARDS */
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 15,
    marginHorizontal: 15,
    marginTop: 15,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
  },

  /* STATS */
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  statItem: {
    width: '30%',
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 14,
    alignItems: 'center',
    marginVertical: 8,
  },
  statValue: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  statLabel: { fontSize: 12, color: '#6B7280', marginTop: 4, textAlign: 'center' },

  /* ACTIONS */
  sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 10, color: '#111827' },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  actionBtn: { width: '30%', alignItems: 'center', marginVertical: 12 },
  iconBox: { backgroundColor: '#EEF2FF', padding: 14, borderRadius: 16, marginBottom: 6 },
  actionText: { fontSize: 12, color: '#111827', textAlign: 'center' },
});
