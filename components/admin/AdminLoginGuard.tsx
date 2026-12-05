"use client";

import { LoaderCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';

import { authClient } from '@/lib/auth-client';

function Redirect({ path }: { path: string }) {
  const router = useRouter();

  useEffect(() => {
    router.replace(path);
  }, [path, router]);

  return null;
}

export function AdminLoginGuard({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = authClient.useSession();
  const hasResolved = useRef(false);
  const previousSession = useRef(session);

  if (!isPending) {
    hasResolved.current = true;
    previousSession.current = session;
  }

  if (isPending && !hasResolved.current) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <LoaderCircle className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (isPending ? previousSession.current : session) {
    return <Redirect path="/studio" />;
  }

  return children;
}
