"use client";

import { MoveLeft, MoveRight } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

import ImagePreview from "@/components/projects/_components/ImagePreview";
import ProjectLoadingPage from "@/components/projects/_components/Loading/LoadingProjectPage";
import { useGetProjectById } from "@/components/projects/api/use-get-project-by-id";
import { useGetProjectNavigation } from "@/components/projects/api/use-get-project-navigation";
import { Id } from "@/convex/_generated/dataModel";
import ProjectNotFound from "@/components/projects/_components/ProjectNotFound";

const PortfolioProjectPage = () => {
  const params = useParams<{ projectId: Id<"projects">; slug: string }>();

  const { data: project, isLoading: loadingProject } = useGetProjectById({
    id: params.projectId,
  });

  const { data: navigation } = useGetProjectNavigation({
    projectId: params.projectId,
  });

  if (loadingProject) {
    return <ProjectLoadingPage mode="display" />;
  }

  if (!project) {
    return <ProjectNotFound href="/portfolio" title="portfolio" />;
  }

  const isVerticalAboutProjectLayout =
    project.aboutProjectLayout === "vertical";

  const previousProject = navigation ? navigation.previous : null;
  const nextProject = navigation ? navigation.next : null;

  return (
    <main className="min-h-screen bg-brand-primary">
      <section className="mx-auto max-w-7xl px-6 pb-16 pt-17 md:px-12 md:pt-20">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-4 text-sm font-semibold hidden md:block uppercase tracking-[0.25em] text-amber-700">
              {project.category}
            </p>

            <h3 className="max-w-3xl text-5xl font-medium leading-tight text-brand-secondary md:text-6xl lg:text-7xl">
              {project.title}
            </h3>
          </div>

          <div className="flex gap-10 text-sm text-brand-secondary/70">
            <div>
              <p className="mb-1 text-xs uppercase tracking-widest text-amber-700">
                Location
              </p>
              <p>{project.location}</p>
            </div>

            <div>
              <p className="mb-1 text-xs uppercase tracking-widest text-amber-700">
                Year
              </p>
              <p>{project.year}</p>
            </div>
            <div className="md:hidden block">
              <p className="mb-1 text-xs uppercase tracking-widest text-amber-700">
                Category
              </p>
              <p>{project.category}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 md:px-12">
        <div className="aspect-video relative overflow-hidden">
          <ImagePreview variant="cover" storageId={project.coverImage} />
        </div>
      </section>

      <section className="mx-auto whitespace-pre-line max-w-7xl px-6 py-20 md:px-12 md:py-28">
        <div
          className={`grid grid-cols-1 gap-10 ${
            isVerticalAboutProjectLayout ? "md:grid-cols-1" : "md:grid-cols-3"
          }`}
        >
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-700">
              About the Project
            </p>
          </div>

          <p
            className={`max-w-3xl text-2xl leading-relaxed text-brand-secondary md:text-3xl ${
              isVerticalAboutProjectLayout ? "" : "md:col-span-2"
            }`}
          >
            {project.description}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24 md:px-12">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {project.images.map((image, index) => (
            <div key={image} className="relative aspect-4/3 overflow-hidden">
              <ImagePreview
                variant="gallery"
                index={index}
                storageId={image as Id<"_storage">}
              />
            </div>
          ))}
        </div>

        <div className="mt-24 flex items-center justify-between border-t border-brand-secondary/15 pt-8">
          {previousProject ? (
            <Link
              href={`/portfolio/${previousProject.id}/${previousProject.slug}`}
              className="group flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.2em] text-brand-secondary"
            >
              <MoveLeft className="transition-transform duration-300 group-hover:-translate-x-2" />
              <span>Previous Project</span>
            </Link>
          ) : (
            <span />
          )}

          {nextProject && (
            <Link
              href={`/portfolio/${nextProject.id}/${nextProject.slug}`}
              className="group flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.2em] text-brand-secondary"
            >
              <span>Next Project</span>
              <MoveRight className="transition-transform duration-300 group-hover:translate-x-2" />
            </Link>
          )}
        </div>
      </section>
    </main>
  );
};

export default PortfolioProjectPage;
