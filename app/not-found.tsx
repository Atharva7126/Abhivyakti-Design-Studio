"use client";

import Link from "next/link";
import { MoveLeft } from "lucide-react";

const NotFound = () => {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-brand-primary px-6 text-center">
      <div className="max-w-2xl">
        <p className="mb-6 text-sm font-semibold uppercase tracking-[0.3em] text-amber-700">
          Page Not Found
        </p>
        <h1 className="text-8xl font-medium tracking-tight text-brand-secondary md:text-9xl">
          404
        </h1>
        <div className="mx-auto my-8 h-px w-20 bg-amber-700/50" />
        <h2 className="mb-4 text-2xl font-medium text-brand-secondary md:text-3xl">
          Looks like this space doesn&apos;t exist
        </h2>
        <p className="mx-auto mb-10 max-w-md text-base leading-relaxed text-brand-secondary/70">
          The page you&apos;re looking for may have been moved, removed, or
          never existed. Let&apos;s get you back to exploring
        </p>
        <Link
          href="/studio"
          className="group inline-flex items-center gap-3 bg-brand-secondary px-7 py-4 text-sm font-semibold uppercase tracking-[0.15em] text-brand-primary transition-colors duration-300 hover:bg-brand-secondary/90"
        >
          <MoveLeft className="transition-transform duration-300 group-hover:-translate-x-2" />
          Back to Studio
        </Link>
      </div>
    </main>
  );
};

export default NotFound;
