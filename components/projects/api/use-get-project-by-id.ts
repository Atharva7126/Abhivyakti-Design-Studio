import { useQuery } from 'convex/react';

import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';

interface useGetProjectByIdProps {
  id: Id<"projects">;
}

export const useGetProjectById = ({ id }: useGetProjectByIdProps) => {
  const data = useQuery(api.projects.getProjectById, { id });
  const isLoading = data === undefined;

  return { data, isLoading };
};
