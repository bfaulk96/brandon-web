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
  { name: 'grep coffee', detail: 'Search Ghostrunners for “coffee” ↗', completion: 'grep ' },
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
  { name: 'help', detail: 'Show all commands' },
];
const aliases: Record<string, string> = {
  cd: 'home',
  'cd projects': 'projects',
  'cd experience': 'experience',
  'cd contact': 'contact',
  'cd coffee-corner': 'cat featured.md',
  'resume.pdf': 'resume',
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
  ...Object.keys(aliases),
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

// From the palette, repeating the command that opened it would just reopen it.
export function previousCommand(history: string[], inPalette: boolean) {
  let index = history.length - 1;
  while (inPalette && index >= 0 && commandName(history[index]) === 'help') index--;
  return history[index];
}
