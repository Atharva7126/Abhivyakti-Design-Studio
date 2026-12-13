import ProjectLoadingPage from "@/components/projects/_components/Loading/LoadingProjectPage";
import { useGetProjectById } from "@/components/projects/api/use-get-project-by-id";
import { useGetProjectNavigation } from "@/components/projects/api/use-get-project-navigation";
import { Id } from "@/convex/_generated/dataModel";
import ProjectNotFound from "@/components/projects/_components/ProjectNotFound";
import ViewProjectPage from "@/components/publicPage/Portfolio/projectPage";
import { Metadata } from "next";

const capitalizedTitle = (word: string) => {
  const title = word
    .split("-")
    .slice(0, -1)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  return title;
};

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ projectId: Id<"projects">; slug: string }>;
}): Promise<Metadata> => {
  const { projectId, slug } = await params;
  const { data: project } = await useGetProjectById({ id: projectId });

  return {
    title: capitalizedTitle(slug),
    description: project.description,
    openGraph: {
      images: project?.coverImage ? [project.coverImage] : [],
    },
  };
};

const PortfolioProjectPage = async ({
  params,
}: {
  params: Promise<{ projectId: Id<"projects"> }>;
}) => {
  const { projectId } = await params;

  const { data: project, isLoading: loadingProject } = await useGetProjectById({
    id: projectId,
  });

  const { data: navigation } = await useGetProjectNavigation({
    projectId: projectId,
  });

  if (loadingProject) {
    return <ProjectLoadingPage mode="display" />;
  }

  if (!project) {
    return <ProjectNotFound href="/portfolio" title="portfolio" />;
  }

  return <ViewProjectPage initialProject={project} navigation={navigation} />;
};

export default PortfolioProjectPage;