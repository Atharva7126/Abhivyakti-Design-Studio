import { Id } from "@/convex/_generated/dataModel";

export type ProjectStatus = "published" | "draft" | "unpublished";
export type AboutProjectLayout = "horizontal" | "vertical";
export type ProjectFilter =
  "published" | "draft" | "unpublished" | "all" | "onHome";
export type EditableText =
  "category" | "title" | "location" | "year" | "description";
export type ProjectMode = "display" | "edit" | "create";

export type CreateProject = {
  title: string;
  slug?: string;
  category: string;
  location: string;
  year: string;
  description: string;
  coverImage: Id<"_storage">;
  images: Array<string>;
  aboutProjectLayout: AboutProjectLayout;
  showOnHome?: boolean;
  order?: number;
  status?: ProjectStatus;
};

export interface Project {
  _id: Id<"projects">;
  showOnHome?: boolean | undefined;
  slug: string;
  title: string;
  category: string;
  location: string;
  year: string;
  description: string;
  coverImage: string;
  images: Array<string>;
  aboutProjectLayout: AboutProjectLayout;
  status?: ProjectStatus | undefined;
}

export interface ProjectDraft {
  title: string;
  category: string;
  location: string;
  year: string;
  description: string;
  coverImage: File | null;
  images: File[];
  aboutProjectLayout: AboutProjectLayout;
}

export type EditableFields = Pick<
  ProjectViewData,
  | "title"
  | "category"
  | "location"
  | "year"
  | "description"
  | "aboutProjectLayout"
>;

export type ProjectFieldChange = <K extends keyof EditableFields>(
  field: K,
  value: EditableFields[K],
) => void;

export type ExistingProjectImage = {
  type: "existing";
  imageId: Id<"_storage">;
  replacedFile?: File;
  previewUrl?: string;
};

export type NewProjectImage = {
  type: "new";
  file: File;
  previewUrl: string;
};

export type EditableProjectImage = ExistingProjectImage | NewProjectImage;

export type ProjectEditDraft = {
  category: string;
  title: string;
  location: string;
  year: string;
  description: string;
  coverImage: EditableProjectImage | null;
  images: EditableProjectImage[];
  aboutProjectLayout: AboutProjectLayout;
  status: ProjectStatus;
};

export interface ProjectOnHome {
  id: Id<"projects">;
  title: string;
  slug: string;
  category: string;
  location: string;
  showOnHome: boolean | undefined;
  year: string;
  coverImage: string | null;
  status: ProjectStatus;
}

export interface ProjectViewData {
  title: string;
  category: string;
  location: string;
  year: string;
  description: string;
  coverImage: string | null;
  images: string[];
  aboutProjectLayout: AboutProjectLayout;
}
export interface PortfolioProject {
  id: Id<"projects">;
  title: string;
  slug: string;
  category: string;
  location: string;
  year: string;
  description: string;
  coverImage: Id<"_storage">;
  images: string[];
  aboutProjectLayout: AboutProjectLayout;
}
