import { Button, CollapsibleSection, Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useMarkdownExport } from '../hooks/use-markdown-export';

/** "Your data": everything as Markdown files, readable in Obsidian or any editor. */
export function ExportSection() {
  const { t } = useTranslation();
  const exporter = useMarkdownExport();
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
          <Text tone="late" variant="caption" accessibilityRole="alert">
            {t(exporter.error)}
          </Text>
        ) : null}
      </View>
    </CollapsibleSection>
  );
}

const styles = StyleSheet.create({
  body: { gap: 12 },
  button: { alignSelf: 'flex-start' },
});
