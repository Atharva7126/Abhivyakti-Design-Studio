import { useQuery } from 'convex/react';

import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';

interface useGetProjectBySlugProps {
  storageId?: Id<"_storage">;
}

export const useGetImage = ({ storageId }: useGetProjectBySlugProps) => {
  const data = useQuery(api.projects.getImage, storageId ? { storageId } : "skip");
  const isLoading = data === undefined;

  return { data, isLoading };
};
