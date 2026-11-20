import type { MoodValue } from '@recto/contracts';
import Svg, { Circle, Path } from 'react-native-svg';

// Mouths on a 24 unit grid, from the brand handoff.
const mouths: Record<MoodValue, string> = {
  great: 'M7.5 13.5 Q12 19 16.5 13.5',
  good: 'M8.5 14.5 Q12 17 15.5 14.5',
  okay: 'M8.5 15.2 L15.5 15.2',
  low: 'M8.5 16.5 Q12 14 15.5 16.5',
  rough: 'M8 17 Q12 12.5 16 17',
};

interface MoodFaceProps {
  value: MoodValue;
  size: number;
  /** Outline and features when not picked. */
  ink: string;
  /** When picked: the face is filled with `fill` and drawn in `features`. */
  picked?: { fill: string; features: string } | undefined;
}

/** A minimal line face. Decorative: the button around it carries the label. */
export function MoodFace({ value, size, ink, picked }: MoodFaceProps) {
  const line = picked ? picked.features : ink;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle
        cx={12}
        cy={12}
        r={9.5}
        stroke={picked ? picked.fill : ink}
        strokeWidth={1.6}
        fill={picked ? picked.fill : 'none'}
      />
      <Circle cx={9} cy={10} r={1.15} fill={line} />
      <Circle cx={15} cy={10} r={1.15} fill={line} />
      <Path d={mouths[value]} stroke={line} strokeWidth={1.6} strokeLinecap="round" fill="none" />
    </Svg>
  );
}
