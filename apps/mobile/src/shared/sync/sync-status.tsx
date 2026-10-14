import { Text, radius, useTheme } from '@echodump/ui';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { dismissSyncNotice } from './sync-notices';
import { useSyncState } from './use-sync-state';

/**
 * A small line that appears only when something is not in sync (offline behavior rules 5
 * and 7): offline, changes waiting, or a change that was undone. Never a modal.
 */
export function SyncStatus() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { isOffline, pendingChanges, notice } = useSyncState();
  if (!isOffline && pendingChanges === 0 && !notice) return null;

  return (
    <View style={styles.container} accessibilityLiveRegion="polite">
      {isOffline || pendingChanges > 0 ? (
        <Text variant="caption" tone="muted">
          {[
            isOffline ? t('sync.offline') : undefined,
            pendingChanges > 0 ? t('sync.pending', { count: pendingChanges }) : undefined,
          ]
            .filter(Boolean)
            .join(' · ')}
        </Text>
      ) : null}
      {notice ? (
        <Pressable
          accessibilityRole="button"
          accessibilityHint={t('sync.dismissHint')}
          onPress={dismissSyncNotice}
          style={[styles.notice, { backgroundColor: colors.lateBg }]}
        >
          <Text variant="caption" font="bodyStrong" style={{ color: colors.late }}>
            {t(notice)}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 24, paddingVertical: 6, gap: 6 },
  notice: { padding: 10, borderRadius: radius.control },
});
