import React, { useContext } from 'react';
import { View, Text, Switch, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { AppContext } from '../context/AppProvider';

const AVAILABLE_CATEGORIES = ['business', 'technology', 'sports', 'health', 'entertainment'];

export default function SettingsScreen() {
  const ctx = useContext(AppContext);
  if (!ctx) return null;
  const { units, setUnits, selectedCategories, toggleCategory } = ctx;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Settings</Text>

      <View style={styles.row}>
        <Text style={styles.label}>Use Fahrenheit</Text>
        <Switch value={units === 'imperial'} onValueChange={(val) => setUnits(val ? 'imperial' : 'metric')} />
      </View>

      <Text style={styles.section}>News categories (tap to toggle)</Text>
      {AVAILABLE_CATEGORIES.map(cat => {
        const active = selectedCategories.includes(cat);
        return (
          <TouchableOpacity key={cat} style={styles.catRow} onPress={() => toggleCategory(cat)}>
            <Text style={{ textTransform: 'capitalize' }}>{cat}</Text>
            <View style={[styles.catBadge, active ? styles.catBadgeActive : styles.catBadgeInactive]}>
              <Text style={{ color: active ? '#fff' : '#333' }}>{active ? 'On' : 'Off'}</Text>
            </View>
          </TouchableOpacity>
        );
      })}

      <Text style={styles.note}>Note: Weather filters (cold/hot/cool) are applied automatically to the news query. Categories refine results further.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  label: { fontSize: 16 },
  section: { fontSize: 16, marginBottom: 8, fontWeight: '600' },
  catRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#eee' },
  catBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 },
  catBadgeActive: { backgroundColor: '#1e88e5' },
  catBadgeInactive: { backgroundColor: '#eee' },
  note: { marginTop: 16, color: '#666' },
});
