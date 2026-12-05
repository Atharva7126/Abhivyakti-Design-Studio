"use client";

import {
  ArrowUpRight,
  Bell,
  BriefcaseBusiness,
  ClipboardList,
  FolderKanban,
  Globe,
  LayoutDashboard,
  Loader2,
  LogOut,
  Settings,
  Sparkles,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { useGetUser } from "@/lib/hooks/use-get-user";

type NavItem = [string, string, React.ComponentType<{ className?: string }>];

function NavSection({ title, items }: { title: string; items: NavItem[] }) {
  const pathname = usePathname();

  return (
    <div className="space-y-1">
      <h2 className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-secondary/40">
        {title}
      </h2>

      <div className="space-y-0.5">
        {items.map(([label, href, Icon]) =>
          (() => {
            const isActive = pathname === href;

            return (
              <Link
                key={label}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[14px] font-medium transition-all select-none active:scale-[0.98]",
                  isActive
                    ? "bg-brand-secondary text-brand-primary font-semibold shadow-xs"
                    : "text-brand-secondary/75 hover:bg-brand-secondary/5 hover:text-brand-secondary",
                )}
              >
                <Icon
                  className={cn(
                    "size-4 shrink-0 transition-transform duration-200 group-hover:scale-105",
                    isActive
                      ? "text-brand-primary"
                      : "text-brand-secondary/50 group-hover:text-brand-secondary",
                  )}
                />
                <span className="flex-1 truncate">{label}</span>
              </Link>
            );
          })(),
        )}
      </div>
    </div>
  );
}

const StudioSidebar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const session = useGetUser();

  const nameParts = session.user?.name.trim().split(" ") ?? [];
  const userBanner = nameParts.map((part) => part[0].toUpperCase()).join("");

  const handleSignOut = async () => {
    setIsLoggingOut(true);

    try {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            router.push("/admin/login");
          },
        },
      });
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <aside className="hidden md:fixed md:inset-y-0 md:left-0 md:flex md:w-55 md:flex-col border-r border-brand-secondary/10 bg-brand-primary text-brand-secondary shadow-sm select-none z-30">
      <div className="flex items-center gap-3 border-b border-brand-secondary/10 bg-linear-to-b from-brand-secondary/4 to-transparent px-5 py-4.5">
        <div className="relative flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-secondary text-sm font-bold text-brand-primary shadow-md shadow-brand-secondary/20">
          {session.isLoading ? (
            <Loader2 className="size-4 animate-spin text-brand-primary" />
          ) : (
            userBanner
          )}
        </div>
        <div className="flex flex-col min-w-0">
          <p className="truncate text-sm font-bold tracking-tight text-brand-secondary">
            {session.isLoading ? (
              <span className="inline-block h-4 w-24 animate-pulse rounded bg-brand-secondary/15" />
            ) : (
              session.user?.name
            )}
          </p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-secondary/50">
            {session.isLoading ? (
              <span className="inline-block h-2.5 w-16 animate-pulse rounded bg-brand-secondary/15" />
            ) : (
              `Studio ${session.user?.role}`
            )}
          </p>
        </div>
      </div>

      <nav className="flex-1 min-h-0 space-y-5 overflow-y-hidden overscroll-contain px-3 py-1">
        <div>
          <Link
            href="/studio"
            aria-current={pathname === "/studio" ? "page" : undefined}
            className={cn(
              "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[14px] font-medium transition-all select-none active:scale-[0.98]",
              pathname === "/studio"
                ? "bg-brand-secondary text-brand-primary font-semibold shadow-xs"
                : "text-brand-secondary/75 hover:bg-brand-secondary/5 hover:text-brand-secondary",
            )}
          >
            <LayoutDashboard
              className={cn(
                "size-4 shrink-0 transition-transform duration-200 group-hover:scale-105",
                pathname === "/studio"
                  ? "text-brand-primary"
                  : "text-brand-secondary/50 group-hover:text-brand-secondary",
              )}
            />
            <span className="flex-1 truncate">Overview</span>
          </Link>
        </div>

        <NavSection
          title="Portfolio"
          items={[
            ["Projects", "/studio/projects", FolderKanban],
            ["Add Project", "/studio/projects/new", BriefcaseBusiness],
          ]}
        />

        <NavSection
          title="Clients"
          items={[
            ["Enquiries", "/studio/enquiries", ClipboardList],
            ["Clients", "/studio/clients", Users],
            ["Reminders", "/studio/reminders", Bell],
          ]}
        />

        <NavSection
          title="Website"
          items={[
            ["Home Page", "/studio/home", Globe],
            ["Site Content", "/studio/content", ClipboardList],
          ]}
        />

        <NavSection
          title="System"
          items={[["Settings", "/studio/settings", Settings]]}
        />
      </nav>

      <div className="space-y-2 border-t border-brand-secondary/10 bg-brand-secondary/2 p-3">
        <Link
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between rounded-lg border border-brand-secondary/10 bg-brand-primary px-3 py-2 text-xs font-semibold text-brand-secondary/80 shadow-xs transition-colors hover:border-brand-secondary/20 hover:text-brand-secondary active:scale-[0.98]"
        >
          <span className="flex items-center gap-2">
            <Sparkles className="size-3.5 text-brand-secondary/60" />
            View Website
          </span>
          <ArrowUpRight className="size-3.5 text-brand-secondary/40" />
        </Link>

        <Button
          variant="outline"
          onClick={handleSignOut}
          disabled={isLoggingOut}
          className="w-full justify-center gap-2 rounded-lg border-rose-500/20 bg-rose-500/5 text-rose-600 hover:bg-rose-500/10 hover:text-rose-700 active:scale-[0.98]"
        >
          <LogOut className="size-3.5" />
          <span className="text-xs font-semibold">
            {isLoggingOut ? "Signing out..." : "Sign Out"}
          </span>
        </Button>
      </div>
    </aside>
  );
};

export default StudioSidebar;
