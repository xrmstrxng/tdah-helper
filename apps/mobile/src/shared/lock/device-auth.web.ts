// The browser has no biometrics: locked collections stay locked on the web (lock rule 5).
export function canUseDeviceLock(): Promise<boolean> {
  return Promise.resolve(false);
}

export function confirmOwner(_promptMessage: string): Promise<boolean> {
  return Promise.resolve(false);
}
