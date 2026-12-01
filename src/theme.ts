/** HeyNanny brand tokens (same as heynanny.in, src/app/globals.css). */
export const colors = {
  plum: '#212842', // Midnight Indigo: primary
  plumSoft: '#363e5e',
  navy: '#324667', // logo navy
  milk: '#F0E7D5', // Vanilla Cream: app background
  paper: '#FAF6EE', // raised cards
  blush: '#F6D9D6',
  rose: '#C98588',
  roseDeep: '#93525A',
  beige: '#E8DCC5',
  ink: '#212842',
  muted: '#5C6078',
  line: '#E2D6C0',
  success: '#3F8A57',
  successSoft: '#DCEFD9',
  warn: '#9A6417',
  warnSoft: '#F7E6C4',
  danger: '#A23B3B',
  dangerSoft: '#F5D9D6',
  white: '#FFFFFF',
  footstep: '#F3A2A5', // rose labels on the dark card
  present: '#2F7BE5', // attendance: present
  infoSoft: '#DDE3F3',
  info: '#3A55A8',
} as const;

export const fonts = {
  serif: 'DMSerifDisplay_400Regular',
  regular: 'DMSans_400Regular',
  medium: 'DMSans_500Medium',
  semibold: 'DMSans_600SemiBold',
  bold: 'DMSans_700Bold',
  extrabold: 'DMSans_800ExtraBold',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 10, md: 16, lg: 22, pill: 999 } as const;
