import { expect, test } from 'bun:test';
import { coffeeCorner, profile } from '../src/data/profile';
import { commands, completeCommand, hireCommand } from '../src/terminal/commands';
import { transcriptSearch } from '../src/terminal/grep';

test('static page metadata matches the current profile and featured project', async () => {
  const html = await Bun.file(new URL('../index.html', import.meta.url)).text();
  const description = html.match(/<meta\s+name="description"\s+content="([^"]+)"/)?.[1].replaceAll('’', "'");
  expect(html).toContain('<title>' + profile.name);
  for (const value of [profile.name, profile.title, profile.company, coffeeCorner.name]) {
    expect(description).toContain(value);
  }
});

test('the command menu and completions use the configured project and username', () => {
  expect(commands.find(({ name }) => name === 'cat featured.md')?.detail).toContain(coffeeCorner.name);
  expect(completeCommand('sudo')).toBe('sudo hire ' + profile.username);
  expect(completeCommand('sudo')).toBe(hireCommand);
  expect(completeCommand('grep')).toBe('grep ');
  const search = new URL(transcriptSearch('Jake & Brad/'));
  expect(search.origin).toBe(new URL(coffeeCorner.href).origin);
  expect(search.pathname).toBe('/library');
  expect(search.searchParams.get('search')).toBe('Jake & Brad/');
});
