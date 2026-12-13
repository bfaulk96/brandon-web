import { expect, test } from 'bun:test';
import { commandName, completeCommand, previousCommand } from '../src/terminal/commands';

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

test('only palette replay skips help commands without changing history', () => {
  const history = ['pwd', 'help', 'HELP'];
  expect(previousCommand(history, true)).toBe('pwd');
  expect(previousCommand(history, false)).toBe('HELP');
  expect(previousCommand(['help'], true)).toBeUndefined();
  expect(history).toEqual(['pwd', 'help', 'HELP']);
});
