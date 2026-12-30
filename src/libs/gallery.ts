const IMAGE_EXTENSION = /\.(jpg|jpeg|png|webp)$/i;

export const EAGER_IMAGE_COUNT = 20;
export const LIGHTBOX_MAX_EDGE = 2400;

export function getImageAlt(path: string) {
  const filename = path
    .split("/")
    .pop()
    ?.replace(IMAGE_EXTENSION, "")
    .replaceAll(/[-_]/g, " ");

  return filename || "Image";
}

export function getImageLoading(index: number) {
  return index < EAGER_IMAGE_COUNT ? "eager" : "lazy";
}

export function getImageAspectStyle({
  height,
  width,
}: {
  height: number;
  width: number;
}) {
  return `--width: ${width}; --height: ${height};`;
}

export function getLightboxSize({
  height,
  width,
}: {
  height: number;
  width: number;
}) {
  const scale = Math.min(1, LIGHTBOX_MAX_EDGE / Math.max(height, width));

  return {
    height: Math.round(height * scale),
    width: Math.round(width * scale),
  };
}
