import type { ImageSource } from "./assets";

type Props = {
  image: ImageSource;
  sizes?: string;
  priority?: boolean;
  decorative?: boolean;
};

export function Picture({ image, sizes = "100vw", priority = false, decorative = false }: Props) {
  return (
    <picture>
      <source type="image/avif" srcSet={image.avif} sizes={sizes} />
      <source type="image/webp" srcSet={image.webp} sizes={sizes} />
      <img
        src={image.src}
        alt={decorative ? "" : image.alt}
        width={image.width}
        height={image.height}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        draggable={false}
      />
    </picture>
  );
}
