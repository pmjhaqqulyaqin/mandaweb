import { useQuery } from '@tanstack/react-query';
import { fetchPublicHybrid } from '../../lib/api';

export function usePages() {
  const queryBySlug = (slug: string) =>
    useQuery({
      queryKey: ['pages', slug],
      queryFn: async () => {
        const encoded = encodeURIComponent(slug);
        const data = await fetchPublicHybrid<any>(`/pages/slug/${encoded}`, `/pages/slug/${encoded}`);
        return data;
      },
      enabled: !!slug,
    });

  return { queryBySlug };
}
