import {
  ArrowUpRight,
  Folder,
  FolderOpen,
  Globe,
  GlobeOff,
  HomeIcon,
  ImageIcon,
  MapPin,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";

import { ProjectStatus } from "../projects.types";
import { LoadingProjectCard } from "./Loading/LoadingProjectCard";
import { useEffect, useRef } from "react";

type ProjectCard = {
  title: string;
  slug: string;
  category: string;
  location: string;
  showOnHome: boolean | undefined;
  year: string;
  coverImage: string | null;
  status: ProjectStatus | undefined;
}[];

type PaginationStatus =
  "LoadingFirstPage" | "CanLoadMore" | "LoadingMore" | "Exhausted";

interface ProjectSectionProps {
  filteredProjects: ProjectCard;
  hasProjects: boolean | undefined;
  isLoading: PaginationStatus;
  loadMore: (items: number) => void;
  isCheckingProjects: boolean;
}

const statusStyles = {
  draft: "border-amber-200 bg-amber-50 text-amber-700",
  published: "border-emerald-200 bg-emerald-50 text-emerald-700",
  unpublished: "border-gray-200 bg-gray-50 text-gray-700",
};

const statusIcon = {
  draft: <Folder className="size-3.5 mr-1" />,
  published: <Globe className="size-3.5 mr-1" />,
  unpublished: <GlobeOff className="size-3.5 mr-1" />,
};

const ProjectSection = ({
  isLoading,
  filteredProjects,
  hasProjects,
  loadMore,
  isCheckingProjects,
}: ProjectSectionProps) => {
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && isLoading === "CanLoadMore") {
          loadMore(6);
        }
      },
      { rootMargin: "200px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isLoading, loadMore]);
  
  const hasSearchFilteredProjects = filteredProjects.length > 0;
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  if (isLoading === "LoadingFirstPage" || isCheckingProjects) {
    return <LoadingProjectCard />;
  }

  if (!hasProjects) {
    return (
      <div className="mt-10 flex min-h-80 flex-col items-center justify-center px-6 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-brand-secondary/6 text-brand-secondary/50">
          <FolderOpen className="size-6" />
        </div>
        <h2 className="mt-5 text-xl font-medium text-brand-secondary">
          No projects yet
        </h2>
        <p className="mt-2 mb-2 max-w-sm text-sm text-brand-secondary/55">
          Create your first project here
        </p>
        <Link href="/studio/projects/new">
          <Button variant="outline" className="p-2 rounded-full">
            Create project
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <>
      {hasSearchFilteredProjects ? (
        <>
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => (
              <div
                key={project.slug}
                className="group overflow-hidden rounded-3xl border border-brand-secondary/10 bg-white transition duration-300 hover:-translate-y-1 hover:border-brand-secondary/20 hover:shadow-xl"
              >
                <Link
                  href={`/studio/projects/edit/${project.slug}`}
                  className="block"
                >
                  <div className="relative aspect-4/3 overflow-hidden bg-brand-secondary/4">
                    {project.coverImage ? (
                      <Image
                        src={project.coverImage}
                        alt={project.title}
                        fill
                        priority
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover transition duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-brand-secondary/20">
                        <ImageIcon className="size-10" />
                      </div>
                    )}

                    <div className="absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-black/45 to-transparent opacity-80" />
                    {project.showOnHome && (
                      <span className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-full border border-white/40 bg-white/95 text-brand-secondary">
                        <HomeIcon className="size-4" />
                      </span>
                    )}
                    <span
                      className={`absolute left-4 top-4 flex items-center justify-center rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest 
                    ${statusStyles[project.status!] ?? statusStyles.draft}`}
                    >
                      {statusIcon[project.status!]}
                      <p className="mt-0.5">{project.status}</p>
                    </span>
                    <div className="absolute bottom-4 right-4 flex size-10 items-center justify-center rounded-full bg-white text-brand-secondary opacity-0 shadow-lg transition duration-300 group-hover:opacity-100">
                      <ArrowUpRight className="size-5" />
                    </div>
                  </div>

                  <div className="p-5 md:p-6">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-700">
                      {project.category || "Uncategorized"}
                    </p>
                    <h2 className="truncate text-2xl font-medium text-brand-secondary">
                      {project.title || "Untitled project"}
                    </h2>
                    <div className="mt-4 flex items-center gap-2 text-sm text-brand-secondary/55">
                      <MapPin className="size-4 shrink-0" />
                      <span className="truncate">
                        {project.location || "Location not set"}
                      </span>
                      {project.year && (
                        <>
                          <span
                            aria-hidden="true"
                            className="size-1 rounded-full bg-brand-secondary/25"
                          />
                          <span>{project.year}</span>
                        </>
                      )}
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
          <div ref={sentinelRef}>
            {isLoading === "LoadingMore" && <LoadingProjectCard />}
          </div>
        </>
      ) : (
        <div className="mt-10 flex min-h-80 flex-col items-center justify-center px-6 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-brand-secondary/6 text-brand-secondary/50">
            <FolderOpen className="size-6" />
          </div>
          <h2 className="mt-5 text-xl font-medium text-brand-secondary">
            No matching projects
          </h2>
          <p className="mt-2 max-w-sm text-sm text-brand-secondary/55">
            Try a different search or filter
          </p>
        </div>
      )}
    </>
  );
};

export default ProjectSection;
