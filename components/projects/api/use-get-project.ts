import { useQuery } from 'convex/react';

import { api } from '@/convex/_generated/api';

import { ProjectStatus } from '../projects.types';

interface useGetProjectProps {
  status?: ProjectStatus;
  showOnHome?: boolean;
}

export const useGetProjects = ({ status, showOnHome }: useGetProjectProps) => {
  const data = useQuery(api.projects.getProjects, { status, showOnHome });
  const isLoading = data === undefined;

  return { data, isLoading };
};
