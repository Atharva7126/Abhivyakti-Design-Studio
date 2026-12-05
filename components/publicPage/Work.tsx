"use client";

import { MoveRight } from 'lucide-react';
import Link from 'next/link';

import { LoadingProjectCardOnPublic } from '../projects/_components/Loading/LoadingProjectCard';
import { ProjectOnHome } from '../projects/projects.types';
import { Button } from '../ui/button';
import ProjectCard from './ProjectCard';

interface WorkProps {
  projects: ProjectOnHome[] | [];
  isLoading: boolean;
}

const Work = ({ projects, isLoading }: WorkProps) => {
  return (
    <section
      id='projects'
      className="w-full bg-brand-primary/20 py-10 md:px-0 px-5"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 flex items-center justify-center">
          <h2 className="mt-3 font-medium text-4xl text-brand-secondary md:text-5xl">
            My Work
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-x-6 gap-y-14 md:grid-cols-3">
          {isLoading ? (
            <LoadingProjectCardOnPublic count={3} />
          ) : projects.length > 0 ? (
            projects.map((project) => (
              <div key={project.title} className="relative">
                <ProjectCard
                  title={project.title}
                  image={project.coverImage!}
                  link={`/portfolio/${project.id}/${project.slug}`}
                />
                <div className="absolute bottom-0 left-0 w-full border-l border-r border-b border-brand-secondary bg-black/40 text-white py-2 text-center md:hidden">
                  {project.title}
                </div>
              </div>
            ))
          ) : (
            <p className="col-span-full text-center text-brand-secondary">
              No projects added yet
            </p>
          )}
        </div>

        <Link href="/portfolio" className="mt-16 flex justify-center">
          <Button
            variant="outline"
            className="rounded-full flex group items-center justify-center gap-2 border-brand-secondary px-7 py-6 text-brand-secondary hover:bg-brand-secondary hover:text-brand-primary"
          >
            View Portfolio
            <MoveRight className="group-hover:translate-x-1 transition-transform duration-300" />
          </Button>
        </Link>
      </div>
    </section>
  );
};

export default Work;
