import { View, Text, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';

export default function Notifications() {
  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Notifications' }} />
      <Text style={styles.title}>Notifications</Text>
      <Text style={styles.message}>Coming soon...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEF2FF', padding: 20, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
  message: { color: '#6B7280' },
});
