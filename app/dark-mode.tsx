import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Stack } from 'expo-router';
import { useAppTheme } from './app-theme';

export default function DarkModePage() {
  const { themeChoice, setThemeChoice } = useAppTheme();

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Dark Mode' }} />
      <Text style={styles.title}>Theme</Text>

      <TouchableOpacity
        style={[styles.option, themeChoice === 'light' && styles.selected]}
        onPress={() => setThemeChoice('light')}
      >
        <Text style={styles.optionText}>Light</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.option, themeChoice === 'dark' && styles.selected]}
        onPress={() => setThemeChoice('dark')}
      >
        <Text style={styles.optionText}>Dark</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.option, themeChoice === 'system' && styles.selected]}
        onPress={() => setThemeChoice('system')}
      >
        <Text style={styles.optionText}>Use System</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEF2FF', padding: 20 },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 16 },
  option: { backgroundColor: '#fff', padding: 14, borderRadius: 10, marginBottom: 12 },
  optionText: { fontSize: 16 },
  selected: { borderWidth: 2, borderColor: '#4F46E5' },
});
