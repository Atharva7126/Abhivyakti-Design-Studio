"use client";

import { Dispatch, SetStateAction, useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface OnHomeProjects {
  id: Id<"projects">;
  title: string;
  slug: string;
}

interface ReplaceProjectDialogProps {
  openDialog: boolean;
  onOpenChange: Dispatch<SetStateAction<boolean>>;
  projects: OnHomeProjects[];
  onReplace: (id: Id<"projects"> | null) => void;
  loadingProjects: boolean;
}

const ReplaceProjectDialog = ({
  openDialog,
  onOpenChange,
  projects,
  onReplace,
  loadingProjects,
}: ReplaceProjectDialogProps) => {
  const [selectedProjectId, setSelectedProjectId] =
    useState<Id<"projects"> | null>(null);

  const selectedProject = projects.find(
    (project) => project.id === selectedProjectId,
  );

  const handleReplace = () => {
    if (!selectedProjectId) return;

    onReplace(selectedProjectId);
  };

  console.log("from dialog - ", selectedProjectId);

  return (
    <Dialog open={openDialog} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl gap-0 overflow-hidden p-0">
        <DialogHeader className="border-b px-6 py-5">
          <DialogTitle className="text-base">Replace home project</DialogTitle>

          <DialogDescription className="text-sm">
            Select a project to feature on your home page.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 px-6 py-5">
          <p className="text-sm font-medium">
            {selectedProject
              ? `Replace with '${selectedProject.title}'`
              : "Replace with"}
          </p>

          <div className="grid max-h-[min(55vh,380px)] grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
            {loadingProjects ? (
              <p className="col-span-full py-6 text-center text-sm text-muted-foreground">
                Loading projects...
              </p>
            ) : projects.length === 0 ? (
              <p className="col-span-full py-6 text-center text-sm text-muted-foreground">
                No projects available
              </p>
            ) : (
              projects.map((project) => {
                const isSelected = selectedProjectId === project.id;

                return (
                  <div
                    key={project.id}
                    className={`flex items-start gap-3 rounded-xl border p-4 transition-colors ${
                      isSelected
                        ? "border-primary bg-primary/6 shadow-sm"
                        : "border-border hover:border-primary/40 hover:bg-muted/50"
                    }`}
                  >
                    <Checkbox
                      id={`project-${project.id}`}
                      checked={isSelected}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedProjectId(project.id);
                        } else {
                          setSelectedProjectId(null);
                          onReplace(null);
                        }
                      }}
                      className="mt-0.5"
                    />

                    <div className="min-w-0 flex-1 space-y-2">
                      <label
                        htmlFor={`project-${project.id}`}
                        className="block cursor-pointer text-sm font-medium leading-5"
                      >
                        {project.title}
                      </label>

                      <div className="flex sm:justify-end">
                        <Link
                          href={`/portfolio/${project.id}/${project.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
                        >
                          View
                          <ExternalLink className="size-3" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="border-t bg-muted/20 px-6 py-4">
          <div className="flex justify-end">
            <Button
              onClick={handleReplace}
              disabled={!selectedProjectId || loadingProjects}
              className="w-full sm:w-auto"
            >
              Set on homepage
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ReplaceProjectDialog;
