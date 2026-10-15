/** Corner radii shared by every theme. Soft corners read as friendly, not clinical. */
export const radius = {
  /** Inputs, regular buttons, inline messages. */
  control: 14,
  /** Large buttons and cards. */
  card: 22,
  /** Chips: fully rounded ends. */
  pill: 999,
} as const;
