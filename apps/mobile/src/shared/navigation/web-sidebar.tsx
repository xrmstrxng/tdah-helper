import { Button, Logo, useTheme } from '@recto/ui';
import { usePathname, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { TabButton } from './tab-button';

const links = [
  { href: '/', labelKey: 'tabs.home', testID: 'tab-home' },
  { href: '/today', labelKey: 'tabs.echoes', testID: 'tab-echoes' },
  { href: '/browse', labelKey: 'tabs.spaces', testID: 'tab-spaces' },
  { href: '/profile', labelKey: 'tabs.profile', testID: 'tab-profile' },
] as const;

/**
 * The wide web sidebar: the logo, "New note" and the four tabs as links, lit by the current
 * path. It frames every screen, not only the tabs, so a note or a space opens in the middle
 * column with the sidebar still there (maintainer, 2026-12-01).
 */
export function WebSidebar() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  return (
    <View style={[styles.sidebar, { borderRightColor: colors.border }]}>
      <View style={styles.logo}>
        <Logo size={26} />
      </View>
      <Button
        testID="sidebar-new-note"
        label={t('createNote.title')}
        onPress={() => {
          router.push('/notes/new');
        }}
      />
      {links.map((link) => (
        <TabButton
          key={link.testID}
          label={t(link.labelKey)}
          testID={link.testID}
          placement="side"
          isFocused={pathname === link.href}
          onPress={() => {
            router.navigate(link.href);
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 244,
    gap: 20,
    padding: 20,
    borderRightWidth: StyleSheet.hairlineWidth,
  },
  logo: { paddingVertical: 8 },
});
