import { fetchQuery } from "convex/nextjs";

import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';

interface useGetProjectByIdProps {
  id: Id<"projects">;
}

export const useGetProjectById = async ({ id }: useGetProjectByIdProps) => {
  const data = await fetchQuery(api.projects.getProjectById, { id });
  const isLoading = data === undefined;

  return { data, isLoading };
};
