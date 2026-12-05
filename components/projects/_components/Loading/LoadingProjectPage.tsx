import { Skeleton } from '@/components/ui/skeleton';

interface ProjectLoadingPageProps {
  mode: "display" | "edit";
}

const ProjectLoadingPage = ({ mode }: ProjectLoadingPageProps) => {
  return (
    <div className="min-h-screen animate-pulse bg-brand-primary text-brand-secondary">
      <div className="mx-auto max-w-7xl px-6 pb-12 pt-12 md:px-12 md:pt-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="space-y-5">
            <Skeleton className="h-3 w-28 bg-amber-700/15" />
            <Skeleton className="h-12 w-64 bg-brand-secondary/10 md:h-16 md:w-md" />
          </div>
          <div className="flex gap-10">
            {[0, 1].map((item) => (
              <div key={item} className="space-y-2">
                <Skeleton className="h-3 w-16 bg-amber-700/15" />
                <Skeleton className="h-4 w-28 bg-brand-secondary/10" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 md:px-12">
        <Skeleton className="aspect-video border border-brand-secondary/10 bg-brand-secondary/4" />
      </div>

      <div className="mx-auto max-w-7xl px-6 py-20 md:px-12 md:py-28">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          <Skeleton className="h-4 w-40 bg-amber-700/15" />
          <div className="space-y-3 md:col-span-2">
            <Skeleton className="h-6 w-full bg-brand-secondary/10" />
            <Skeleton className="h-6 w-11/12 bg-brand-secondary/10" />
            <Skeleton className="h-6 w-2/3 bg-brand-secondary/10" />
          </div>
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-6 pb-24 md:px-12">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {[0, 1].map((item) => (
            <Skeleton
              key={item}
              className="aspect-4/3 border border-brand-secondary/10 bg-brand-secondary/4"
            />
          ))}
        </div>
        {mode === "display" && (
          <div className="mt-24 flex items-center justify-between border-t border-brand-secondary/15 pt-8">
            <Skeleton className="h-3 w-36 bg-brand-secondary/10" />
            <Skeleton className="h-3 w-28 bg-brand-secondary/10" />
          </div>
        )}
      </section>
    </div>
  );
};

export default ProjectLoadingPage;
