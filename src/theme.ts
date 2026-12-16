/**
 * Placeholder styling. A brand's own Figma screens replace these tokens and the
 * component styles; the data flow and behaviour underneath do not change.
 */
export const color = {
  ground: '#F7F5F1',
  surface: '#EFEBE5',
  tile: '#E9E5DF',
  ink: '#1C1B19',
  muted: '#6B6660', // 5.0:1 on ground
  line: '#E2DDD5',
  border: '#CFC8BE',
  accent: '#5A3E2B',
  inverse: '#F7F5F1',
  danger: '#9A3B2E',
};

export const font = {
  display: 'CormorantGaramond_500Medium',
  displayItalic: 'CormorantGaramond_400Regular_Italic',
  body: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 };

export const type = {
  eyebrow: { fontFamily: font.medium, fontSize: 11, letterSpacing: 2.2, textTransform: 'uppercase' as const, color: color.muted },
  title: { fontFamily: font.display, fontSize: 32, lineHeight: 36, color: color.ink },
  heading: { fontFamily: font.display, fontSize: 24, lineHeight: 28, color: color.ink },
  body: { fontFamily: font.body, fontSize: 14, lineHeight: 21, color: color.ink },
  small: { fontFamily: font.body, fontSize: 12, lineHeight: 17, color: color.muted },
  button: { fontFamily: font.medium, fontSize: 12, letterSpacing: 2, textTransform: 'uppercase' as const },
};
