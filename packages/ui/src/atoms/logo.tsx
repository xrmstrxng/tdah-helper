import { View } from 'react-native';
import { LogoSymbol } from './logo-symbol';
import { LogoWordmark } from './logo-wordmark';

// The product name is a brand mark, not copy: it is never translated.
const PRODUCT_NAME = 'rec.to';

export interface LogoProps {
  /** Height of the symbol box. The wordmark is 0.8 of it, 0.24 of it away. */
  size: number;
  /** `symbol`: the straight r and its dot. `lockup`: symbol plus wordmark. */
  variant?: 'symbol' | 'lockup';
}

/** The rec.to logo, drawn with views so it follows the theme. */
export function Logo({ size, variant = 'lockup' }: LogoProps) {
  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={PRODUCT_NAME}
      style={{ flexDirection: 'row', alignItems: 'center', gap: size * 0.24 }}
    >
      <LogoSymbol size={size} />
      {variant === 'lockup' ? <LogoWordmark fontSize={size * 0.8} /> : null}
    </View>
  );
}
