// Edit distance with adjacent transpositions (e.g. "proejcts").
function distance(a: string, b: string) {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => i + j));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + Number(a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
    }
  }
  return rows[a.length][b.length];
}

export function suggest(input: string, choices: string[]) {
  if (input.length < 3) return;
  let best = input.length > 5 ? 2 : 1;
  let result;
  for (const candidate of choices) {
    if (Math.abs(candidate.length - input.length) > best) continue;
    const edits = distance(input, candidate);
    if (edits <= best) {
      result = candidate;
      best = edits - 1;
    }
  }
  return result;
}
