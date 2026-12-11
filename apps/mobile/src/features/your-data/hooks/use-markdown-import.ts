import { parseMarkdownImport } from '@recto/core';
import { usePowerSync } from '@powersync/react';
import { getDocumentAsync } from 'expo-document-picker';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { applyImport, type ImportSummary } from '../apply-import';
import { readArchive } from '../read-archive';
import { unpackArchive } from '../unpack-archive';

/** "Import Markdown": pick a zip (a rec.to export or a zipped Obsidian vault) and add it. */
export function useMarkdownImport() {
  const db = usePowerSync();
  const { t } = useTranslation();
  const [isImporting, setIsImporting] = useState(false);
  const [summary, setSummary] = useState<ImportSummary | undefined>();
  const [failed, setFailed] = useState(false);

  return {
    isImporting,
    summary,
    failed,
    run: async () => {
      setFailed(false);
      setSummary(undefined);
      const picked = await getDocumentAsync({
        type: ['application/zip', 'application/x-zip-compressed'],
        copyToCacheDirectory: true,
      });
      const asset = picked.canceled ? undefined : picked.assets[0];
      if (!asset) return;
      setIsImporting(true);
      try {
        const { files, images } = unpackArchive(await readArchive(asset.uri));
        const archive = { parsed: parseMarkdownImport(files), images };
        setSummary(await applyImport(db, archive, t, new Date()));
      } catch {
        // Not a zip, or nothing readable in it.
        setFailed(true);
      } finally {
        setIsImporting(false);
      }
    },
  };
}
