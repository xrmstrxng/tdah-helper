import { Button, Text, TextField, radius, useTheme } from '@echodump/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { usePeople } from '../hooks/use-people';

/** Everyone, filtered by `tagId` when set, with a name-only form to add someone (rule 3). */
export function PeopleList({ tagId }: { tagId: string | null }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const people = usePeople(tagId);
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
          style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <Text font="bodyStrong" numberOfLines={1}>
            {person.name}
          </Text>
        </Pressable>
      ))}
      {people.people.length === 0 && !people.isLoading ? (
        <Text tone="muted" style={styles.empty}>
          {tagId ? t('people.noMatches') : t('people.empty')}
        </Text>
      ) : null}
      <TextField
        testID="person-name"
        label={t('people.new')}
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
  );
}

const styles = StyleSheet.create({
  list: { gap: 10 },
  row: {
    minHeight: 52,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: radius.control,
    borderWidth: 1,
  },
  empty: { paddingVertical: 16, textAlign: 'center' },
});
