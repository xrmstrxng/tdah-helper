import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import {
  launchCameraAsync,
  launchImageLibraryAsync,
  requestCameraPermissionsAsync,
  type ImagePickerResult,
} from 'expo-image-picker';
import { ATTACHMENT_JPEG_QUALITY, fitWithin } from './fit-within';

export interface PickedImage {
  /** A temporary compressed JPEG; keep it with `keepFile` before it is cleaned up. */
  uri: string;
  width: number;
  height: number;
}

/** Where the image comes from (attachments rule 1). */
export type ImageSource = 'library' | 'camera';

/** The user has not allowed the camera; the UI explains instead of failing. */
export class CameraPermissionDenied extends Error {
  constructor() {
    super('Camera permission denied');
    this.name = 'CameraPermissionDenied';
  }
}

async function launch(source: ImageSource): Promise<ImagePickerResult> {
  if (source === 'library') return launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
  const permission = await requestCameraPermissionsAsync();
  if (!permission.granted) throw new CameraPermissionDenied();
  return launchCameraAsync({ mediaTypes: ['images'], quality: 1 });
}

/**
 * Lets the user pick one image from the library or take one with the camera, then
 * compresses it on the device (attachments rule 3): longest side at most 2048 px, saved as
 * JPEG. Returns null when the user cancels.
 */
export async function pickImage(source: ImageSource): Promise<PickedImage | null> {
  const result = await launch(source);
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
