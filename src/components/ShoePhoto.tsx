import Image from "next/image";
import { photoUrl } from "@/lib/photos";

interface Props {
  /** Unsplash photo id (without the "photo-" prefix) */
  id: string;
  alt: string;
  /** Responsive `sizes` hint so next/image picks the right width */
  sizes: string;
  priority?: boolean;
  className?: string;
}

/** Product photograph that fills its (position: relative) parent and is cropped to cover it. */
export function ShoePhoto({ id, alt, sizes, priority, className = "" }: Props) {
  return (
    <Image
      src={photoUrl(id)}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={`photo ${className}`}
    />
  );
}
