import { PlusCircle } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';

const Header = () => {
  return (
    <div className="flex flex-row items-center justify-between gap-8 border-b border-brand-secondary/10 pb-8">
      <div>
        <h1 className="text-5xl font-medium leading-none text-brand-secondary md:text-6xl">
          Projects
        </h1>
      </div>

      <Link href="/studio/projects/new">
        <Button
          className="rounded-full bg-brand-secondary p-2 text-white hover:bg-brand-secondary/90 md:size-auto md:p-3"
        >
            <PlusCircle className="size-4" />
            <span className="md:hidden">Add</span>
            <span className="hidden md:inline md:pl-1">New project</span>
        </Button>
      </Link>
    </div>
  );
};

export default Header;
