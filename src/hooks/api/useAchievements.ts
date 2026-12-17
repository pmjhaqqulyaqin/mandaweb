import { useQuery } from '@tanstack/react-query';
import { achievementsService } from '../../lib/services/achievements';

export const useAchievements = () => {
  const queryAll = useQuery({
    queryKey: ['achievements'],
    queryFn: achievementsService.getAll,
  });

  const safeData = Array.isArray(queryAll.data) ? queryAll.data : [];

  return {
    queryAll: { ...queryAll, data: safeData },
  };
};

export const useAchievementDetail = (slugOrId?: string) => {
  return useQuery({
    queryKey: ['achievement-detail', slugOrId || ''],
    queryFn: () => achievementsService.getBySlugOrId(slugOrId || ''),
    enabled: Boolean(slugOrId),
  });
};

export const useAchievementByNewsId = (newsId?: string) => {
  return useQuery({
    queryKey: ['achievement-by-news', newsId || ''],
    queryFn: () => achievementsService.getByNewsId(newsId || ''),
    enabled: Boolean(newsId),
  });
};
