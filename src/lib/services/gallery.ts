import { fetchPublicHybrid } from '../api';

export const galleryService = {
  getAll: () => fetchPublicHybrid<any[]>('/gallery', '/gallery'),
};
