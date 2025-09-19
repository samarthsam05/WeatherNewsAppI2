import axios from 'axios';
const WEATHER_API_KEY = 'ae6d3d4d607c4ac38eb83835251809';

export async function fetchWeatherByLatLon(lat: number, lon: number) {
  const url = 'https://api.weatherapi.com/v1/forecast.json';
  const res = await axios.get(url, { params: { key: WEATHER_API_KEY, q: `${lat},${lon}`, days: 5, aqi: 'no', alerts: 'no' }, timeout: 15000 });
  return res.data;
}
