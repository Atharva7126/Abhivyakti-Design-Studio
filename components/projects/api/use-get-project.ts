import { usePaginatedQuery } from "convex/react";

import { api } from "@/convex/_generated/api";

import { ProjectStatus } from "../projects.types";

interface useGetProjectProps {
  status?: ProjectStatus;
  showOnHome?: boolean;
}

export const useGetProjects = ({
  status,
  showOnHome,
}: useGetProjectProps) => {
  const {
    results: data,
    loadMore,
    status: paginationStatus,
  } = usePaginatedQuery(
    api.projects.getProjects,
    { status, showOnHome },
    {
      initialNumItems: 6,
    },
  );

  return { data, loadMore, loadingStatus: paginationStatus };
};
