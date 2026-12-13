"use client";

import { cn } from "cn";
import { useMutation } from "convex/react";
import {
  ArrowLeft,
  Columns3,
  Globe,
  GlobeLock,
  House,
  HousePlus,
  MoreVertical,
  Plus,
  Rows3,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import ImagePreview from "@/components/projects/_components/ImagePreview";
import ProjectLoadingPage from "@/components/projects/_components/Loading/LoadingProjectPage";
import { useGetProjectBySlug } from "@/components/projects/api/use-get-project-by-slug";
import { useUpdateProject } from "@/components/projects/api/use-update-project";
import ProgressDialog from "@/components/projects/dialogs/progress-dialog";
import { useProjectEdit } from "@/components/projects/hooks/use-project-edit";
import { Project, ProjectStatus } from "@/components/projects/projects.types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createSlug } from "@/components/projects/projects.utils";
import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

import {
  DEFAULT_DURATION,
  DEFAULT_POSITION,
  DEFAULT_TEXT,
  MAX_FILE_SIZE,
  MAX_IMAGES,
} from "../../new/page";
import { useConfirm } from "@/modals/confirm-model";
import { useRemoveProject } from "@/components/projects/api/use-remove-project";
import NavigationGuard from "@/lib/navigation-guard";
import ProjectNotFound from "@/components/projects/_components/ProjectNotFound";
import { useCanShowOnHome } from "@/components/projects/api/use-can-show-on-home";
import { useGetProjects } from "@/components/projects/api/use-get-project";
import { Skeleton } from "@/components/ui/skeleton";
import ReplaceProjectDialog from "@/components/projects/dialogs/replace-project-dialog";

const EditProjectPage = () => {
  const { slug } = useParams();

  const { data: project, isLoading } = useGetProjectBySlug({
    slug: slug as string,
  });

  if (isLoading) {
    return <ProjectLoadingPage mode="edit" />;
  }

  if (!project) {
    return <ProjectNotFound href="/studio/projects" title="projects" />;
  }

  return <EditProjectForm project={project} />;
};

const EditProjectForm = ({ project }: { project: Project }) => {
  const {
    draft,
    isDirty,
    deletedImageIds,
    setIsDirty,
    updateField,
    handleCoverImageChange,
    addGalleryNewImages,
    replaceGalleryImageByIndex,
    removeGalleryImageByIndex,
  } = useProjectEdit(project);

  const imageInput = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [editingField, setEditingField] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showOnHome, setShowOnHome] = useState(false);
  const [replaceProjectId, setReplaceProjectId] =
    useState<Id<"projects"> | null>(null);
  const [isReplaceDialogOpen, setIsReplaceDialogOpen] = useState(false);

  const {
    mutate: updateProject,
    error: updateError,
    isPending: updatingProject,
    isError: isUpdateError,
  } = useUpdateProject();

  const { data: canShowOnHome, isLoading: canShowOnHomeLoading } =
    useCanShowOnHome({
      takeProjects: 6,
    });

  const { data: onHomeProjects, loadingStatus: loadingProject } =
    useGetProjects({ showOnHome: true, status: "published" });

  const { mutate: deleteProject } = useRemoveProject();

  const generateUploadUrl = useMutation(api.projects.generateUploadUrl);
  const deleteImage = useMutation(api.projects.deleteImage);

  const [DeleteComfirmDialog, confirmDelete] = useConfirm(
    "Delete Project?",
    "Are you sure you want to delete this project? This action cannot be undone.",
  );

  const [UnsaveComfirmDialog, confirmUnsave] = useConfirm(
    "Discard Unsaved Changes?",
    "You have unsaved changes. Are you sure you want to leave without saving?",
  );

  const [RemoveFromHomeDialog, confirmRemoveFromHome] = useConfirm(
    "Remove from Home Page?",
    "Are you sure you want to remove this project from the home page?",
  );

  const isPublished = project.status === "published";
  const isDraft = project.status === "draft";
  const router = useRouter();

  const uploadImage = async (file: File) => {
    const postUrl = await generateUploadUrl();

    const result = await fetch(postUrl, {
      method: "POST",
      headers: {
        "Content-Type": file.type,
      },
      body: file,
    });

    if (!result.ok) {
      throw new Error("Failed to upload image");
    }

    const { storageId } = await result.json();

    return storageId;
  };

  const validateImage = (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload image files only", {
        duration: DEFAULT_DURATION,
        position: DEFAULT_POSITION,
      });
      return false;
    }
    if (file.size > MAX_FILE_SIZE) {
      toast.error("Image size should be less than 1MB", {
        duration: DEFAULT_DURATION,
        position: DEFAULT_POSITION,
      });
      return false;
    }
    return true;
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement | HTMLInputElement>,
  ) => {
    if (e.key === "Escape") {
      setEditingField(null);
      return;
    }

    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      setEditingField(null);
    }
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && validateImage(file)) handleCoverImageChange(file);
    event.target.value = "";
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(false);

    const file = event.dataTransfer.files?.[0];

    if (!validateImage(file)) return;
    if (file?.type.startsWith("image/")) handleCoverImageChange(file);
  };

  const resolveGalleryImages = async () => {
    const finalGalleryImageIds = await Promise.all(
      draft.images.map(async (image) => {
        if (image.type === "new") {
          return uploadImage(image.file);
        }

        if (image.replacedFile) {
          return uploadImage(image.replacedFile);
        }

        return image.imageId;
      }),
    );

    return finalGalleryImageIds;
  };

  const resolveCoverImage = async () => {
    const cover = draft.coverImage;

    if (!cover) {
      return undefined;
    }

    if (cover.type === "new") {
      const storageId = await uploadImage(cover.file);

      return storageId;
    }

    if (cover.replacedFile) {
      const storageId = await uploadImage(cover.replacedFile);

      return storageId;
    }

    return cover.imageId;
  };

  useEffect(() => {
    if (!editingField || !textareaRef) return;

    inputRef.current?.focus();
    textareaRef.current?.focus();

    inputRef.current?.select();
    textareaRef.current?.select();
  }, [editingField, textareaRef]);

  const handleDelete = async () => {
    const ok = await confirmDelete();

    if (!ok) return;

    await deleteProject(
      { id: project._id },
      {
        onSuccess: () => {
          toast.success("Project deleted successfully", {
            duration: DEFAULT_DURATION,
            position: DEFAULT_POSITION,
          });
          router.back();
        },
        onError: () => {
          toast.error("Fail to delete the project", {
            duration: DEFAULT_DURATION,
            position: DEFAULT_POSITION,
          });
        },
      },
    );
  };

  const handleCancel = async () => {
    if (isDirty) {
      const ok = await confirmUnsave();

      if (!ok) return;
    }
    router.back();
  };

  const handleStatus = async (status: ProjectStatus) => {
    await updateProject(
      {
        id: project._id,
        updateOptions: {
          status,
          showOnHome: status === "unpublished" && false,
        },
      },
      {
        onSuccess: () => {
          toast.success(
            status === "published"
              ? "Project published successfully!"
              : "Project unpublished successfully!",
            {
              duration: DEFAULT_DURATION,
              position: DEFAULT_POSITION,
            },
          );
        },
        onError: () => {
          toast.error(
            `Fail to ${status === "published" ? "publish" : "unpublish"} the project`,
            {
              duration: DEFAULT_DURATION,
              position: DEFAULT_POSITION,
            },
          );
        },
      },
    );
  };

  const handleHomeFeature = async (showOnHome: boolean) => {
    if (showOnHome && !isPublished) return;
    await updateProject(
      {
        id: project._id,
        updateOptions: { showOnHome },
      },
      {
        onSuccess: () => {
          toast.success(
            showOnHome
              ? "Project featured on home page"
              : "Project removed from home page",
            {
              duration: DEFAULT_DURATION,
              position: DEFAULT_POSITION,
            },
          );
        },
        onError: () => {
          toast.error("Failed to update home page feature", {
            duration: DEFAULT_DURATION,
            position: DEFAULT_POSITION,
          });
        },
      },
    );
  };

  const handleToggleHomeFeature = async () => {
    if (project.showOnHome) {
      const ok = await confirmRemoveFromHome();
      if (!ok) return;
      handleHomeFeature(false);
      return;
    }

    if (canShowOnHome) {
      handleHomeFeature(true);
      return;
    }

    setIsReplaceDialogOpen(true);
  };

  const handleSave = async () => {
    if (!draft.coverImage) {
      toast.error("Please upload a cover image", {
        duration: DEFAULT_DURATION,
        position: DEFAULT_POSITION,
      });

      return;
    }

    if (!draft.images.length) {
      toast.error("Please upload at least one image", {
        duration: DEFAULT_DURATION,
        position: DEFAULT_POSITION,
      });

      return;
    }

    try {
      setIsUploading(true);
      setIsOpen(true);
      setProgress(10);

      const [coverImageId, galleryImageIds] = await Promise.all([
        resolveCoverImage(),
        resolveGalleryImages(),
      ]);

      setProgress(50);

      if (replaceProjectId && project.status === "published") {
        await updateProject({
          id: replaceProjectId,
          updateOptions: {
            showOnHome: false,
          },
        });
      }

      await updateProject({
        id: project._id,
        updateOptions: {
          title: draft.title,
          category: draft.category,
          location: draft.location,
          year: draft.year,
          description: draft.description,
          showOnHome: replaceProjectId ? true : project.showOnHome,
          slug:
            project.title !== draft.title
              ? createSlug(draft.title)
              : project.slug,
          aboutProjectLayout: draft.aboutProjectLayout,
          coverImage: coverImageId,
          images: galleryImageIds,
        },
      });

      setProgress(80);

      const replacedImageIds = draft.images.flatMap((image) =>
        image.type === "existing" && image.replacedFile ? [image.imageId] : [],
      );

      const imageIdsToDelete = [...deletedImageIds, ...replacedImageIds];

      if (imageIdsToDelete.length) {
        await Promise.all(
          imageIdsToDelete.map((id) => deleteImage({ storageId: id })),
        );
      }

      setProgress(100);

      setTimeout(() => {
        setIsOpen(false);

        setTimeout(() => {
          setProgress(0);
          router.back();
        }, 200);
      }, 500);
    } catch (error) {
      toast.error("Something went wrong while creating the project", {
        duration: DEFAULT_DURATION,
        position: DEFAULT_POSITION,
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <>
      <ProgressDialog
        isOpen={isOpen}
        setIsOpen={setIsOpen}
        isPending={updatingProject}
        isUploading={isUploading}
        isError={isUpdateError}
        progress={progress}
        error={updateError!}
        mode="edit"
      />
      <ReplaceProjectDialog
        openDialog={isReplaceDialogOpen}
        onOpenChange={setIsReplaceDialogOpen}
        projects={onHomeProjects}
        loadingProjects={loadingProject === "LoadingFirstPage"}
        onReplace={(id) => {
          setReplaceProjectId(id);
          setShowOnHome(id !== null);
          setIsDirty(true);
          setIsReplaceDialogOpen(false);
        }}
      />
      <NavigationGuard showBlock={isDirty} />

      <DeleteComfirmDialog />
      <UnsaveComfirmDialog />
      <RemoveFromHomeDialog />

      <div className="sticky top-0 z-40 hidden w-full border-b border-brand-secondary/10 bg-brand-primary/60 backdrop-blur-md md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3 md:px-12">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCancel}
              disabled={updatingProject || isUploading}
              className="gap-2 text-brand-secondary/70 hover:text-brand-secondary"
            >
              <ArrowLeft className="size-4" />
              Cancel
            </Button>

            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-xs font-medium tracking-wide",
                isPublished
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : isDraft
                    ? "bg-amber-50 text-amber-700 border border-amber-200"
                    : "bg-slate-50 text-slate-700 border border-slate-200",
              )}
            >
              {isPublished ? "Live" : isDraft ? "Draft" : "Unpublished"}
            </span>

            {project.showOnHome && (
              <span className="rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-xs font-medium tracking-wide text-violet-700">
                Featured on home page
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={handleDelete}
              disabled={updatingProject || isUploading}
              size="icon"
              variant="ghost"
              title="Delete project"
              className="text-red-500 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="size-4" />
            </Button>

            <div className="h-4 w-px bg-brand-secondary/15 mx-1" />

            {canShowOnHomeLoading ? (
              <Skeleton className="size-8 rounded-xl" />
            ) : (
              <Button
                variant="outline"
                onClick={handleToggleHomeFeature}
                disabled={updatingProject || isUploading || !isPublished}
                className={cn(
                  "relative size-9 rounded-xl border-brand-secondary/20 p-0 text-brand-secondary hover:bg-brand-secondary/5",
                  replaceProjectId &&
                    "border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20",
                )}
                title={
                  project.showOnHome
                    ? "Remove from home page"
                    : canShowOnHome
                      ? "Feature on home page"
                      : "Replace a featured project"
                }
              >
                {project.showOnHome ? (
                  <>
                    <House className="size-4" />
                    <span className="absolute left-1/2 top-1/2 h-5 w-[1.2px] -translate-x-1/2 -translate-y-1/2 rotate-45 bg-current" />
                  </>
                ) : canShowOnHome ? (
                  <HousePlus className="size-4" />
                ) : (
                  <House className="size-4" />
                )}
              </Button>
            )}

            <Button
              variant="outline"
              onClick={() =>
                handleStatus(isPublished ? "unpublished" : "published")
              }
              disabled={updatingProject || isUploading}
              className="border-brand-secondary/20 text-brand-secondary hover:bg-brand-secondary/5"
            >
              {updatingProject
                ? isPublished
                  ? "Unpublishing..."
                  : "Publishing..."
                : isPublished
                  ? "Unpublish"
                  : "Publish"}
            </Button>

            <Button
              onClick={() => handleSave()}
              disabled={!isDirty || updatingProject || isUploading}
              className="bg-brand-secondary text-white shadow-sm hover:bg-brand-secondary/90"
            >
              Save Changes
            </Button>
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-between gap-3 border-t border-brand-secondary/10 bg-brand-primary/60 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-lg backdrop-blur-md md:hidden">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCancel}
          disabled={updatingProject || isUploading}
          className="text-brand-secondary/70"
        >
          Cancel
        </Button>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => handleSave()}
            disabled={!isDirty || updatingProject || isUploading}
            className="bg-brand-secondary px-6 text-white"
          >
            Save Changes
          </Button>

          {canShowOnHomeLoading ? (
            <Skeleton className="size-8 rounded-xl" />
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={handleToggleHomeFeature}
              disabled={updatingProject || isUploading || !isPublished}
              className="relative size-8 rounded-xl border-brand-secondary/20 p-0"
              title={
                project.showOnHome
                  ? "Remove from home page"
                  : canShowOnHome
                    ? "Feature on home page"
                    : "Replace a featured project"
              }
            >
              {project.showOnHome ? (
                <>
                  <House className="size-4" />
                  <span className="absolute left-1/2 top-1/2 h-5 w-[1.2px] -translate-x-1/2 -translate-y-1/2 rotate-45 bg-current" />
                </>
              ) : canShowOnHome ? (
                <HousePlus className="size-4" />
              ) : (
                <House className="size-4" />
              )}
            </Button>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  className="shrink-0 border-brand-secondary/20"
                />
              }
            >
              <MoreVertical className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center" className="w-48">
              <DropdownMenuItem
                onClick={() =>
                  handleStatus(isPublished ? "unpublished" : "published")
                }
                disabled={updatingProject || isUploading}
                className="gap-2"
              >
                {isPublished ? (
                  <>
                    <GlobeLock className="size-4 text-amber-600" />
                    <span>Unpublish</span>
                  </>
                ) : (
                  <>
                    <Globe className="size-4 text-emerald-600" />
                    <span>Publish</span>
                  </>
                )}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleDelete}
                disabled={updatingProject || isUploading}
                className="gap-2 text-red-600 focus:bg-red-50 focus:text-red-600"
              >
                <Trash2 className="size-4" />
                <span>Delete Project</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="min-h-screen">
        <section className="mx-auto max-w-7xl px-6 pb-16 pt-12 md:px-12 md:pt-10">
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div>
              <p
                onClick={() => setEditingField("category")}
                className="mb-4 cursor-pointer md:block hidden text-sm font-semibold uppercase tracking-[0.25em] text-amber-700"
              >
                {editingField === "category" ? (
                  <input
                    ref={inputRef}
                    type="text"
                    autoFocus
                    disabled={updatingProject || isUploading}
                    value={draft.category}
                    onFocus={(e) => e.currentTarget.select()}
                    onChange={(e) => updateField("category", e.target.value)}
                    onBlur={() => setEditingField(null)}
                    onKeyDown={handleKeyDown}
                    className="border-b border-brand-secondary bg-transparent uppercase tracking-[0.25em] outline-none"
                  />
                ) : (
                  draft.category || DEFAULT_TEXT
                )}
              </p>
              <div onClick={() => setEditingField("title")}>
                {editingField === "title" ? (
                  <input
                    ref={inputRef}
                    type="text"
                    disabled={updatingProject || isUploading}
                    value={draft.title}
                    onChange={(e) => updateField("title", e.target.value)}
                    onBlur={() => setEditingField(null)}
                    onKeyDown={handleKeyDown}
                    className="w-full max-w-3xl bg-transparent text-5xl font-medium leading-tight text-brand-secondary outline-none md:text-6xl lg:text-7xl"
                  />
                ) : (
                  <h3 className="max-w-3xl cursor-pointer text-5xl font-medium leading-tight text-brand-secondary md:text-6xl lg:text-7xl">
                    {draft.title || DEFAULT_TEXT}
                  </h3>
                )}
              </div>
            </div>
            <div className="flex gap-10 text-sm text-brand-secondary/70">
              <div>
                <p className="mb-1 text-xs uppercase tracking-widest text-amber-700">
                  Location
                </p>
                <div onClick={() => setEditingField("location")}>
                  {editingField === "location" ? (
                    <input
                      ref={inputRef}
                      type="text"
                      disabled={updatingProject || isUploading}
                      value={draft.location}
                      onChange={(e) => updateField("location", e.target.value)}
                      onBlur={() => setEditingField(null)}
                      onKeyDown={handleKeyDown}
                      className="w-35 border-b border-brand-secondary bg-transparent outline-none"
                    />
                  ) : (
                    <p className="cursor-pointer">
                      {draft.location || DEFAULT_TEXT}
                    </p>
                  )}
                </div>
              </div>
              <div>
                <p className="mb-1 text-xs uppercase tracking-widest text-amber-700">
                  Year
                </p>
                <div onClick={() => setEditingField("year")}>
                  {editingField === "year" ? (
                    <input
                      ref={inputRef}
                      type="text"
                      disabled={updatingProject || isUploading}
                      value={draft.year}
                      onChange={(e) => updateField("year", e.target.value)}
                      onBlur={() => setEditingField(null)}
                      onKeyDown={handleKeyDown}
                      className="w-10 border-b border-brand-secondary bg-transparent outline-none"
                    />
                  ) : (
                    <p className="cursor-pointer">
                      {draft.year || DEFAULT_TEXT}
                    </p>
                  )}
                </div>
              </div>
              <div className="block md:hidden">
                <p className="mb-1 text-xs uppercase tracking-widest text-amber-700">
                  Category
                </p>
                <div onClick={() => setEditingField("category")}>
                  {editingField === "category" ? (
                    <input
                      ref={inputRef}
                      type="text"
                      disabled={updatingProject || isUploading}
                      value={draft.category}
                      onChange={(e) => updateField("category", e.target.value)}
                      onBlur={() => setEditingField(null)}
                      onKeyDown={handleKeyDown}
                      className="w-20 border-b border-brand-secondary bg-transparent outline-none"
                    />
                  ) : (
                    <p className="cursor-pointer">
                      {draft.category || DEFAULT_TEXT}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-7xl px-6 md:px-12">
          <div
            onDragOver={handleDragOver}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={cn(
              "group relative overflow-hidden bg-brand-secondary/2 transition-all duration-300 md:p-6",
              isDragging
                ? "border-brand-secondary/50 bg-brand-secondary/5"
                : "border-brand-secondary/10",
            )}
          >
            <div className="relative aspect-video overflow-hidden border border-brand-secondary/10">
              {draft.coverImage ? (
                <>
                  {draft.coverImage.type === "existing" &&
                  !draft.coverImage.replacedFile ? (
                    <ImagePreview
                      variant="cover"
                      storageId={draft.coverImage.imageId as Id<"_storage">}
                    />
                  ) : (
                    <Image
                      src={draft.coverImage.previewUrl!}
                      fill
                      alt="Cover image preview"
                      sizes="(max-width: 768px) 100vw, 1280px"
                      className="object-cover"
                    />
                  )}
                  <div className="absolute flex flex-col bg-black/30 top-0 right-0">
                    {!isPublished && (
                      <Button
                        onClick={() => handleCoverImageChange(null)}
                        size={"icon"}
                        disabled={updatingProject || isUploading}
                        className="p-1 bg-transparent text-white md:hidden hover:bg-black/50"
                      >
                        <X className="size-4" />
                      </Button>
                    )}
                    <Button
                      onClick={() => imageInput.current?.click()}
                      size="icon"
                      disabled={updatingProject || isUploading}
                      className="p-1 bg-transparent text-white md:hidden hover:bg-black/50"
                    >
                      <Upload className="size-4" />
                    </Button>
                  </div>
                  <div className="hidden absolute inset-0 md:flex items-center justify-center bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <div className="flex items-center gap-3">
                      <Button
                        onClick={() => imageInput.current?.click()}
                        disabled={updatingProject || isUploading}
                        className="flex items-center hover:bg-white/90 gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-brand-secondary shadow-lg transition-transform hover:scale-105"
                      >
                        <Upload size={16} /> Replace
                      </Button>
                      {!isPublished && (
                        <Button
                          onClick={() => handleCoverImageChange(null)}
                          disabled={updatingProject || isUploading}
                          className="flex items-center hover:bg-white/90 gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-red-600 shadow-lg transition-transform hover:scale-105"
                        >
                          <Trash2 size={16} /> Remove
                        </Button>
                      )}
                    </div>
                  </div>
                  {isDragging && (
                    <div className="absolute inset-0 flex items-center justify-center bg-brand-secondary/60">
                      <p className="text-lg font-medium text-white">
                        Drop to replace cover image
                      </p>
                    </div>
                  )}
                </>
              ) : (
                <label
                  htmlFor="project-cover-image"
                  className={cn(
                    "flex h-full cursor-pointer flex-col items-center justify-center gap-4 p-8 text-center transition-all duration-300",
                    isDragging ? "scale-[1.01]" : "group-hover:scale-[1.01]",
                  )}
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border border-brand-secondary/15 bg-white text-brand-secondary shadow-sm">
                    <Upload />
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-semibold uppercase tracking-[0.28em] text-amber-700">
                      Upload Cover Image
                    </p>
                    <h4 className="text-2xl font-medium text-brand-secondary md:text-3xl">
                      {isDragging
                        ? "Drop your image here"
                        : "Drag & drop or click to browse"}
                    </h4>
                    <p className="text-sm text-brand-secondary/60">
                      JPG, PNG, WEBP up to 1MB
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-brand-secondary/15 bg-white px-4 py-2 text-sm font-medium text-brand-secondary shadow-sm transition-transform duration-200 hover:-translate-y-px">
                    <span>Select Image </span>
                  </div>
                </label>
              )}
              <input
                id="project-cover-image"
                ref={imageInput}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>
          </div>
        </section>
        <section className="group md:relative mx-auto max-w-7xl px-6 py-20 md:px-12 md:py-28">
          <div className="flex md:flex-col pb-3 gap-2 opacity-100 md:absolute md:right-12 md:top-27">
            <Button
              className="inline-flex"
              size="icon"
              variant={
                draft.aboutProjectLayout === "vertical" ? "default" : "outline"
              }
              onClick={() => {
                updateField("aboutProjectLayout", "vertical");
              }}
            >
              <Columns3 />
            </Button>
            <Button
              size="icon"
              variant={
                draft.aboutProjectLayout === "horizontal"
                  ? "default"
                  : "outline"
              }
              onClick={() => updateField("aboutProjectLayout", "horizontal")}
            >
              <Rows3 />
            </Button>
          </div>
          <div
            className={cn(
              "grid grid-cols-1 gap-10",
              draft.aboutProjectLayout === "horizontal" && "md:grid-cols-3",
            )}
          >
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-700">
                About the Project
              </p>
            </div>
            <div
              className="md:col-span-2"
              onClick={() => setEditingField("description")}
            >
              {editingField === "description" ? (
                <textarea
                  ref={textareaRef}
                  value={draft.description}
                  disabled={updatingProject || isUploading}
                  onChange={(e) => updateField("description", e.target.value)}
                  onBlur={() => setEditingField(null)}
                  onKeyDown={handleKeyDown}
                  rows={3}
                  className="w-full resize-none bg-transparent text-2xl leading-relaxed text-brand-secondary outline-none md:text-3xl"
                />
              ) : (
                <div
                  className={cn(
                    "max-w-3xl whitespace-pre-line cursor-pointer text-2xl leading-relaxed text-brand-secondary md:text-3xl",
                    draft.aboutProjectLayout === "vertical" && "min-w-full",
                  )}
                >
                  {draft.description}
                </div>
              )}
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-7xl px-6 pb-24 md:px-12">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {draft.images.map((image, index) => (
              <div
                key={index}
                className="group relative aspect-4/3 overflow-hidden border border-brand-secondary/10 bg-brand-secondary/2"
              >
                {image.type === "existing" && !image.replacedFile ? (
                  <ImagePreview
                    variant="gallery"
                    storageId={image.imageId as Id<"_storage">}
                    index={index}
                  />
                ) : (
                  <Image
                    src={image.previewUrl!}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    alt={`Gallery image ${index + 1} preview`}
                    className="object-cover"
                  />
                )}
                <div className="absolute flex flex-col bg-black/30 top-0 right-0">
                  <Button
                    onClick={() => removeGalleryImageByIndex(index)}
                    size="icon"
                    disabled={updatingProject || isUploading}
                    className="p-1 bg-transparent text-white md:hidden hover:bg-black/50"
                  >
                    <X className="size-4" />
                  </Button>
                  <Button
                    onClick={() =>
                      document
                        .getElementById(`replace-gallery-image-${index} `)
                        ?.click()
                    }
                    size="icon"
                    disabled={updatingProject || isUploading}
                    className="p-1 bg-transparent text-white md:hidden hover:bg-black/50"
                  >
                    <Upload className="size-4" />
                  </Button>
                </div>
                <div className="absolute inset-0 hidden items-center justify-center bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:flex">
                  <div className="flex items-center gap-3">
                    <input
                      id={`replace-gallery-image-${index} `}
                      type="file"
                      disabled={updatingProject || isUploading}
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) replaceGalleryImageByIndex(index, file);
                        e.target.value = "";
                      }}
                    />
                    <Button
                      onClick={() =>
                        document
                          .getElementById(`replace-gallery-image-${index} `)
                          ?.click()
                      }
                      disabled={updatingProject || isUploading}
                      className="flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-brand-secondary shadow-lg transition-transform hover:scale-105 hover:bg-white/90"
                    >
                      <Upload size={16} /> Replace
                    </Button>
                    <Button
                      onClick={() => removeGalleryImageByIndex(index)}
                      disabled={updatingProject || isUploading}
                      className="flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-red-600 shadow-lg transition-transform hover:scale-105 hover:bg-white/90"
                    >
                      <Trash2 size={16} /> Remove
                    </Button>
                  </div>
                </div>
              </div>
            ))}
            {draft.images.length < MAX_IMAGES && (
              <div className="border border-dashed border-brand-secondary/25 bg-brand-secondary/2 p-6 transition-colors hover:border-brand-secondary/50 md:p-8">
                <label
                  htmlFor="project-gallery-images"
                  className="flex aspect-4/3 cursor-pointer items-center justify-center gap-3 text-center text-brand-secondary"
                >
                  <Plus size={22} />
                  <span className="text-lg font-medium">Upload Image</span>
                </label>
                <input
                  id="project-gallery-images"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files) addGalleryNewImages(e.target.files);
                    e.target.value = "";
                  }}
                />
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
};

export default EditProjectPage;
