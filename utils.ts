// ─── Search Engine ─────────────────────────────────────────────────────────

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  // Use two rows instead of full matrix to save memory
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  let curr = new Array(n + 1).fill(0);

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      curr[j] =
        a[i - 1] === b[j - 1]
          ? prev[j - 1]
          : 1 + Math.min(prev[j - 1], prev[j], curr[j - 1]);
    }
    [prev, curr] = [curr, prev];
  }

  return prev[n];
}

/**
 * Returns a score in [0, 1] indicating how well `query` matches `text`.
 * Higher = better match. 0 = no meaningful match.
 */
function scoreField(query: string, text: string): number {
  if (!query || !text) return 0;

  const q = query.toLowerCase().trim();
  const t = text.toLowerCase();

  if (!q) return 0;

  let best = 0;

  const update = (s: number) => {
    if (s > best) best = s;
  };

  // ── 1. Exact full match ──────────────────────────────────────
  if (t === q) return 1.0;

  // ── 2. Exact substring ──────────────────────────────────────
  const idx = t.indexOf(q);
  if (idx !== -1) {
    // Bonus for matching at start of string or start of a word
    const atStart = idx === 0;
    const atWordBoundary = idx > 0 && /\s/.test(t[idx - 1]);
    const posBonus = atStart ? 0.12 : atWordBoundary ? 0.06 : 0;
    update(0.82 + posBonus + 0.06 * (q.length / t.length));
  }

  // ── 3. Token-level matching (handles multi-word queries) ─────
  const queryTokens = q.split(/\s+/).filter(Boolean);
  const textTokens = t.split(/\s+/).filter(Boolean);

  if (queryTokens.length > 0 && textTokens.length > 0) {
    let tokenScoreSum = 0;

    for (const qt of queryTokens) {
      let bestForToken = 0;

      for (const tt of textTokens) {
        // Exact token match
        if (tt === qt) {
          bestForToken = Math.max(bestForToken, 1.0);
          continue;
        }
        // Token starts with query token
        if (tt.startsWith(qt)) {
          bestForToken = Math.max(
            bestForToken,
            0.85 + 0.1 * (qt.length / tt.length),
          );
          continue;
        }
        // Query token starts with text token (query is longer)
        if (qt.startsWith(tt)) {
          bestForToken = Math.max(
            bestForToken,
            0.75 * (tt.length / qt.length),
          );
          continue;
        }
        // Token contains query token as substring
        if (tt.includes(qt)) {
          bestForToken = Math.max(
            bestForToken,
            0.7 + 0.1 * (qt.length / tt.length),
          );
          continue;
        }
        // Edit distance on tokens (typo tolerance)
        // Only worth computing if lengths are somewhat similar
        if (Math.abs(tt.length - qt.length) <= 3 && qt.length >= 2) {
          const dist = levenshtein(qt, tt);
          const maxLen = Math.max(qt.length, tt.length);
          // Allow 1 edit per 4 chars, minimum 1
          const tolerance = Math.max(1, Math.floor(qt.length / 4));
          if (dist <= tolerance) {
            bestForToken = Math.max(bestForToken, 0.6 * (1 - dist / maxLen));
          }
        }
      }

      // Fallback: check if query token appears as substring anywhere in full text
      if (bestForToken === 0 && t.includes(qt)) {
        bestForToken = 0.55;
      }

      tokenScoreSum += bestForToken;
    }

    // Average token score, with bonus for all tokens matching
    const avgTokenScore = tokenScoreSum / queryTokens.length;
    const allMatched = queryTokens.every((qt) =>
      textTokens.some(
        (tt) =>
          tt.includes(qt) ||
          (Math.abs(tt.length - qt.length) <= 3 &&
            qt.length >= 2 &&
            levenshtein(qt, tt) <= Math.max(1, Math.floor(qt.length / 4))),
      ),
    );
    update(avgTokenScore * (allMatched ? 1.0 : 0.85));
  }

  // ── 4. Fuzzy subsequence (all query chars appear in order) ───
  // This catches things like "rct" matching "react"
  if (q.length >= 2) {
    let qi = 0;
    let lastMatchIdx = -1;
    let consecutiveBonus = 0;

    for (let ti = 0; ti < t.length && qi < q.length; ti++) {
      if (t[ti] === q[qi]) {
        if (lastMatchIdx === ti - 1) consecutiveBonus++;
        lastMatchIdx = ti;
        qi++;
      }
    }

    if (qi === q.length) {
      // Score based on density: how closely packed the matches are
      const coverage = q.length / t.length;
      const consecutiveRatio = consecutiveBonus / Math.max(q.length - 1, 1);
      const subseqScore = 0.3 + 0.2 * coverage + 0.15 * consecutiveRatio;
      update(subseqScore);
    }
  }

  return best;
}

/**
 * Combine field scores with weights and return a final [0,1] score.
 * `fields` is an array of [text, weight] pairs.
 */
function scoreItem(
  query: string,
  fields: [string | string[] | undefined, number][],
): number {
  let totalWeight = 0;
  let weightedScore = 0;

  for (const [value, weight] of fields) {
    if (!value) continue;

    const texts = Array.isArray(value) ? value : [value];
    // Take best score across multiple values (e.g. array of comments)
    const fieldScore = texts.reduce(
      (max, t) => Math.max(max, scoreField(query, t)),
      0,
    );

    weightedScore += fieldScore * weight;
    totalWeight += weight;
  }

  return totalWeight === 0 ? 0 : weightedScore / totalWeight;
}

// ─── Minimum score threshold (equivalent to Fuse threshold: 0.3) ────────────
// Fuse threshold 0.3 means matches with score <= 0.3 pass (lower = better in Fuse).
// Our scoring is inverted: higher = better, so we use a floor.
const SCORE_THRESHOLD = 0.25;
