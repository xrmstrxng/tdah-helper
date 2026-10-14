export interface ErrorDefinition {
  /** HTTP status sent with this error. */
  readonly status: number;
  /** Developer facing explanation, in English. Never shown to users. */
  readonly description: string;
  /** Key under `errors.` in the app locale files. */
  readonly i18nKey: string;
  /** Whether the client may retry the same request later (the sync upload queue uses this). */
  readonly retryable: boolean;
}
