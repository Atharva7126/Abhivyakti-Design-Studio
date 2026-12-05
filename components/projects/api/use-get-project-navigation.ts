import { useQuery } from 'convex/react';

import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';

interface useGetProjectNavigationProps {
  projectId: Id<"projects">;
}

export const useGetProjectNavigation = ({ projectId }: useGetProjectNavigationProps) => {
  const data = useQuery(api.projects.getProjectNavigation, { projectId });
  const isLoading = data === undefined;

  return { data, isLoading };
};
