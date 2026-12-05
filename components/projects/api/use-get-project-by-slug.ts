import { useQuery } from 'convex/react';

import { api } from '@/convex/_generated/api';

interface useGetProjectBySlugProps {
  slug: string;
}

export const useGetProjectBySlug = ({ slug }: useGetProjectBySlugProps) => {
  const data = useQuery(api.projects.getProjectBySlug, { slug });
  const isLoading = data === undefined;

  return { data, isLoading };
};
