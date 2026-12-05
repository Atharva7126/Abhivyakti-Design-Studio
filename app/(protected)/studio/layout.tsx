import type { Metadata } from "next";
import type { ReactNode } from "react";

import { AdminGuard } from "@/components/admin/AdminGuard";
import StudioSidebar from "@/components/admin/_components/Sidebar";
import MobileSiderbar from "@/components/admin/_components/MobileSiderbar";

export const metadata: Metadata = {
  title: "Studio Dashboard",
  description: "Manage your portfolio from the studio dashboard",
};

export default function StudioLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-brand-primary text-brand-secondary md:flex">
      <StudioSidebar />
      <MobileSiderbar />
      <AdminGuard>
        <main className="min-w-0 flex-1 md:ml-55">{children}</main>
      </AdminGuard>
    </div>
  );
}
