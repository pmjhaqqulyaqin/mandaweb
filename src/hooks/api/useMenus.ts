import { useQuery } from '@tanstack/react-query';
import { fetchPublicHybrid } from '../../lib/api';

export function useMenus() {
  const queryAll = useQuery({
    queryKey: ['menus'],
    queryFn: async () => {
      const data = await fetchPublicHybrid<any[]>('/menus', '/menus');
      return data || [];
    },
  });

  return { queryAll };
}
