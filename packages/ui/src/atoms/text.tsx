import { Text as NativeText, type TextProps as NativeTextProps } from 'react-native';
import { useTheme } from '../theme/theme-provider';
import type { FontTokens } from '../theme/tokens';
import { typeScale, type TypeVariant } from '../theme/typography';

/** `accent` is the navy that stays readable as text; `late` the wine for what is overdue. */
type TextTone = 'text' | 'muted' | 'accent' | 'late';

export interface TextProps extends NativeTextProps {
  variant?: TypeVariant;
  tone?: TextTone;
  font?: keyof FontTokens;
}

const defaultFontByVariant: Record<TypeVariant, keyof FontTokens> = {
  display: 'display',
  displayWide: 'display',
  title: 'title',
  body: 'body',
  composer: 'body',
  caption: 'body',
  label: 'bodyStrong',
};

/** The text size preference scales size and line height together, so lines never overlap. */
function scaleType(
  type: { fontSize: number; lineHeight: number; letterSpacing: number },
  scale: number,
) {
  if (scale === 1) return type;
  return { ...type, fontSize: type.fontSize * scale, lineHeight: type.lineHeight * scale };
}

export function Text({ variant = 'body', tone = 'text', font, style, ...props }: TextProps) {
  const { colors, fonts, textScale } = useTheme();
  const fontFamily = fonts[font ?? defaultFontByVariant[variant]];
  const color = tone === 'accent' ? colors.att : colors[tone];
  return (
    <NativeText
      style={[
        scaleType(typeScale[variant], textScale),
        variant === 'label' && { textTransform: 'uppercase' },
        { color, fontFamily },
        style,
      ]}
      maxFontSizeMultiplier={2}
      {...props}
    />
  );
}
