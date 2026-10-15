import { Button, Chip, Text, TextField, useTheme } from '@echodump/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useNewCollection } from '../hooks/use-new-collection';

/** Name plus the model; everything else can be changed later. */
export function NewCollectionScreen({ parentId }: { parentId: string | null }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const form = useNewCollection(parentId);

  async function create() {
    const id = await form.submit();
    if (id) router.replace({ pathname: '/collections/[id]', params: { id } });
  }

  return (
    <ScrollView
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <TextField
        testID="collection-name"
        label={t('collections.name')}
        value={form.name}
        onChangeText={form.setName}
        error={form.error ? t(form.error) : undefined}
        autoFocus
        returnKeyType="done"
        onSubmitEditing={() => void create()}
      />
      <View style={styles.section}>
        <Text variant="caption" font="bodyStrong">
          {t('collections.model')}
        </Text>
        <View style={styles.chips}>
          <Chip
            label={t('collections.modelNotes')}
            selected={form.model === 'notes'}
            onPress={() => {
              form.setModel('notes');
            }}
          />
          <Chip
            label={t('collections.modelChecklist')}
            selected={form.model === 'checklist'}
            onPress={() => {
              form.setModel('checklist');
            }}
          />
        </View>
      </View>
      <Button
        testID="collection-create"
        label={t('collections.create')}
        onPress={() => void create()}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 24, gap: 20, maxWidth: 480, width: '100%', alignSelf: 'center' },
  section: { gap: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
