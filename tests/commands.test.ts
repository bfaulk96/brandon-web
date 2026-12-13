import { expect, test } from 'bun:test';
import { commands, completions, commandName, completeCommand } from '../src/terminal/commands';
import { suggest } from '../src/terminal/suggest';

test('Tab extends exact command prefixes regardless of casing', () => {
  expect(completeCommand('cat')).toBe('cat featured.md');
  expect(completeCommand('LS')).toBe('ls -a');
  expect(completeCommand('Cd')).toBe('cd projects');
  expect(completeCommand('PrO')).toBe('projects');
  expect(completeCommand('PROJECTS')).toBeUndefined();
});

test('empty grep searches still dispatch to the usage hint', () => {
  expect(commandName('grep ""')).toBe('grep');
  expect(commandName("GREP '  '")).toBe('grep');
  expect(commandName('grep /')).toBe('grep');
  expect(commandName('grepping')).toBe('grepping');
  expect(commandName('cd ~/projects/')).toBe('projects');
});

test('the added terminal and file commands use the same completions and aliases', () => {
  expect(completeCommand('cat t')).toBe('cat terminal.md');
  expect(completeCommand('caff')).toBe('caffeinate');
  expect(commandName('cat terminal.md')).toBe('terminal');
  expect(commandName('files')).toBe('open .');
});

test('the palette, typo suggestions and completions expose the terminal project once', () => {
  const names = commands.map(({ name }) => name);
  expect(names).toContain('cat terminal.md');
  expect(suggest('cat termianl.md', names)).toBe('cat terminal.md');
  expect(completions.filter((name) => name === 'cat terminal.md')).toHaveLength(1);
  expect(commandName('cd terminal')).toBe(commandName('cat terminal.md'));
});
