import { getImageProps, type ImageLoaderProps, type ImageProps } from "next/image";

function sanityImageLoader({ src, width, quality }: ImageLoaderProps) {
  const url = new URL(src);
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? 75));
  url.searchParams.set("fit", "max");
  url.searchParams.set("auto", "format");
  return url.toString();
}

type SanityImageProps = Omit<ImageProps, "loader" | "src"> & { src: string };

export function SanityImage(image: SanityImageProps) {
  const { props: { alt, ...props } } = getImageProps({ ...image, loader: sanityImageLoader });
  // Next generates responsive image attributes with the Sanity CDN loader.
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...props} alt={alt} />;
}
