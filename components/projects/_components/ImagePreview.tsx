import Image from 'next/image';

import { Id } from '@/convex/_generated/dataModel';

import { useGetImage } from '../api/use-get-image';
import { LoadingProjectImage } from './Loading/LoadingProjectCard';

interface ImagePreviewProps {
  storageId: Id<"_storage">;
  index?: number;
  variant: "gallery" | "cover";
}

const ImagePreview = ({
  storageId,
  index,
  variant
}: ImagePreviewProps) => {
  const { data: imageUrl, isLoading } = useGetImage({
    storageId,
  });

  if (isLoading) {
    return <LoadingProjectImage variant={variant} />
  }

  if (!imageUrl) {
    return <div>Preview unavailable</div>;
  }

  return (
    <Image
      src={imageUrl}
      fill
      loading={variant === "cover" ? "eager" : "lazy"}
      sizes={variant === "gallery" ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 100vw, 1280px"}
      alt={variant === "gallery" ? `Gallery image ${index ?? 0 + 1} preview` : "Cover image preview"}
      className="object-cover"
    />
  );
};

export default ImagePreview;
