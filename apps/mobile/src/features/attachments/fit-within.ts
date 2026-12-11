/** Longest side of an attached image after compression (attachments rule 3). */
export const ATTACHMENT_MAX_SIDE = 2048;

/** JPEG quality used when compressing an attached image. */
export const ATTACHMENT_JPEG_QUALITY = 0.8;

/**
 * The size to resize an image to so its longest side fits `maxSide`, keeping its shape.
 * Returns null when it already fits: small images are never enlarged.
 */
export function fitWithin(
  width: number,
  height: number,
  maxSide: number = ATTACHMENT_MAX_SIDE,
): { width: number; height: number } | null {
  const longest = Math.max(width, height);
  if (longest <= maxSide) return null;
  const scale = maxSide / longest;
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}
