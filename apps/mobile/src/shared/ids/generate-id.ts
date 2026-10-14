import { getRandomBytes } from 'expo-crypto';
import { v7 as uuidv7 } from 'uuid';

/**
 * A UUID v7 created on the device (notes and collections rule 7). Time ordered, so new rows
 * sort last. expo-crypto supplies the randomness on native, Expo Go and web alike.
 */
export function generateId(): string {
  return uuidv7({ random: getRandomBytes(16) });
}
