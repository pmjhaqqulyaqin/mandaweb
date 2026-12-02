import { fetchPublicHybrid } from '../api';

export const newsService = {
  getAll: () => fetchPublicHybrid<any[]>('/news', '/news'),
  getSummary: (limit = 6) => fetchPublicHybrid<any[]>(`/news/summary?limit=${limit}`, `/news/summary?limit=${limit}`),
};
