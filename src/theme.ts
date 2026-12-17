export const colors = {
  night: '#08151F',
  nightSoft: '#0E2230',
  petrolDark: '#12313C',
  petrol: '#1B4650',
  petrolLight: '#2F6468',
  cream: '#E4D6B4',
  creamDim: '#B9AE93',
  red: '#B23A2E',
  redDark: '#6E1F22',
  lure: '#F4B942',
} as const;

export const fonts = {
  title: 'Limelight_400Regular',
  body: 'JosefinSans_400Regular',
  bodyItalic: 'JosefinSans_400Regular_Italic',
  bodyBold: 'JosefinSans_600SemiBold',
} as const;

/** Zeichenfläche aller Szenen. Hotspots benutzen dieselben Koordinaten. */
export const STAGE = { width: 900, height: 1600 } as const;
