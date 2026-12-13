export const views = ['home', 'experience', 'projects', 'coffee-corner', 'contact', 'files', 'terminal'] as const;
export type ViewMode = (typeof views)[number];
export type Secret = 'cat' | 'coffee' | 'ghost' | 'caffeinate';
export type Panel = 'help' | 'secrets' | 'coffee' | 'ghost';
