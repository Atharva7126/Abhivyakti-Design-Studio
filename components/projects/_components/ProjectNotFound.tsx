import Link from "next/link";
import { MoveLeft } from "lucide-react";

interface ProjectNotFoundProps {
  href: string;
  title: string
}

const ProjectNotFound = ({ href, title }: ProjectNotFoundProps) => {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-brand-primary px-6 text-center selection:bg-brand-secondary/10">
      <div className="relative z-10 flex flex-col items-center">
        <div className="mb-5 flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-amber-700" />
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-700">
            Index 404
          </span>
        </div>

        <h1 className="max-w-xl mb-5 text-4xl font-medium tracking-tight text-brand-secondary md:text-5xl lg:text-6xl">
          Project Not Found
        </h1>

        <p className="mb-10 max-w-md text-base leading-relaxed text-brand-secondary/70">
          The requested record does not exist or may have been unlisted from the {title}
        </p>

        <Link
          href={href}
          className="group inline-flex items-center gap-3 rounded-full border border-brand-secondary/15 bg-brand-secondary/3 px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-brand-secondary transition-all duration-300 hover:border-brand-secondary/35 hover:bg-brand-secondary/10 active:scale-95"
        >
          <MoveLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-1.5" />
          <span>Return to {title}</span>
        </Link>
      </div>
    </div>
  );
};

export default ProjectNotFound;