import { authenticateAsync, getEnrolledLevelAsync, SecurityLevel } from 'expo-local-authentication';

/** Whether this device can protect anything: Face ID, a fingerprint or at least a passcode. */
export async function canUseDeviceLock(): Promise<boolean> {
  return (await getEnrolledLevelAsync()) !== SecurityLevel.NONE;
}

/** Asks for Face ID or a fingerprint, falling back to the device passcode (lock rule 3). */
export async function confirmOwner(promptMessage: string): Promise<boolean> {
  const result = await authenticateAsync({ promptMessage, disableDeviceFallback: false });
  return result.success;
}
