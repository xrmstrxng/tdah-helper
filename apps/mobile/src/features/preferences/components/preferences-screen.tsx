import { appearancePreferences, densities, textSizes } from '@recto/contracts';
import { CollapsibleSection, Text, useTheme } from '@recto/ui';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTabBarInset } from '../../../shared/navigation/tab-bar-inset';
import { usePreferences } from '../../../shared/preferences/use-preferences';
import { ChoiceRow } from './choice-row';

const ARCHIVE_DAY_CHOICES = [14, 30, 60, 90] as const;

interface PreferencesScreenProps {
  /** Who is signed in and the way out, shown first. Composed by the route. */
  account?: ReactNode;
  /** Shown after the general settings, such as notifications. Composed by the route. */
  extra?: ReactNode;
}

/** What works now (preferences rule 4); every change saves at once and syncs. */
export function PreferencesScreen({ account, extra }: PreferencesScreenProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const tabBarInset = useTabBarInset();
  const { preferences, save } = usePreferences();
  const onOff = [
    { value: true, label: t('preferences.on') },
    { value: false, label: t('preferences.off') },
  ] as const;

  return (
    <ScrollView
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={[styles.content, { paddingBottom: 40 + tabBarInset }]}
    >
      <Text variant="display" accessibilityRole="header">
        {t('profile.title')}
      </Text>
      {account}
      <View>
        <CollapsibleSection title={t('preferences.looks')} testID="pref-looks">
          <ChoiceRow
            label={t('preferences.appearance')}
            testID="pref-appearance"
            value={preferences.appearance}
            choices={appearancePreferences.map((value) => ({
              value,
              label: t(`preferences.appearanceValue.${value}`),
            }))}
            onChange={(appearance) => void save({ appearance })}
          />
          <ChoiceRow
            label={t('preferences.textSize')}
            value={preferences.text_size}
            choices={textSizes.map((value) => ({
              value,
              label: t(`preferences.textSizeValue.${value}`),
            }))}
            onChange={(text_size) => void save({ text_size })}
          />
          <ChoiceRow
            label={t('preferences.density')}
            value={preferences.density}
            choices={densities.map((value) => ({
              value,
              label: t(`preferences.densityValue.${value}`),
            }))}
            onChange={(density) => void save({ density })}
          />
          <ChoiceRow
            label={t('preferences.highContrast')}
            hint={t('preferences.highContrastHint')}
            testID="pref-high-contrast"
            value={preferences.high_contrast}
            choices={onOff}
            onChange={(high_contrast) => void save({ high_contrast })}
          />
          <ChoiceRow
            label={t('preferences.readableFont')}
            hint={t('preferences.readableFontHint')}
            testID="pref-readable-font"
            value={preferences.readable_font}
            choices={onOff}
            onChange={(readable_font) => void save({ readable_font })}
          />
          <ChoiceRow
            label={t('preferences.reduceMotion')}
            hint={t('preferences.reduceMotionHint')}
            value={preferences.reduce_motion}
            choices={onOff}
            onChange={(reduce_motion) => void save({ reduce_motion })}
          />
          <ChoiceRow
            label={t('preferences.language')}
            value={preferences.locale}
            choices={[
              { value: null, label: t('preferences.languageDevice') },
              { value: 'en', label: t('preferences.languageEn') },
              { value: 'pt-BR', label: t('preferences.languagePt') },
            ]}
            onChange={(locale) => void save({ locale })}
          />
        </CollapsibleSection>
        <CollapsibleSection title={t('preferences.behavior')} testID="pref-behavior">
          <ChoiceRow
            label={t('preferences.homeSummary')}
            hint={t('preferences.homeSummaryHint')}
            testID="pref-home-summary"
            value={preferences.home_summary}
            choices={onOff}
            onChange={(home_summary) => void save({ home_summary })}
          />
          <ChoiceRow
            label={t('preferences.hardDayMode')}
            hint={t('preferences.hardDayModeHint')}
            testID="pref-hard-day"
            value={preferences.hard_day_mode}
            choices={onOff}
            onChange={(hard_day_mode) => void save({ hard_day_mode })}
          />
          <ChoiceRow
            label={t('preferences.autoEscalate')}
            hint={t('preferences.autoEscalateHint')}
            value={preferences.auto_escalate}
            choices={onOff}
            onChange={(auto_escalate) => void save({ auto_escalate })}
          />
          <ChoiceRow
            label={t('preferences.autoArchive')}
            hint={t('preferences.autoArchiveHint')}
            value={preferences.auto_archive_days}
            choices={ARCHIVE_DAY_CHOICES.map((value) => ({
              value,
              label: t('preferences.days', { count: value }),
            }))}
            onChange={(auto_archive_days) => void save({ auto_archive_days })}
          />
        </CollapsibleSection>
        {extra}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
    gap: 28,
    maxWidth: 700,
    width: '100%',
    alignSelf: 'center',
  },
});
