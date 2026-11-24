import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { launchImageLibraryAsync } from 'expo-image-picker';
import { ATTACHMENT_JPEG_QUALITY, fitWithin } from './fit-within';

export interface PickedImage {
  /** A temporary compressed JPEG; keep it with `keepFile` before it is cleaned up. */
  uri: string;
  width: number;
  height: number;
}

/**
 * Lets the user pick one image and compresses it on the device (attachments rule 3): longest
 * side at most 2048 px, saved as JPEG. Returns null when the user cancels.
 */
export async function pickImage(): Promise<PickedImage | null> {
  const result = await launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
  const asset = result.canceled ? undefined : result.assets[0];
  if (!asset) return null;
  const context = ImageManipulator.manipulate(asset.uri);
  const size = fitWithin(asset.width, asset.height);
  if (size) context.resize(size);
  const image = await context.renderAsync();
  const saved = await image.saveAsync({
    compress: ATTACHMENT_JPEG_QUALITY,
    format: SaveFormat.JPEG,
  });
  return { uri: saved.uri, width: saved.width, height: saved.height };
}
