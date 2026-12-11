import { View } from 'react-native';
import { LogoSymbol } from './logo-symbol';
import { getWordmarkBaseline, LogoWordmark } from './logo-wordmark';

// The product name is a brand mark, not copy: it is never translated.
const PRODUCT_NAME = 'rec.to';

/** The symbol's r stands on this line of its 100 unit grid (stem from 15 to 85). */
const SYMBOL_BASELINE = 0.85;

export interface LogoProps {
  /** Height of the symbol box. The wordmark is 0.8 of it, 0.24 of it away. */
  size: number;
  /** `symbol`: the straight r and its dot. `lockup`: symbol plus wordmark. */
  variant?: 'symbol' | 'lockup';
  /** The dot blinks once when the logo appears. */
  blink?: boolean;
}

/** The rec.to logo. In the lockup the wordmark stands on the same line as the symbol's r. */
export function Logo({ size, variant = 'lockup', blink = false }: LogoProps) {
  const fontSize = size * 0.8;
  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={PRODUCT_NAME}
      style={{ flexDirection: 'row', alignItems: 'flex-start', gap: size * 0.24 }}
    >
      <LogoSymbol size={size} blink={blink} />
      {variant === 'lockup' ? (
        <View style={{ marginTop: size * SYMBOL_BASELINE - getWordmarkBaseline(fontSize) }}>
          <LogoWordmark fontSize={fontSize} />
        </View>
      ) : null}
    </View>
  );
}
