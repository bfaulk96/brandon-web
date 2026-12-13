import { profile, coffeeCorner } from '../data/profile';
import { secrets } from '../types';

type Command = { name: string; detail: string; completion?: string };
export const hireCommand = 'sudo hire ' + profile.username;
export const commands: Command[] = [
  { name: 'projects', detail: 'Browse projects and GitHub repos' },
  { name: 'experience', detail: 'See work history and skills' },
  { name: 'resume', detail: 'Open résumé PDF ↗' },
  { name: 'contact', detail: 'Email and social profiles' },
  { name: 'cat featured.md', detail: 'Explore ' + coffeeCorner.name },
  { name: 'cat terminal.md', detail: 'Explore the terminal portfolio project' },
  { name: 'grep coffee', detail: 'Search Ghostrunners for “coffee” ↗', completion: 'grep ' },
  { name: 'open .', detail: 'Browse portfolio files' },
  { name: 'git log', detail: 'Show career history' },
  { name: 'neofetch', detail: 'Show profile and stack' },
  { name: 'copy email', detail: 'Copy email address' },
  { name: 'bio', detail: 'Read a short introduction' },
  { name: 'whoami', detail: 'Show name and role' },
  { name: 'social_media', detail: 'List social profiles' },
  { name: 'home', detail: 'Return to the welcome screen' },
  { name: 'ls', detail: 'List shortcuts' },
  { name: 'pwd', detail: 'Print the current directory' },
  { name: 'history', detail: 'Show commands from this tab' },
  { name: 'ls -a', detail: 'Reveal hidden commands' },
  { name: 'secrets', detail: 'Show hidden command clues' },
  { name: 'clear', detail: 'Clear the terminal' },
  { name: '!!', detail: 'Repeat the last command' },
  { name: 'help', detail: 'Show quick help' },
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
  ...commands.map(({ name, completion }) => completion ?? name),
  ...Object.keys(aliases).filter((alias) => !commands.some(({ name }) => name === alias)),
  ...secrets.map(({ command }) => command),
  hireCommand,
];

export function completeCommand(input: string) {
  const prefix = input.toLowerCase();
  return completions.find((item) => item.length > prefix.length && item.startsWith(prefix));
}

export function commandName(command: string): string {
  if (/^grep\s/i.test(command)) return 'grep';
  const lower = command
    .toLowerCase()
    .replace(/^cd\s+(?:~\/|\.\/)?/, 'cd ')
    .replace(/\/$/, '')
    .trim();
  return Object.hasOwn(aliases, lower) ? aliases[lower] : lower;
}
