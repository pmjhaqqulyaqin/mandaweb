import { fetchPublicHybrid } from '../api';

export interface SettingItem {
  id?: string;
  key: string;
  value: string | null;
  group: string;
  updatedAt?: string;
}

export const settingsService = {
  getPublic: () => fetchPublicHybrid<SettingItem[]>('/settings', '/settings/public'),
};
