"use client";
import { useGetProjects } from "@/components/projects/api/use-get-project";
import About from "@/components/publicPage/About";
import Contact from "@/components/publicPage/Contact";
import HeroSection from "@/components/publicPage/Hero";
import Work from "@/components/publicPage/Work";

export default function Home() {
  const { data: projects, loadingStatus: loadingProjects } = useGetProjects({
    status: "published",
    showOnHome: true,
  });

  return (
    <div>
      <HeroSection />
      <Work
        projects={
          projects?.map((project) => ({
            ...project,
            status: project.status ?? "published",
          })) ?? []
        }
        isLoading={loadingProjects === "LoadingFirstPage"}
      />
      <About />
      <Contact />
    </div>
  );
}
