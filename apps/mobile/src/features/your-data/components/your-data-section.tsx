import { Button, CollapsibleSection, Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useMarkdownExport } from '../hooks/use-markdown-export';
import { useMarkdownImport } from '../hooks/use-markdown-import';

/** "Your data": everything out as Markdown files, or Markdown files in (rec.to or Obsidian). */
export function YourDataSection() {
  const { t } = useTranslation();
  const exporter = useMarkdownExport();
  const importer = useMarkdownImport();
  return (
    <CollapsibleSection title={t('dataExport.title')} testID="profile-data">
      <View style={styles.body}>
        <Text tone="muted" variant="caption">
          {t('dataExport.hint')}
        </Text>
        <Button
          testID="export-markdown"
          label={exporter.isExporting ? t('dataExport.exporting') : t('dataExport.export')}
          variant="secondary"
          disabled={exporter.isExporting}
          style={styles.button}
          onPress={() => void exporter.run()}
        />
        {exporter.summary ? (
          <Text tone="muted" variant="caption" accessibilityRole="alert">
            {t('dataExport.done', {
              notes: exporter.summary.notes,
              images: exporter.summary.images,
            })}
            {exporter.summary.missingImages > 0
              ? ` ${t('dataExport.missingImages', { count: exporter.summary.missingImages })}`
              : ''}
          </Text>
        ) : null}
        {exporter.error ? (
          <Text tone="accent" variant="caption" accessibilityRole="alert">
            {t(exporter.error)}
          </Text>
        ) : null}
        <Text tone="muted" variant="caption" style={styles.importHint}>
          {t('dataExport.importHint')}
        </Text>
        <Button
          testID="import-markdown"
          label={importer.isImporting ? t('dataExport.importing') : t('dataExport.import')}
          variant="secondary"
          disabled={importer.isImporting}
          style={styles.button}
          onPress={() => void importer.run()}
        />
        {importer.summary ? (
          <Text tone="muted" variant="caption" accessibilityRole="alert">
            {t('dataExport.imported', {
              notes: importer.summary.notes,
              collections: importer.summary.collections,
              images: importer.summary.images,
            })}
          </Text>
        ) : null}
        {importer.failed ? (
          <Text tone="accent" variant="caption" accessibilityRole="alert">
            {t('dataExport.importFailed')}
          </Text>
        ) : null}
      </View>
    </CollapsibleSection>
  );
}

const styles = StyleSheet.create({
  body: { gap: 12 },
  button: { alignSelf: 'flex-start' },
  importHint: { marginTop: 12 },
});
