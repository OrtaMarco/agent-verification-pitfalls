const words = (s) => s.toLowerCase().split(/\s+/).filter(Boolean);

// Naive: pairwise by position. One insertion at the start shifts everything after it,
// so two texts that are 95% identical score ~0%.
export function naiveSimilarity(a, b) {
  const x = words(a);
  const y = words(b);
  const n = Math.max(x.length, y.length);
  if (n === 0) return 1;
  let same = 0;
  for (let i = 0; i < Math.min(x.length, y.length); i += 1) if (x[i] === y[i]) same += 1;
  return same / n;
}

// Robust: longest common subsequence of words (alignment-aware), as a ratio of the
// longer text. Dynamic programming, O(n*m) -- fine for the sizes where this matters.
export function similarity(a, b) {
  const x = words(a);
  const y = words(b);
  const n = Math.max(x.length, y.length);
  if (n === 0) return 1;
  let prev = new Array(y.length + 1).fill(0);
  for (let i = 1; i <= x.length; i += 1) {
    const cur = new Array(y.length + 1).fill(0);
    for (let j = 1; j <= y.length; j += 1) {
      cur[j] = x[i - 1] === y[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    }
    prev = cur;
  }
  return prev[y.length] / n;
}
