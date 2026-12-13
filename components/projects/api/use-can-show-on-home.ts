import { useQuery } from 'convex/react';

import { api } from '@/convex/_generated/api';

interface useCanShowOnHomeProps {
  takeProjects: number;
}

export const useCanShowOnHome = ({ takeProjects }: useCanShowOnHomeProps) => {
  const data = useQuery(api.projects.canShowOnHome, { take: takeProjects });
  const isLoading = data === undefined;

  return { data, isLoading };
};
