import { useQuery } from '@tanstack/react-query';
import { alumniService, EMPTY_ALUMNI_SHOWCASE } from '../../lib/services/alumni';

export const useAlumniShowcase = () => {
  const query = useQuery({
    queryKey: ['alumni', 'showcase'],
    queryFn: alumniService.getShowcase,
  });

  return {
    ...query,
    data: query.data ?? EMPTY_ALUMNI_SHOWCASE,
  };
};
