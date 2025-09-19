import axios from 'axios';
const NEWS_API_KEY = 'pub_03c60a2e2c974b618f5c1226d6e259bf';

export async function fetchNews(q?: string) {
  const url = 'https://newsdata.io/api/1/news';
  const params: any = { apikey: NEWS_API_KEY, language: 'en', page: 1 };
  if (q && q.trim()) params.q = q;
  const res = await axios.get(url, { params, timeout: 15000 });
  return res.data;
}
