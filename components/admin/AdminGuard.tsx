import { redirect } from 'next/navigation';

import { isAuthenticated } from '@/lib/auth-server';

export async function AdminGuard({ children }: { children: React.ReactNode }) {
  if (!(await isAuthenticated())) {
    redirect("/admin/login");
  }

  return children;
}
