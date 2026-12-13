"use client";
import { LoadingProjectCardOnPublic } from "@/components/projects/_components/Loading/LoadingProjectCard";
import { useGetProjects } from "@/components/projects/api/use-get-project";
import ProjectCard from "@/components/publicPage/ProjectCard";
import { useEffect, useRef } from "react";

const PortfolioPage = () => {
  const {
    data: projects,
    loadingStatus: loadingProjects,
    loadMore,
  } = useGetProjects({});

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && loadingProjects === "CanLoadMore") {
          loadMore(6);
        }
      },
      { rootMargin: "200px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [loadingProjects, loadMore]);

  return (
    <main className="min-h-screen py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-14 flex items-center justify-center">
          <h1 className="text-4xl font-medium text-brand-secondary md:text-5xl">
            Portfolio
          </h1>
        </div>
        <div className="grid grid-cols-1 gap-x-6 gap-y-14 md:grid-cols-2">
          {loadingProjects === "LoadingFirstPage" ? (
            <LoadingProjectCardOnPublic count={4} />
          ) : projects && projects.length > 0 ? (
            projects.map((project) => (
              <ProjectCard
                key={project.id}
                title={project.title}
                image={project.coverImage!}
                link={`/portfolio/${project.id}/${project.slug}`}
              />
            ))
          ) : (
            <p className="col-span-full text-center text-brand-secondary">
              No projects added yet
            </p>
          )}
          <div ref={sentinelRef}>
            {loadingProjects === "LoadingMore" && (
              <LoadingProjectCardOnPublic count={2} />
            )}
          </div>
        </div>
      </div>
    </main>
  );
};
export default PortfolioPage;
