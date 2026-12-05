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
  Menu,
  Settings,
  Sparkles,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
} from "@/components/ui/sheet";
import { authClient } from "@/lib/auth-client";
import { useScrollDirection } from "@/lib/hooks/ScrollDirection";
import { cn } from "@/lib/utils";
import { useGetUser } from "@/lib/hooks/use-get-user";

interface NavItemConfig {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
}

interface NavSectionConfig {
  title: string;
  items: NavItemConfig[];
}

const navSections: NavSectionConfig[] = [
  {
    title: "Portfolio",
    items: [
      { label: "Projects", href: "/studio/projects", icon: FolderKanban },
      {
        label: "Add Project",
        href: "/studio/projects/new",
        icon: BriefcaseBusiness,
      },
    ],
  },
  {
    title: "Clients & Leads",
    items: [
      {
        label: "Enquiries",
        href: "/studio/enquiries",
        icon: ClipboardList,
      },
      { label: "Clients", href: "/studio/clients", icon: Users },
      { label: "Reminders", href: "/studio/reminders", icon: Bell },
    ],
  },
  {
    title: "Showcase",
    items: [
      { label: "Home Page", href: "/studio/home", icon: Globe },
      { label: "Site Content", href: "/studio/content", icon: ClipboardList },
    ],
  },
  {
    title: "Preferences",
    items: [{ label: "Settings", href: "/studio/settings", icon: Settings }],
  },
];

interface NavSectionProps {
  section: NavSectionConfig;
  pathname: string;
  onNavigate: () => void;
}

const NavSection = ({ section, pathname, onNavigate }: NavSectionProps) => (
  <div className="space-y-1">
    <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-secondary/40">
      {section.title}
    </p>
    <div className="space-y-0.5">
      {section.items.map(({ label, href, icon: Icon, badge }) => {
        const isActive = pathname === href;

        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn(
              "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[14px] font-medium transition-all touch-manipulation select-none active:scale-[0.98]",
              isActive
                ? "bg-brand-secondary text-brand-primary font-semibold shadow-sm"
                : "text-brand-secondary/75 hover:bg-brand-secondary/5 hover:text-brand-secondary",
            )}
          >
            <Icon className="size-4 shrink-0 transition-transform group-hover:scale-105" />
            <span className="flex-1 truncate">{label}</span>
            {badge && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-bold tracking-wide",
                  isActive
                    ? "bg-brand-primary/20 text-brand-primary"
                    : "bg-brand-secondary/10 text-brand-secondary/80",
                )}
              >
                {badge}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  </div>
);

const MobileSidebar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const scrollDirection = useScrollDirection();

  const [showMenu, setShowMenu] = useState(false);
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
    <>
      <div
        className={cn(
          "fixed md:hidden bottom-17 right-6 z-40 transition-all duration-300 ease-out",
          scrollDirection === "down"
            ? "translate-y-24 opacity-0 pointer-events-none"
            : "translate-y-0 opacity-100",
        )}
      >
        <Button
          onClick={() => setShowMenu(true)}
          className="group relative flex h-13 items-center gap-2.5 rounded-full border border-brand-secondary/15 bg-brand-secondary px-3.5 py-2 text-brand-secondary shadow-md backdrop-blur-xl transition-all duration-200 active:scale-95 touch-manipulation hover:border-brand-secondary/30 hover:bg-brand-primary"
        >
          <Menu className="size-5.5 text-brand-primary transition-transform duration-200 group-hover:scale-110" />
        </Button>
      </div>

      <Sheet open={showMenu} onOpenChange={setShowMenu}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="flex h-full w-[85vw] max-w-xs flex-col border-r border-brand-secondary/10 bg-brand-primary p-0 text-brand-secondary shadow-2xl focus:outline-none"
        >
          <SheetHeader className="relative flex flex-col border-b border-brand-secondary/10 bg-linear-to-b from-brand-secondary/4 to-transparent px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-4 text-left">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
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
            </div>
          </SheetHeader>

          <nav className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 py-4 space-y-5">
            <div>
              <Link
                href="/studio"
                onClick={() => setShowMenu(false)}
                className={cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] font-medium transition-all touch-manipulation select-none active:scale-[0.98]",
                  pathname === "/studio"
                    ? "bg-brand-secondary text-brand-primary font-semibold shadow-sm"
                    : "text-brand-secondary/75 hover:bg-brand-secondary/5 hover:text-brand-secondary",
                )}
              >
                <LayoutDashboard className="size-4 shrink-0 transition-transform group-hover:scale-105" />
                <span className="flex-1">Dashboard</span>
              </Link>
            </div>

            {navSections.map((section) => (
              <NavSection
                key={section.title}
                section={section}
                pathname={pathname}
                onNavigate={() => setShowMenu(false)}
              />
            ))}
          </nav>

          <div className="border-t border-brand-secondary/10 bg-brand-secondary/2 p-3 space-y-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <Link
              href="/"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-lg border border-brand-secondary/10 bg-brand-primary px-3 py-2 text-xs font-semibold text-brand-secondary/80 shadow-xs transition-colors hover:border-brand-secondary/20 hover:text-brand-secondary active:scale-[0.98]"
            >
              <span className="flex items-center gap-2">
                <Sparkles className="size-3.5 text-brand-secondary/60" />
                View Portfolio
              </span>
              <ArrowUpRight className="size-3.5 text-brand-secondary/40" />
            </Link>

            <Button
              type="button"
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
        </SheetContent>
      </Sheet>
    </>
  );
};

export default MobileSidebar;
