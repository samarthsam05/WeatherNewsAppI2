import React, { useContext } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Linking,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
  Switch,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppContext } from '../context/AppProvider';

const AVAILABLE_CATEGORIES = ['business', 'technology', 'sports', 'health', 'entertainment'];

export default function HomeScreen() {
  const ctx = useContext(AppContext);
  if (!ctx) return null;

  const {
    weather,
    news,
    loading,
    getLocationAndFetch,
    units,
    setUnits,
    selectedCategories,
    toggleCategory,
  } = ctx;

  const displayTemp = (w: any) => {
    if (!w) return '';
    return units === 'imperial'
      ? `${w.current?.temp_f}°F`
      : `${w.current?.temp_c}°C`;
  };

  const displayForecastTemp = (day: any) => {
    if (!day) return '';
    return units === 'imperial'
      ? `${day?.maxtemp_f}° / ${day?.mintemp_f}°F`
      : `${day?.maxtemp_c}° / ${day?.mintemp_c}°C`;
  };

  const forecastList = weather?.forecast?.forecastday || [];

  const renderArticle = ({ item }: any) => {
    const title = item.title || item.description || 'No title';
    const link = item.link || item.url || '';
    return (
      <TouchableOpacity style={styles.newsCard} onPress={() => link && Linking.openURL(link)}>
        <Text style={styles.newsTitle}>{title}</Text>
        {item.description ? <Text style={styles.newsDesc}>{item.description}</Text> : null}
        {item.pubDate ? (
          <Text style={styles.newsMeta}>{new Date(item.pubDate).toLocaleString()}</Text>
        ) : null}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f2f2f7' }}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.header}>Weather & News Aggregator</Text>

        {loading && !weather ? (
          <ActivityIndicator size="large" />
        ) : (
          weather && (
            <View style={styles.card}>
              <Text style={styles.city}>
                {weather.location?.name}, {weather.location?.country}
              </Text>
              <Text style={styles.temp}>
                {displayTemp(weather)} — {weather.current?.condition?.text}
              </Text>
              <Text style={styles.small}>Last Updated: {weather.current?.last_updated}</Text>

              <Text style={styles.subHeader}>5-day forecast</Text>
              <FlatList
                data={forecastList}
                horizontal
                keyExtractor={(it: any) => it.date}
                renderItem={({ item }: any) => (
                  <View style={styles.forecastItem}>
                    <Text style={styles.forecastDate}>{item.date}</Text>
                    <Text style={styles.forecastTemp}>{displayForecastTemp(item.day)}</Text>
                    <Text style={styles.forecastCondition}>{item.day?.condition?.text}</Text>
                  </View>
                )}
                showsHorizontalScrollIndicator={false}
              />
            </View>
          )
        )}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Latest News</Text>
          <TouchableOpacity onPress={() => getLocationAndFetch()}>
            <Text style={styles.refresh}>Refresh</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={news}
          keyExtractor={(item, idx) => (item.link || item.title || idx.toString()).toString()}
          renderItem={renderArticle}
          scrollEnabled={false}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={getLocationAndFetch} />}
          ListEmptyComponent={
            !loading ? <Text style={styles.noData}>No news found</Text> : null
          }
        />

        <View style={styles.card}>
          <Text style={styles.settingsTitle}>Settings</Text>

          <View style={styles.row}>
            <Text style={styles.label}>Use Fahrenheit</Text>
            <Switch
              value={units === 'imperial'}
              onValueChange={(val) => setUnits(val ? 'imperial' : 'metric')}
            />
          </View>

          <Text style={styles.section}>News categories (tap to toggle)</Text>
          {AVAILABLE_CATEGORIES.map((cat) => {
            const active = selectedCategories.includes(cat);
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.catRow, active && styles.catRowActive]}
                onPress={() => toggleCategory(cat)}
              >
                <Text style={{ textTransform: 'capitalize', flex: 1, fontSize: 16 }}>{cat}</Text>
                <View
                  style={[styles.catBadge, active ? styles.catBadgeActive : styles.catBadgeInactive]}>
                  <Text style={{ color: active ? '#fff' : '#333' }}>{active ? 'On' : 'Off'}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40 },
  header: { fontSize: 24, fontWeight: '700', marginBottom: 12, textAlign: 'center' },

  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },

  city: { fontSize: 18, fontWeight: '700', marginBottom: 4 },
  temp: { fontSize: 16, marginTop: 4 },
  small: { fontSize: 12, color: '#666', marginTop: 6 },
  subHeader: { fontSize: 16, fontWeight: '600', marginTop: 14, marginBottom: 8 },

  forecastItem: {
    padding: 10,
    marginRight: 12,
    backgroundColor: '#f1f8ff',
    borderRadius: 8,
    width: 120,
  },
  forecastDate: { fontWeight: '700', marginBottom: 4 },
  forecastTemp: { fontSize: 14, marginBottom: 2 },
  forecastCondition: { fontSize: 12, color: '#555' },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 20, fontWeight: '700' },
  refresh: { color: '#1e88e5', fontSize: 16 },

  newsCard: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    marginBottom: 12,
    elevation: 2,
  },
  newsTitle: { fontSize: 16, fontWeight: '600', marginBottom: 6 },
  newsMeta: { fontSize: 12, color: '#777', marginTop: 4 },
  newsDesc: { fontSize: 14, color: '#444' },
  noData: { textAlign: 'center', marginVertical: 20, color: '#555' },

  settingsTitle: { fontSize: 20, fontWeight: '700', marginBottom: 16 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  label: { fontSize: 16 },
  section: { fontSize: 16, marginBottom: 12, fontWeight: '600' },

  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  catRowActive: { backgroundColor: '#e3f2fd' },
  catBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 },
  catBadgeActive: { backgroundColor: '#1e88e5' },
  catBadgeInactive: { backgroundColor: '#eee' },
});
