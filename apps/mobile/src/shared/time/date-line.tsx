import { Text } from '@recto/ui';
import { Fragment } from 'react';
import type { TextProps } from 'react-native';

interface DateLineProps extends Pick<TextProps, 'testID'> {
  /** Shown before the date, such as "Importante". */
  prefix?: string | undefined;
  parts: readonly string[];
  tone?: 'muted' | 'text' | 'accent';
}

/** A date as "terça • 24 de nov • 09:00", the dots in the accent wine. */
export function DateLine({ prefix, parts, tone = 'muted', testID }: DateLineProps) {
  const pieces = prefix ? [prefix, ...parts] : parts;
  return (
    <Text testID={testID} variant="caption" font="mono" tone={tone}>
      {pieces.map((piece, index) => (
        <Fragment key={`${String(index)}:${piece}`}>
          {index > 0 ? (
            <Text variant="caption" font="mono" tone="accent">
              {' • '}
            </Text>
          ) : null}
          {piece}
        </Fragment>
      ))}
    </Text>
  );
}
