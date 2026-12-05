import { AdminLoginGuard } from '@/components/admin/AdminLoginGuard';

import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
	title: 'Admin Login',
	description: 'Sign in to access the admin dashboard.',
};

export default function AdminLayout({
	children,
}: {
	children: ReactNode;
}) {
	return <AdminLoginGuard>{children}</AdminLoginGuard>;
}