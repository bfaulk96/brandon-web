import { coffeeCorner } from '../data/profile';

// Read the phrase before shell path normalization can strip trailing slashes.
export function grepPhrase(command: string) {
  const phrase = /^grep\s+(.+)$/i
    .exec(command)?.[1]
    .replace(/^(['"])(.*)\1$/, '$2')
    .trim();
  return phrase || undefined;
}

export function transcriptSearch(query: string) {
  const url = new URL('library', coffeeCorner.href);
  url.searchParams.set('search', query);
  return url.href;
}
