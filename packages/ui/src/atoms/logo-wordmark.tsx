import { Platform } from 'react-native';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../theme/theme-provider';

// The wordmark is drawn on a 1000 unit em, from Geist Bold's own metrics (read from the font
// file: x-height 536; advances and ink bounds below), so each letter sits exactly where the
// font would put it. The "r" is the logo's straight r, scaled to the x-height without
// stretching (the logo's 20/70 stem and 46/20 arm), with the font r's side bearings.
const FONT_FAMILY = 'Geist_700Bold';
const X_HEIGHT = 536;
const TRACKING = -50; // -0.05em, as in the brand guide.
const UNIT = X_HEIGHT / 70; // logo grid unit at this size

const R = {
  left: 66,
  stemWidth: 20 * UNIT,
  armWidth: 46 * UNIT,
  armHeight: 20 * UNIT,
  rightBearing: 37,
};
const R_ADVANCE = R.left + R.armWidth + R.rightBearing;
/** The stem and arm as one shape, drawn clockwise from the top left corner. */
const R_PATH = [
  `M ${String(R.left)} ${String(-X_HEIGHT)}`,
  `h ${String(R.armWidth)}`,
  `v ${String(R.armHeight)}`,
  `h ${String(R.stemWidth - R.armWidth)}`,
  `v ${String(X_HEIGHT - R.armHeight)}`,
  `h ${String(-R.stemWidth)}`,
  'Z',
].join(' ');
const E_X = R_ADVANCE + TRACKING;
const C_X = E_X + 605 + TRACKING;
const C_INK_END = C_X + 571;

/** The dot: the logo's proportion (diameter 26 of a 70 tall r), centered on the x-height. */
const DOT = { diameter: 26 * UNIT };
/**
 * "rec · to": about the same breathing room on both sides of the dot. The t's crossbar sticks out
 * left of its stem and is what the eye measures, so it sits a little closer than the c (the
 * offset below is less than the crossbar's real reach of about 90 units).
 */
const DOT_SPACE = 150;
const T_STEM_FROM_INK = 30;
const DOT_CX = C_INK_END + DOT_SPACE + DOT.diameter / 2;
const DOT_RIGHT = DOT_CX + DOT.diameter / 2;
const T_X = DOT_RIGHT + DOT_SPACE - T_STEM_FROM_INK - 41;
const O_X = T_X + 445 + TRACKING;
const INK_RIGHT = O_X + 581;

/** Room around the ink, so no platform's rendering clips the round letters or the t. */
const PAD = 60;
const ASCENT = 662 + PAD; // top of the t
const DESCENT = 12 + PAD; // round letters overshoot the baseline
const VIEW_BOX = `0 ${String(-ASCENT)} ${String(INK_RIGHT + PAD)} ${String(ASCENT + DESCENT)}`;

/** Distance from the wordmark's top edge to its baseline, for aligning it with the symbol. */
export function getWordmarkBaseline(fontSize: number): number {
  return (ASCENT * fontSize) / 1000;
}

// Decorative: the wordmark is read by the text next to it. The web's <svg> takes aria-hidden;
// a native prop it does not know would land on the DOM.
const hiddenFromReaders =
  Platform.OS === 'web'
    ? { 'aria-hidden': true }
    : {
        importantForAccessibility: 'no-hide-descendants' as const,
        accessibilityElementsHidden: true,
      };

/** "rec.to" with the straight r and a centered accent dot, all bold. */
export function LogoWordmark({ fontSize }: { fontSize: number }) {
  const { colors } = useTheme();
  const scale = fontSize / 1000;
  const letter = (text: string, x: number) => (
    <G transform={`translate(${String(x)} 0)`}>
      <SvgText fontFamily={FONT_FAMILY} fontSize={1000} fill={colors.text}>
        {text}
      </SvgText>
    </G>
  );
  return (
    <Svg
      width={(INK_RIGHT + PAD) * scale}
      height={(ASCENT + DESCENT) * scale}
      viewBox={VIEW_BOX}
      {...hiddenFromReaders}
    >
      <Path d={R_PATH} fill={colors.text} />
      {letter('e', E_X)}
      {letter('c', C_X)}
      <Circle cx={DOT_CX} cy={-X_HEIGHT / 2} r={DOT.diameter / 2} fill={colors.record} />
      {letter('t', T_X)}
      {letter('o', O_X)}
    </Svg>
  );
}
