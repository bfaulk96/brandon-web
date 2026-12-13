import { expect, test } from 'bun:test';
import { grepPhrase } from '../src/terminal/grep';

test('grep preserves slashes, capitalization and spaces in the search phrase', () => {
  expect(grepPhrase('grep /')).toBe('/');
  expect(grepPhrase('grep "/"')).toBe('/');
  expect(grepPhrase("GREP   'Jake & Brad/'")).toBe('Jake & Brad/');
  expect(grepPhrase('grep https://example.org/')).toBe('https://example.org/');
  expect(grepPhrase('grep')).toBeUndefined();
  expect(grepPhrase('cd projects/')).toBeUndefined();
});

test('grep requires a nonblank phrase after removing quotes', () => {
  expect(grepPhrase('grep ""')).toBeUndefined();
  expect(grepPhrase("grep '   '")).toBeUndefined();
  expect(grepPhrase('grep    ')).toBeUndefined();
  expect(grepPhrase('grep "  Jake  & Brad/  "')).toBe('Jake  & Brad/');
});
