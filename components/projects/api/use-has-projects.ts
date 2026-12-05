import { useQuery } from 'convex/react';

import { api } from '@/convex/_generated/api';

export const useHasProjects = () => {
  const data = useQuery(api.projects.hasProjects);
  const isLoading = data === undefined;

  return { data, isLoading };
};
