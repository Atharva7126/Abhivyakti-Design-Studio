"use client";

import { useMemo, useState } from 'react';

import Header from '@/components/projects/_components/Header';
import ProjectSection from '@/components/projects/_components/ProjectSection';
import Tools from '@/components/projects/_components/Tools';
import { useGetProjects } from '@/components/projects/api/use-get-project';
import { useHasProjects } from '@/components/projects/api/use-has-projects';
import { ProjectFilter } from '@/components/projects/projects.types';

const ProjectPage = () => {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ProjectFilter>("all");
  const [onHome, setOnHome] = useState(false);

  const { data: projects, loadingStatus: loadingProjects, loadMore } = useGetProjects({
    status: filter === "all" || filter === "onHome" ? undefined : filter,
    showOnHome: onHome ? true : undefined,
  });

  const { data: hasProjects, isLoading: checkingProjects } = useHasProjects()

  const filteredProjects = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!projects) return [];

    if (!normalizedQuery) return projects;

    return projects.filter((project) => {
      const matchesQuery =
        !normalizedQuery ||
        [project.title, project.category, project.location, project.year]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(normalizedQuery));

      return matchesQuery;
    });
  }, [query, projects]);

  return (
    <div className="min-h-screen px-6 pb-20 pt-10 md:px-12 ">
      <div className="mx-auto max-w-7xl">
        <Header />
        <Tools
          query={query}
          filter={filter}
          onHome={onHome}
          setOnHome={setOnHome}
          setQuery={setQuery}
          setFilter={setFilter}
        />

        <ProjectSection
          filteredProjects={filteredProjects}
          isLoading={loadingProjects}
          loadMore={loadMore}
          hasProjects={hasProjects}
          isCheckingProjects={checkingProjects}
        />
      </div>
    </div>
  );
};

export default ProjectPage;
