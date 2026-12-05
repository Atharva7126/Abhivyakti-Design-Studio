"use client";

import { useCallback, useEffect, useState } from 'react';

import { EditableFields, ProjectDraft, ProjectViewData } from '../projects.types';
import { createEmptyProjectDraft } from '../projects.utils';

interface UseProjectEditorOptions {
  initialProject?: ProjectDraft;
}

export const useProjectCreate = ({
  initialProject,
}: UseProjectEditorOptions = {}) => {
  const [draft, setDraft] = useState<ProjectDraft>(
    initialProject ?? createEmptyProjectDraft(),
  );

  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [galleryPreviews, setGalleryPreviews] = useState<string[]>([]);

  useEffect(() => {
    if (!draft.coverImage) {
      setCoverPreview(null);
      return;
    }

    const objectUrl = URL.createObjectURL(draft.coverImage);

    setCoverPreview(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [draft.coverImage]);

  useEffect(() => {
    const objectUrls = draft.images.map((image) => URL.createObjectURL(image));

    setGalleryPreviews(objectUrls);

    return () => {
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [draft.images]);

  const updateField = useCallback(
    <K extends keyof EditableFields>(field: K, value: EditableFields[K]) => {
      setDraft((previous) => ({
        ...previous,
        [field]: value,
      }));
    },
    [],
  );

  const setCoverImage = useCallback((file: File | null) => {
    setDraft((previous) => ({
      ...previous,
      coverImage: file,
    }));
  }, []);

  const addGalleryImages = useCallback((files: File[]) => {
    setDraft((previous) => ({
      ...previous,
      images: [...previous.images, ...files].slice(0, 6),
    }));
  }, []);

  const replaceGalleryImage = useCallback((index: number, file: File) => {
    setDraft((previous) => ({
      ...previous,
      images: previous.images.map((image, currentIndex) =>
        currentIndex === index ? file : image,
      ),
    }));
  }, []);

  const removeGalleryImage = useCallback((index: number) => {
    setDraft((previous) => ({
      ...previous,
      images: previous.images.filter(
        (_, currentIndex) => currentIndex !== index, //? keeps every image except the one at that index
      ),
    }));
  }, []);

  const reset = useCallback(() => {
    setDraft(createEmptyProjectDraft());
  }, []);

  const project: ProjectViewData = {
    title: draft.title,
    category: draft.category,
    location: draft.location,
    year: draft.year,
    description: draft.description,
    coverImage: coverPreview,
    images: galleryPreviews,
    aboutProjectLayout: draft.aboutProjectLayout,
  };

  return {
    draft,
    project,
    updateField,
    setCoverImage,
    addGalleryImages,
    replaceGalleryImage,
    removeGalleryImage,
    reset,
  };
};
