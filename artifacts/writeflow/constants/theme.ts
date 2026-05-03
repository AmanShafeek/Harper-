export const spacing = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 28,
  full: 9999,
} as const;

export const fontSize = {
  xs: 11,
  sm: 13,
  base: 15,
  md: 17,
  lg: 20,
  xl: 24,
  '2xl': 30,
  '3xl': 38,
} as const;

export const docTypeColors: Record<string, string> = {
  email: '#4A9EFF',
  note: '#34D399',
  essay: '#7C6AF7',
  professional: '#FBBF24',
  social: '#F472B6',
  creative: '#F87171',
};

export const docTypeIcons: Record<string, string> = {
  email: 'mail',
  note: 'book-open',
  essay: 'file-text',
  professional: 'briefcase',
  social: 'hash',
  creative: 'edit-3',
};

export const WRITING_TIPS = [
  'Avoid starting sentences with "There is" or "There are" — it weakens your prose.',
  'Use active voice to make your writing more direct and powerful.',
  'Vary your sentence length to create natural rhythm in your text.',
  'Replace weak intensifiers like "very" and "really" with stronger words.',
  'Read your writing aloud — your ear catches what your eye misses.',
  'The best writing is rewriting. First drafts are supposed to be imperfect.',
  'Concrete nouns and strong verbs make for clearer writing than adjectives.',
  'Short sentences are powerful. Use them for emphasis.',
  'Eliminate filler phrases like "in order to" — just say "to".',
  'Every paragraph should have one clear main idea.',
];
