"use client";

import { useMutation } from "convex/react";
import {
  ArrowLeft,
  Columns3,
  House,
  Plus,
  Rows3,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { useCreateProject } from "@/components/projects/api/use-create-projects";
import ProgressDialog from "@/components/projects/dialogs/progress-dialog";
import { useProjectCreate } from "@/components/projects/hooks/use-project-create";
import { ProjectStatus } from "@/components/projects/projects.types";
import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { cn } from "@/lib/utils";
import NavigationGuard from "@/lib/navigation-guard";
import { useConfirm } from "@/modals/confirm-model";
import { useCanShowOnHome } from "@/components/projects/api/use-can-show-on-home";
import ReplaceProjectDialog from "@/components/projects/dialogs/replace-project-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetProjects } from "@/components/projects/api/use-get-project";
import { useUpdateProject } from "@/components/projects/api/use-update-project";

export const MAX_IMAGES = 6;
export const MAX_FILE_SIZE = 1024 * 1024;
export const DEFAULT_TEXT = "Click to add text";
export const DEFAULT_DURATION = 2000;
export const DEFAULT_POSITION = "top-center";

const AddProjectPage = () => {
  const {
    draft,
    project,
    updateField: updateDraftField,
    setCoverImage: setDraftCoverImage,
    addGalleryImages: addDraftGalleryImages,
    replaceGalleryImage: replaceDraftGalleryImage,
    removeGalleryImage: removeDraftGalleryImage,
    reset,
  } = useProjectCreate();

  const {
    mutate: createProject,
    isPending: creatingProject,
    isError: isProjectError,
    error: projectError,
  } = useCreateProject();

  const generateUploadUrl = useMutation(api.projects.generateUploadUrl);

  const { data: canShowOnHome, isLoading: canShowOnHomeLoading } =
    useCanShowOnHome({
      takeProjects: 6,
    });

  const { data: onHomeProjects, loadingStatus: loadingProject } =
    useGetProjects({ showOnHome: true, status: "published" });

  const { mutate: updateProject } = useUpdateProject();

  const [isOpen, setIsOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [showOnHome, setShowOnHome] = useState(false);
  const [replaceProjectId, setReplaceProjectId] =
    useState<Id<"projects"> | null>(null);
  const [isReplaceDialogOpen, setIsReplaceDialogOpen] = useState(false);

  const [UnsaveComfirmDialog, confirmUnsave] = useConfirm(
    "Discard Unsaved Changes?",
    "You have unsaved changes. Are you sure you want to leave without saving?",
  );

  const updateField = (...args: Parameters<typeof updateDraftField>) => {
    setIsDirty(true);
    updateDraftField(...args);
  };

  const setCoverImage = (...args: Parameters<typeof setDraftCoverImage>) => {
    setIsDirty(true);
    setDraftCoverImage(...args);
  };

  const addGalleryImages = (
    ...args: Parameters<typeof addDraftGalleryImages>
  ) => {
    setIsDirty(true);
    addDraftGalleryImages(...args);
  };

  const replaceGalleryImage = (
    ...args: Parameters<typeof replaceDraftGalleryImage>
  ) => {
    setIsDirty(true);
    replaceDraftGalleryImage(...args);
  };

  const removeGalleryImage = (
    ...args: Parameters<typeof removeDraftGalleryImage>
  ) => {
    setIsDirty(true);
    removeDraftGalleryImage(...args);
  };

  const imageInput = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!editingField || !textareaRef) return;

    inputRef.current?.focus();
    textareaRef.current?.focus();

    inputRef.current?.select();
    textareaRef.current?.select();
  }, [editingField, textareaRef]);

  const { title, category, location, year, description, aboutProjectLayout } =
    draft;
  const previewUrl = project.coverImage;
  const previewUrls = project.images;

  const router = useRouter();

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

  const handleCategoryChange = (value: string) => {
    updateField("category", value.charAt(0).toUpperCase() + value.slice(1));
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && validateImage(file)) setCoverImage(file);
    event.target.value = "";
  };

  const handleImages = (files: FileList) => {
    const validFiles = Array.from(files).filter(validateImage);
    if (!validFiles.length) return;

    const remainingSlots = MAX_IMAGES - project.images.length;
    const filesToAdd = validFiles.slice(0, remainingSlots);
    addGalleryImages(filesToAdd);
  };

  const handleReplaceImage = (index: number, file: File) => {
    if (!validateImage(file)) return;
    if (file.type.startsWith("image/")) replaceGalleryImage(index, file);
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(false);

    const file = event.dataTransfer.files?.[0];

    if (!validateImage(file)) return;
    if (file?.type.startsWith("image/")) setCoverImage(file);
  };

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

  const handleCreateProject = async (status: ProjectStatus) => {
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

      const coverImageId = await uploadImage(draft.coverImage);

      setProgress(40);

      const imageIds = await Promise.all(draft.images.map(uploadImage));

      setProgress(80);

      if (replaceProjectId && status === "published") {
        await updateProject({
          id: replaceProjectId,
          updateOptions: {
            showOnHome: false,
          },
        });
      }

      await createProject({
        title: draft.title,
        category: draft.category,
        location: draft.location,
        year: draft.year,
        description: draft.description,
        status,
        showOnHome: replaceProjectId && status === "published" ? true : canShowOnHome,
        coverImage: coverImageId,
        images: imageIds,
        aboutProjectLayout: draft.aboutProjectLayout,
      });

      setProgress(100);

      setTimeout(() => {
        setIsOpen(false);

        setTimeout(() => {
          setProgress(0);
          reset();
          setIsDirty(false);
          router.push("/studio/projects");
        }, 200);
      }, 500);
    } catch {
      toast.error("Something went wrong while creating the project", {
        duration: DEFAULT_DURATION,
        position: DEFAULT_POSITION,
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleCancel = async () => {
    if (isDirty) {
      const ok = await confirmUnsave();

      if (!ok) return;
    }
    router.back();
  };

  return (
    <>
      <ProgressDialog
        isOpen={isOpen}
        setIsOpen={setIsOpen}
        isPending={creatingProject}
        isUploading={isUploading}
        isError={isProjectError}
        progress={progress}
        error={projectError!}
        mode="create"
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
      <UnsaveComfirmDialog />
      <div className="sticky top-0 z-40 hidden w-full border-b border-brand-secondary/10 bg-brand-primary/60 backdrop-blur-md md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3 md:px-12">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCancel}
              disabled={creatingProject || isUploading || canShowOnHome}
              className="gap-2 text-brand-secondary/70 hover:text-brand-secondary"
            >
              <ArrowLeft className="size-4" />
              Discard
            </Button>
          </div>

          <div className="flex items-center gap-2">
            {canShowOnHomeLoading ? (
              <Skeleton className="size-9 rounded-xl" />
            ) : (
              <Button
                variant="outline"
                onClick={() => setIsReplaceDialogOpen(true)}
                disabled={creatingProject || isUploading || canShowOnHome}
                className={cn(
                  "size-9 rounded-xl border p-0",
                  showOnHome && replaceProjectId
                    ? "border-emerald-600/30 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                    : "border-brand-secondary/20 text-brand-secondary hover:bg-brand-secondary/5",
                )}
              >
                <House className="size-4" />
              </Button>
            )}

            <Button
              variant="outline"
              onClick={() => handleCreateProject("draft")}
              disabled={creatingProject || isUploading}
              className="rounded-xl border-brand-secondary/20 px-4 text-brand-secondary hover:bg-brand-secondary/5"
            >
              Save as Draft
            </Button>

            <Button
              onClick={() => handleCreateProject("published")}
              disabled={creatingProject || isUploading}
              className="rounded-xl bg-brand-secondary px-5 text-white shadow-md hover:bg-brand-secondary/90 hover:shadow-lg"
            >
              Create & Publish
            </Button>
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-between gap-2 border-t border-brand-secondary/10 bg-brand-primary/60 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-lg backdrop-blur-md md:hidden">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCancel}
          disabled={creatingProject || isUploading}
          className="text-brand-secondary/70 hover:text-red-600"
        >
          Discard
        </Button>

        <div className="flex items-center gap-2">
          {canShowOnHomeLoading ? (
            <Skeleton className="size-8 rounded-xl" />
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsReplaceDialogOpen(true)}
              disabled={creatingProject || isUploading || canShowOnHome}
              className={cn(
                "size-8 md:size-9 rounded-xl border p-0",
                showOnHome && replaceProjectId
                  ? "border-emerald-600/30 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                  : "border-brand-secondary/20 text-brand-secondary hover:bg-brand-secondary/5",
              )}
            >
              <House className="size-4" />
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={() => handleCreateProject("draft")}
            disabled={creatingProject || isUploading}
            className="rounded-xl border-brand-secondary/20 text-brand-secondary hover:bg-brand-secondary/5"
          >
            Draft
          </Button>

          <Button
            size="sm"
            onClick={() => handleCreateProject("published")}
            disabled={creatingProject || isUploading}
            className="rounded-xl bg-brand-secondary px-4 text-white shadow-sm hover:bg-brand-secondary/90"
          >
            Create Project
          </Button>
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
                    disabled={creatingProject || isUploading}
                    value={category}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    onFocus={(e) => e.currentTarget.select()}
                    onBlur={() => setEditingField(null)}
                    onKeyDown={handleKeyDown}
                    className="border-b border-brand-secondary bg-transparent uppercase tracking-[0.25em] outline-none"
                  />
                ) : (
                  category || DEFAULT_TEXT
                )}
              </p>
              <div onClick={() => setEditingField("title")}>
                {editingField === "title" ? (
                  <input
                    ref={inputRef}
                    type="text"
                    disabled={creatingProject || isUploading}
                    value={title}
                    onChange={(e) => updateField("title", e.target.value)}
                    onBlur={() => setEditingField(null)}
                    onKeyDown={handleKeyDown}
                    className="w-full max-w-3xl bg-transparent text-5xl font-medium leading-tight text-brand-secondary outline-none md:text-6xl lg:text-7xl"
                  />
                ) : (
                  <h3 className="max-w-3xl text-5xl font-medium leading-tight text-brand-secondary md:text-6xl lg:text-7xl">
                    {title || DEFAULT_TEXT}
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
                      id="loaction-input"
                      ref={inputRef}
                      type="text"
                      disabled={creatingProject || isUploading}
                      value={location}
                      onChange={(e) => updateField("location", e.target.value)}
                      onBlur={() => setEditingField(null)}
                      onKeyDown={handleKeyDown}
                      className="w-35 border-b border-brand-secondary bg-transparent outline-none"
                    />
                  ) : (
                    <p className="cursor-pointer">{location || DEFAULT_TEXT}</p>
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
                      disabled={creatingProject || isUploading}
                      value={year}
                      onChange={(e) => updateField("year", e.target.value)}
                      onBlur={() => setEditingField(null)}
                      onKeyDown={handleKeyDown}
                      className="w-10 border-b border-brand-secondary bg-transparent outline-none"
                    />
                  ) : (
                    <p className="cursor-pointer">{year || DEFAULT_TEXT} </p>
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
                      disabled={creatingProject || isUploading}
                      value={category}
                      onChange={(e) => handleCategoryChange(e.target.value)}
                      onBlur={() => setEditingField(null)}
                      onKeyDown={handleKeyDown}
                      className="w-20 border-b border-brand-secondary bg-transparent outline-none"
                    />
                  ) : (
                    <p className="cursor-pointer">
                      {category || DEFAULT_TEXT}{" "}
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
              {previewUrl ? (
                <>
                  <Image
                    fill
                    src={previewUrl}
                    priority
                    alt="Cover image preview"
                    className="object-cover"
                  />
                  <div className="absolute flex flex-col bg-black/30 top-0 right-0">
                    <Button
                      onClick={() => setCoverImage(null)}
                      size={"icon"}
                      disabled={creatingProject || isUploading}
                      className="p-1 bg-transparent text-white md:hidden hover:bg-black/50"
                    >
                      <X className="size-4" />
                    </Button>
                    <Button
                      onClick={() => imageInput.current?.click()}
                      size="icon"
                      disabled={creatingProject || isUploading}
                      className="p-1 bg-transparent text-white md:hidden hover:bg-black/50"
                    >
                      <Upload className="size-4" />
                    </Button>
                  </div>
                  <div className="hidden absolute inset-0 md:flex items-center justify-center bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <div className="flex items-center gap-3">
                      <Button
                        onClick={() => imageInput.current?.click()}
                        disabled={creatingProject || isUploading}
                        className="flex items-center hover:bg-white/90 gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-brand-secondary shadow-lg transition-transform hover:scale-105"
                      >
                        <Upload size={16} /> Replace
                      </Button>
                      <Button
                        onClick={() => setCoverImage(null)}
                        disabled={creatingProject || isUploading}
                        className="flex items-center hover:bg-white/90 gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-red-600 shadow-lg transition-transform hover:scale-105"
                      >
                        <Trash2 size={16} /> Remove
                      </Button>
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
                  <div className="md:flex hidden h-16 w-16 items-center justify-center rounded-full border border-brand-secondary/15 bg-white text-brand-secondary shadow-sm">
                    <Upload />
                  </div>
                  <div className="space-y-2">
                    <p className="md:text-sm hidden font-semibold uppercase tracking-[0.28em] text-amber-700">
                      Upload Cover Image
                    </p>
                    <h4 className="text-lg font-medium text-brand-secondary md:text-3xl">
                      {isDragging
                        ? "Drop your image here"
                        : "Drag & drop or click to browse"}
                    </h4>
                    <p className="md:text-sm text-xs text-brand-secondary/60">
                      JPG, PNG, WEBP up to 1MB
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-brand-secondary/15 bg-white px-4 py-2 md:text-sm text-xs font-medium text-brand-secondary shadow-sm transition-transform duration-200 hover:-translate-y-px">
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
        <section className="group md:relative mx-auto max-w-7xl px-6 py-10 md:px-12 md:py-28">
          <div className="flex md:flex-col pb-3 gap-2 opacity-100 md:absolute md:right-12 md:top-27">
            <Button
              className="inline-flex"
              size="icon"
              variant={
                aboutProjectLayout === "vertical" ? "default" : "outline"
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
                aboutProjectLayout === "horizontal" ? "default" : "outline"
              }
              onClick={() => updateField("aboutProjectLayout", "horizontal")}
            >
              <Rows3 />
            </Button>
          </div>
          <div
            className={cn(
              "grid grid-cols-1 gap-10",
              aboutProjectLayout === "horizontal" && "md:grid-cols-3",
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
                  value={description}
                  disabled={creatingProject || isUploading}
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
                    aboutProjectLayout === "vertical" && "min-w-full",
                  )}
                >
                  {description}
                </div>
              )}
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-7xl px-6 pb-24 md:px-12">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {previewUrls.map((previewUrl, index) => (
              <div
                key={previewUrl}
                className="group relative aspect-4/3 overflow-hidden border border-brand-secondary/10 bg-brand-secondary/2"
              >
                <Image
                  src={previewUrl}
                  fill
                  alt={`Gallery image ${index + 1} preview `}
                  className="object-cover"
                />
                <div className="absolute flex flex-col bg-black/30 top-0 right-0">
                  <Button
                    onClick={() => removeGalleryImage(index)}
                    size="icon"
                    disabled={creatingProject || isUploading}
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
                    disabled={creatingProject || isUploading}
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
                      disabled={creatingProject || isUploading}
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleReplaceImage(index, file);
                        e.target.value = "";
                      }}
                    />
                    <Button
                      onClick={() =>
                        document
                          .getElementById(`replace-gallery-image-${index} `)
                          ?.click()
                      }
                      disabled={creatingProject || isUploading}
                      className="flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-brand-secondary shadow-lg transition-transform hover:scale-105 hover:bg-white/90"
                    >
                      <Upload size={16} /> Replace
                    </Button>
                    <Button
                      onClick={() => removeGalleryImage(index)}
                      disabled={creatingProject || isUploading}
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
                    if (e.target.files) handleImages(e.target.files);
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

export default AddProjectPage;
