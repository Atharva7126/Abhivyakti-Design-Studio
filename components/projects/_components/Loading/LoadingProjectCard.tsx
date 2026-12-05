import { cn } from 'cn';

import { Skeleton } from '@/components/ui/skeleton';

export const LoadingProjectCard = () => {
  return (
    <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          className="overflow-hidden rounded-3xl border border-brand-secondary/10"
        >
          <Skeleton className="aspect-4/3 w-full rounded-none bg-brand-secondary/[0.07]" />
          <div className="space-y-3 p-5">
            <Skeleton className="h-3 w-24 bg-brand-secondary/10" />
            <Skeleton className="h-7 w-3/4 bg-brand-secondary/10" />
          </div>
        </div>
      ))}
    </div>
  );
};

export const LoadingProjectCardOnPublic = ({
  count = 1,
}: {
  count?: number;
}) => {
  return (
    <>
      {Array.from({ length: count }, (_, item) => (
        <div key={item} className="group aspect-5/4 overflow-hidden">
          <Skeleton className="inset-0 h-full w-full rounded-none bg-brand-secondary/[0.07]" />
        </div>
      ))}
    </>
  );
};

export const LoadingProjectImage = ({
  count = 2,
  variant,
}: {
  count?: number;
  variant: "gallery" | "cover";
}) => {
  return (
    <>
      {Array.from({ length: count }, (_, item) => (
        <div
          key={item}
          className={cn(
            "group overflow-hidden",
            variant === "gallery" ? "aspect-4/3" : "aspect-video",
          )}
        >
          <Skeleton className="inset-0 h-full w-full rounded-none bg-brand-secondary/[0.07]" />
        </div>
      ))}
    </>
  );
};
