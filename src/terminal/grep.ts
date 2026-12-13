// Read the phrase before shell path normalization can strip trailing slashes.
export function grepPhrase(command: string) {
  return /^grep\s+(.+)$/i.exec(command)?.[1].replace(/^(['"])(.*)\1$/, '$2');
}
