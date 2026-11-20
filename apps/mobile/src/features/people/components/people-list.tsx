import type { ProfileModel } from '@recto/contracts';
import { Button, Text, TextField, useTheme } from '@recto/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { usePeople } from '../hooks/use-people';

interface PeopleListProps {
  tagId: string | null;
  model?: ProfileModel;
}

/**
 * The profiles of one model, filtered by `tagId` when set, with a name-only form to add one
 * (rule 3). Each row shows an initial, the name and how many notes are on its page.
 */
export function PeopleList({ tagId, model = 'person' }: PeopleListProps) {
  const { t } = useTranslation();
  const { colors, fonts } = useTheme();
  const router = useRouter();
  const people = usePeople(tagId, model);
  const [name, setName] = useState('');
  const [isNameMissing, setIsNameMissing] = useState(false);
  const open = (id: string) => {
    router.push({ pathname: '/people/[id]', params: { id } });
  };

  async function add() {
    if (name.trim() === '') {
      setIsNameMissing(true);
      return;
    }
    const id = await people.create(name);
    setName('');
    open(id);
  }

  return (
    <View style={styles.list}>
      {people.people.map((person) => (
        <Pressable
          key={person.id}
          accessibilityRole="link"
          onPress={() => {
            open(person.id);
          }}
          style={[styles.row, { borderBottomColor: colors.border }]}
        >
          <View style={[styles.avatar, { backgroundColor: colors.surface }]}>
            <Text style={{ fontFamily: fonts.display, fontSize: 22, lineHeight: 26 }}>
              {(person.name ?? '?').trim().charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text font="bodyStrong" numberOfLines={1} style={styles.name}>
            {person.name}
          </Text>
          <Text variant="label" tone="muted" font="mono">
            {t('spaces.notes', { count: person.note_count })}
          </Text>
        </Pressable>
      ))}
      {people.people.length === 0 && !people.isLoading ? (
        <Text tone="muted" style={styles.empty}>
          {tagId ? t('people.noMatches') : t(`spaces.empty.${model}`)}
        </Text>
      ) : null}
      <View style={styles.form}>
        <TextField
          testID="person-name"
          label={t(`spaces.newItem.${model}`)}
          value={name}
          onChangeText={(value) => {
            setName(value);
            setIsNameMissing(false);
          }}
          error={isNameMissing ? t('people.nameRequired') : undefined}
          returnKeyType="done"
          onSubmitEditing={() => void add()}
        />
        <Button testID="person-create" label={t('people.create')} onPress={() => void add()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 0 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { flex: 1 },
  empty: { paddingVertical: 16 },
  form: { gap: 10, marginTop: 20 },
});
