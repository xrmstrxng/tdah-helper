import { usePowerSync } from '@powersync/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getErrorTranslationKey, type ErrorTranslationKey } from '../../../shared/api/api-error';
import { authSession } from '../../../shared/auth/auth-session-instance';
import { useHasLockedContent } from '../../../shared/lock/locked-content';
import { unlockSession } from '../../../shared/lock/unlock-session';
import { buildExportArchive, type ExportSummary } from '../build-export-archive';
import { loadExportData } from '../load-export-data';
import { shareArchive } from '../share-archive';

/** "Export as Markdown" (export and import rules 1 to 5): build the zip and share it. */
export function useMarkdownExport() {
  const db = usePowerSync();
  const { t } = useTranslation();
  const hasLocked = useHasLockedContent();
  const [isExporting, setIsExporting] = useState(false);
  const [summary, setSummary] = useState<ExportSummary | undefined>();
  const [error, setError] = useState<ErrorTranslationKey | undefined>();

  return {
    isExporting,
    summary,
    error,
    run: async () => {
      // Lock rule 6: locked notes leave the device only after the owner confirms.
      if (hasLocked && !(await unlockSession(t('lock.prompt')))) return;
      setIsExporting(true);
      setError(undefined);
      setSummary(undefined);
      try {
        const now = new Date();
        const data = await loadExportData(db, t);
        const archive = await buildExportArchive(authSession, data, now);
        await shareArchive(archive.zip, `recto-export-${now.toISOString().slice(0, 10)}.zip`);
        setSummary(archive.summary);
      } catch (caught) {
        setError(getErrorTranslationKey(caught));
      } finally {
        setIsExporting(false);
      }
    },
  };
}
