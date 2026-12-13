export const views = ['home', 'experience', 'projects', 'coffee-corner', 'contact'] as const;
export type ViewMode = (typeof views)[number];
export type Secret = 'cat' | 'coffee' | 'ghost';
export type Panel = 'help' | 'secrets' | 'coffee' | 'ghost';
