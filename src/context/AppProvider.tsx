import React, { createContext, useEffect, useState } from 'react';
import { PermissionsAndroid, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Geolocation from 'react-native-geolocation-service';
import axios from 'axios';

type AppContextType = {
  units: 'metric' | 'imperial';
  setUnits: (u: 'metric' | 'imperial') => Promise<void>;
  weather: any | null;
  news: any[];
  loading: boolean;
  newsError: string | null;
  getLocationAndFetch: () => Promise<void>;
  selectedCategories: string[];
  toggleCategory: (cat: string) => Promise<void>;
};

export const AppContext = createContext<AppContextType | null>(null);

const WEATHER_API_KEY = 'ae6d3d4d607c4ac38eb83835251809';
const NEWS_API_KEY = 'pub_03c60a2e2c974b618f5c1226d6e259bf';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [units, setUnitsState] = useState<'metric' | 'imperial'>('metric');
  const [weather, setWeather] = useState<any | null>(null);
  const [news, setNews] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [newsError, setNewsError] = useState<string | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const s = await AsyncStorage.getItem('@units');
        if (s === 'metric' || s === 'imperial') setUnitsState(s);
        const cats = await AsyncStorage.getItem('@categories');
        if (cats) setSelectedCategories(JSON.parse(cats));
      } catch (err) {
        console.warn('AsyncStorage load error', err);
      }
      await getLocationAndFetch();
    })();
  }, []);

  const setUnits = async (u: 'metric' | 'imperial') => {
    setUnitsState(u);
    try { await AsyncStorage.setItem('@units', u); } catch (e) { console.warn(e); }
  };

  const toggleCategory = async (cat: string) => {
    let next = [...selectedCategories];
    if (next.includes(cat)) next = next.filter(c => c !== cat);
    else next.push(cat);
    setSelectedCategories(next);
    try { await AsyncStorage.setItem('@categories', JSON.stringify(next)); } catch (e) { console.warn(e); }
  };

  async function requestLocationPermission(): Promise<boolean> {
    if (Platform.OS !== 'android') return true;
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Location Permission',
          message: 'This app needs location permission to show local weather and news.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn('Permission request error', err);
      return false;
    }
  }

  // Weather API call
  async function fetchWeatherForCoordinates(lat: number, lon: number) {
    const url = 'https://api.weatherapi.com/v1/forecast.json';
    try {
      const res = await axios.get(url, {
        params: { key: WEATHER_API_KEY, q: `${lat},${lon}`, days: 5, aqi: 'no', alerts: 'no' },
        timeout: 15000,
      });
      return res.data;
    } catch (err: any) {
      console.error('Weather API error:', err.response?.status, err.response?.data || err.message);
      throw err;
    }
  }

  // News API call
  async function fetchNews() {
    const url = `https://newsdata.io/api/1/news?apikey=${NEWS_API_KEY}&language=en&country=in`;
    setNewsError(null);
    try {
      const res = await axios.get(url, { timeout: 15000 });
      console.log('Newsdata response:', res.data);

      if (res.data?.status !== 'success') {
        throw new Error(res.data?.message || 'News API did not return success');
      }

      return Array.isArray(res.data?.results) ? res.data.results : [];
    } catch (err: any) {
      console.error('News API call failed:', err.response?.status, err.response?.data || err.message);
      setNewsError('News fetch failed. Check console for details.');
      return [];
    }
  }

  async function fetchForCoordinates(lat: number | null, lon: number | null) {
    if (lat == null || lon == null) throw new Error('Missing coordinates');
    try {
      setNews([]);
      setNewsError(null);

      const w = await fetchWeatherForCoordinates(lat, lon);
      setWeather(w);

      const allNews = await fetchNews();

      //  Filter by selected categories
      const filtered = selectedCategories.length
        ? allNews.filter((n: any) =>
            Array.isArray(n.category) &&
            n.category.some((c: string) => selectedCategories.includes(c.toLowerCase()))
          )
        : allNews;

      setNews(filtered || []);
    } catch (err: any) {
      console.error('fetchForCoordinates error', err.response?.data || err.message || err);
      setNews([]);
      if (!newsError) setNewsError('Failed to fetch data. Check console for details.');
    }
  }

  async function fetchDefaultLocation() {
    await fetchForCoordinates(40.7128, -74.0060); 
  }

  async function getLocationAndFetch() {
    const hasPermission = await requestLocationPermission();
    if (!hasPermission) {
      console.warn('Location permission denied - using fallback location');
      await fetchDefaultLocation();
      return;
    }
    setLoading(true);
    Geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        if (typeof latitude !== 'number' || typeof longitude !== 'number') {
          console.warn('Invalid coordinates from Geolocation API', latitude, longitude);
          await fetchDefaultLocation();
          setLoading(false);
          return;
        }
        await fetchForCoordinates(latitude, longitude);
        setLoading(false);
      },
      async (error) => {
        console.warn('Geolocation error:', error);
        await fetchDefaultLocation();
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  }

  return (
    <AppContext.Provider
      value={{
        units,
        setUnits,
        weather,
        news,
        loading,
        newsError,
        getLocationAndFetch,
        selectedCategories,
        toggleCategory,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
