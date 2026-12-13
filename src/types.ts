export const views = ['home', 'experience', 'projects', 'coffee-corner', 'contact', 'files', 'terminal'] as const;
export type ViewMode = (typeof views)[number];
export const secrets = [
  { command: 'cat', hint: 'Someone is sleeping on the job.', name: 'Cat nap' },
  { command: 'coffee', hint: 'Order a drink at the prompt.', name: 'Coffee shop' },
  { command: 'caffeinate', hint: 'Which macOS command keeps a sleepy machine awake?', name: 'Zoomies' },
  { command: 'ghost', hint: 'What’s running in Ghostrunners?', name: 'Ghost Run' },
] as const;

export type Secret = (typeof secrets)[number]['command'];
export type Panel = 'palette' | 'secrets' | 'coffee' | 'ghost';
