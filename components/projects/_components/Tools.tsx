import {
  Folder,
  Globe,
  GlobeOff,
  HomeIcon,
  LayoutGrid,
  LucideIcon,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { Dispatch, SetStateAction } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

import { ProjectFilter } from "../projects.types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ToolsProps {
  query: string;
  filter: string;
  onHome: boolean;
  setOnHome: Dispatch<SetStateAction<boolean>>;
  setQuery: Dispatch<SetStateAction<string>>;
  setFilter: Dispatch<SetStateAction<ProjectFilter>>;
}

interface FilterButtonProps {
  appliedFilter: ProjectFilter;
  displayName: string;
}

interface FilterMenuItemProps {
  appliedFilter: ProjectFilter;
  displayName: string;
  Icon: LucideIcon;
  filter: string;
  onHome: boolean;
  setFilter: Dispatch<SetStateAction<ProjectFilter>>;
  setOnHome: Dispatch<SetStateAction<boolean>>;
}

const FilterMenuItem = ({
  appliedFilter,
  displayName,
  Icon,
  filter,
  onHome,
  setFilter,
  setOnHome,
}: FilterMenuItemProps) => {
  return (
    <DropdownMenuItem
      onClick={() => {
        setFilter(appliedFilter);
        setOnHome(false);
      }}
      className={cn(
        "flex items-center gap-2 p-1.5",
        filter === appliedFilter && !onHome && "bg-brand-secondary/10",
      )}
    >
      <Icon className="size-4.5" />
      {displayName}
    </DropdownMenuItem>
  );
};

const Tools = ({
  query,
  filter,
  onHome,
  setQuery,
  setFilter,
  setOnHome,
}: ToolsProps) => {
  const FilterButton = ({ appliedFilter, displayName }: FilterButtonProps) => {
    return (
      <Button
        onClick={() => {
          setFilter(appliedFilter);
          setOnHome(false);
        }}
        className={cn(
          "rounded-full bg-transparent p-4 text-xs font-semibold capitalize transition",
          filter === appliedFilter
            ? "bg-white text-brand-secondary shadow-sm hover:bg-white"
            : "text-brand-secondary/50 hover:bg-transparent hover:text-brand-secondary",
        )}
      >
        <span className="hidden md:block">{displayName}</span>
      </Button>
    );
  };

  return (
    <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="relative flex items-center justify-between gap-1.5 w-full md:max-w-sm">
        <div className="w-full">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-brand-secondary/40" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search projects"
            className="h-11 w-full rounded-full border border-brand-secondary/15 bg-white pl-11 pr-4 text-sm text-brand-secondary outline-none transition focus:border-brand-secondary/40 focus:ring-4 focus:ring-brand-secondary/5"
          />
        </div>
        <div className="md:hidden block">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  className="rounded-full h-11 border-brand-secondary/15 px-3 py-5"
                  variant="outline"
                />
              }
            >
              <SlidersHorizontal className="size-4.5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="min-w-40">
              <DropdownMenuGroup className="space-y-1">
                <DropdownMenuLabel className="text-[14px]">
                  Filter By
                </DropdownMenuLabel>
                <FilterMenuItem
                  appliedFilter="all"
                  displayName="All"
                  Icon={LayoutGrid}
                  filter={filter}
                  onHome={onHome}
                  setFilter={setFilter}
                  setOnHome={setOnHome}
                />
                <FilterMenuItem
                  appliedFilter="published"
                  displayName="Published"
                  Icon={Globe}
                  filter={filter}
                  onHome={onHome}
                  setFilter={setFilter}
                  setOnHome={setOnHome}
                />
                <FilterMenuItem
                  appliedFilter="unpublished"
                  displayName="Unpublished"
                  Icon={GlobeOff}
                  filter={filter}
                  onHome={onHome}
                  setFilter={setFilter}
                  setOnHome={setOnHome}
                />
                <FilterMenuItem
                  appliedFilter="draft"
                  displayName="Drafted"
                  Icon={Folder}
                  filter={filter}
                  onHome={onHome}
                  setFilter={setFilter}
                  setOnHome={setOnHome}
                />
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  onClick={() => {
                    setOnHome(!onHome);
                    setFilter("published");
                  }}
                  className={cn(
                    "flex items-center p-1.5 gap-2",
                    onHome && "bg-brand-secondary/10",
                  )}
                >
                  <HomeIcon className="size-4.5" />
                  On Home
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="md:flex hidden items-center md:gap-0 gap-3 self-start rounded-full border border-brand-secondary/10 bg-brand-secondary/3 p-1">
        <FilterButton appliedFilter="all" displayName="All" />
        <FilterButton appliedFilter="published" displayName="Published" />
        <FilterButton appliedFilter="unpublished" displayName="Unpublished" />
        <FilterButton appliedFilter="draft" displayName="Drafted" />
        <Button
          onClick={() => {
            setOnHome(!onHome);
            setFilter("published");
          }}
          className={cn(
            "rounded-full bg-transparent px-4 py-2 text-xs font-semibold capitalize transition",
            onHome
              ? "bg-white text-brand-secondary shadow-sm hover:bg-white"
              : "text-brand-secondary/50 hover:bg-transparent hover:text-brand-secondary",
          )}
        >
          <span className="hidden md:block">On Home</span>
        </Button>
      </div>
    </div>
  );
};

export default Tools;
