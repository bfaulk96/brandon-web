import { secrets } from '../types';

export const commands = [
  ['projects', 'Browse projects and GitHub repos'],
  ['experience', 'See work history and skills'],
  ['resume', 'Open résumé PDF ↗'],
  ['contact', 'Email and social profiles'],
  ['cat featured.md', 'Explore Brandon’s Coffee Corner'],
  ['grep coffee', 'Search Ghostrunners for “coffee” ↗'],
  ['open .', 'Browse portfolio files'],
  ['git log', 'Show career history'],
  ['neofetch', 'Show profile and stack'],
  ['copy email', 'Copy email address'],
  ['bio', 'Read a short introduction'],
  ['whoami', 'Show name and role'],
  ['social_media', 'List social profiles'],
  ['home', 'Return to the welcome screen'],
  ['ls', 'List shortcuts'],
  ['pwd', 'Print the current directory'],
  ['history', 'Show commands from this tab'],
  ['ls -a', 'Reveal hidden commands'],
  ['secrets', 'Show hidden command clues'],
  ['clear', 'Clear the terminal'],
  ['!!', 'Repeat the last command'],
  ['help', 'Show quick help'],
];
const aliases: Record<string, string> = {
  cd: 'home',
  'cd projects': 'projects',
  'cd experience': 'experience',
  'cd terminal': 'terminal',
  'cat terminal.md': 'terminal',
  'cd contact': 'contact',
  'cd coffee-corner': 'cat featured.md',
  'resume.pdf': 'resume',
  files: 'open .',
  about: 'bio',
  jobs: 'experience',
  repos: 'projects',
  social: 'social_media',
  'cd ..': 'home',
  'cd ~': 'home',
  featured: 'cat featured.md',
  ghostrunners: 'cat featured.md',
};
export const completions = [
  ...commands.map(([name]) => (name === 'grep coffee' ? 'grep ' : name)),
  ...Object.keys(aliases),
  ...secrets.map(({ command }) => command),
  'sudo hire brandon',
];

export function completeCommand(input: string) {
  const prefix = input.toLowerCase();
  return completions.find((item) => item.length > prefix.length && item.startsWith(prefix));
}

export function commandName(command: string) {
  if (/^grep\s/i.test(command)) return 'grep';
  const lower = command
    .toLowerCase()
    .replace(/^cd\s+(?:~\/|\.\/)?/, 'cd ')
    .replace(/\/$/, '')
    .trim();
  return Object.hasOwn(aliases, lower) ? aliases[lower] : lower;
}
