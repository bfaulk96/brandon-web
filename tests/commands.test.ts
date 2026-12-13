import { expect, test } from 'bun:test';
import { commandName, completeCommand } from '../src/terminal/commands';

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
