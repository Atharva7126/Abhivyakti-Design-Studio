import { Id } from "@/convex/_generated/dataModel";

import {
  Project,
  ProjectDraft,
  ProjectEditDraft,
  ProjectViewData,
} from "./projects.types";

export const DEFAULT_PROJECT_DRAFT: ProjectDraft = {
  category: "Category",
  title: "Title",
  location: "Pune, Maharashtra",
  year: String(new Date().getFullYear()),
  description: "Description",
  aboutProjectLayout: "horizontal",
  coverImage: null,
  images: [],
};

export const createEditDraft = (project: Project): ProjectEditDraft => ({
  category: project.category,
  title: project.title,
  location: project.location,
  year: project.year,
  description: project.description,
  coverImage: project.coverImage
    ? {
        type: "existing",
        imageId: project.coverImage as Id<"_storage">,
      }
    : null,
  images: project.images.map((imageId) => ({
    type: "existing",
    imageId: imageId as Id<"_storage">,
  })),
  aboutProjectLayout: project.aboutProjectLayout,
  status: project.status!,
});

export const createEmptyProjectDraft = (): ProjectDraft => ({
  ...DEFAULT_PROJECT_DRAFT,
  year: String(new Date().getFullYear()),
  images: [],
});

export const createProjectViewData = (
  draft: ProjectDraft,
  coverImageUrl: string | null,
  imageUrls: string[],
): ProjectViewData => ({
  title: draft.title,
  category: draft.category,
  location: draft.location,
  year: draft.year,
  description: draft.description,
  coverImage: coverImageUrl,
  images: imageUrls,
  aboutProjectLayout: draft.aboutProjectLayout,
});

export const createSlug = (title: string) => {
  const slugBase = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const slug = `${slugBase}-${Math.floor(Math.random() * 1_000_000)}`;

  return slug;
};
