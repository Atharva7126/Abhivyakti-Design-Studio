import { fetchQuery } from 'convex/nextjs';

import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';

interface useGetProjectNavigationProps {
  projectId: Id<"projects">;
}

export const useGetProjectNavigation = async ({ projectId }: useGetProjectNavigationProps) => {
  const data = await fetchQuery(api.projects.getProjectNavigation, { projectId });
  const isLoading = data === undefined;

  return { data, isLoading };
};
