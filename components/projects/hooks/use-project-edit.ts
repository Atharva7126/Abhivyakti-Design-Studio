import { useCallback, useState } from 'react';

import { Id } from '@/convex/_generated/dataModel';

import { EditableFields, NewProjectImage, Project, ProjectEditDraft } from '../projects.types';
import { createEditDraft } from '../projects.utils';

export const useProjectEdit = (project: Project) => {
  const [draft, setDraft] = useState<ProjectEditDraft>(
    createEditDraft(project),
  );

  const [deletedImageIds, setDeletedImageIds] = useState<Id<"_storage">[]>([]);
  const [isDirty, setIsDirty] = useState(false);

  const updateField = useCallback(
    <K extends keyof EditableFields>(field: K, value: EditableFields[K]) => {
      setDraft((previous) => ({
        ...previous,
        [field]: value,
      }));
      setIsDirty(true);
    },
    [],
  );

  const handleCoverImageChange = useCallback((file: File | null) => {
    setDraft((prev) => {
      const currentCover = prev.coverImage;

      //? delete image
      if (file === null) {
        if (currentCover?.type === "new") {
          URL.revokeObjectURL(currentCover.previewUrl);
        }

        if (currentCover?.type === "existing") {
          setDeletedImageIds((prev) =>
            prev.includes(currentCover.imageId)
              ? prev
              : [...prev, currentCover.imageId],
          );
        }

        return {
          ...prev,
          coverImage: null,
        };
      }

      const previewUrl = URL.createObjectURL(file);

      if (currentCover?.type === "new") {
        URL.revokeObjectURL(currentCover.previewUrl);

        return {
          ...prev,
          coverImage: {
            type: "new",
            file,
            previewUrl,
          },
        };
      }

      if (currentCover?.type === "existing") {
        if (currentCover.previewUrl) {
          URL.revokeObjectURL(currentCover.previewUrl);
        }

        return {
          ...prev,
          coverImage: {
            type: "existing",
            imageId: currentCover.imageId,
            replacedFile: file,
            previewUrl,
          },
        };
      }

      return {
        ...prev,
        coverImage: {
          type: "new",
          file,
          previewUrl,
        },
      };
    });

    setIsDirty(true);
  }, []);

  const replaceGalleryImageByIndex = useCallback(
    (index: number, file: File) => {
      const previewUrl = URL.createObjectURL(file);

      setDraft((prev) => {
        const target = prev.images[index];

        if (!target) {
          URL.revokeObjectURL(previewUrl);
          return prev;
        }

        //? if a newly added image is replaced
        if (target.type === "new") {
          URL.revokeObjectURL(target.previewUrl);

          const updatedImages = [...prev.images];

          updatedImages[index] = {
            type: "new",
            file,
            previewUrl,
          };

          return {
            ...prev,
            images: updatedImages,
          };
        }

        //? if a existing image is replaced
        if (target.previewUrl) {
          URL.revokeObjectURL(target.previewUrl);
        }

        const updatedImages = [...prev.images];

        updatedImages[index] = {
          type: "existing",
          imageId: target.imageId,
          replacedFile: file,
          previewUrl,
        };

        return {
          ...prev,
          images: updatedImages,
        };
      });

      setIsDirty(true);
    },
    [],
  );

  const removeGalleryImageByIndex = useCallback((index: number) => {
    setDraft((prev) => {
      const target = prev.images[index];
      if (!target) return prev;

      if (target.type === "new") {
        URL.revokeObjectURL(target.previewUrl);
      }

      if (target.type === "existing") {
        setDeletedImageIds((prev) => [...prev, target.imageId]);
      }

      return {
        ...prev,
        images: prev.images.filter((_, i) => i !== index),
      };
    });

    setIsDirty(true);
  }, []);

  const addGalleryNewImages = useCallback((files: FileList) => {
    const newImages: NewProjectImage[] = Array.from(files).map((file) => ({
      type: "new",
      file,
      previewUrl: URL.createObjectURL(file),
    }));

    setDraft((prev) => ({
      ...prev,
      images: [...prev.images, ...newImages],
    }));

    setIsDirty(true);
  }, []);

  return {
    draft,
    isDirty,
    deletedImageIds,
    setIsDirty,
    updateField,
    handleCoverImageChange,
    addGalleryNewImages,
    replaceGalleryImageByIndex,
    removeGalleryImageByIndex,
  };
};
