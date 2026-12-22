import type { CostHistory, CostHistoryEntry, DetailDay } from "../state/store";

const totalCost = (hist: CostHistory) =>
  Object.values(hist)
    .flatMap((fams) => Object.values(fams))
    .reduce((sum, f) => sum + f.cost, 0);

/** Rebuild the stored totals from a full on-disk aggregate after a
 *  cost-calculation fix.
 *
 *  Claude Code's log cleanup removes old JSONL file by file, so a past day can
 *  be only *partly* on disk. A repricing never changes token counts, so fewer
 *  tokens on disk than stored means logs are gone, and the stored entry is
 *  kept. `tokensComparable` is false when the stored tokens come from the
 *  pre-dedup calculation (version < 2), which inflated them; then every day on
 *  disk is replaced. */
export function recomputeTotals(
  stored: CostHistory,
  storedLifetime: number,
  daily: DetailDay[],
  tokensComparable: boolean,
): { history: CostHistory; lifetime: number } {
  const history: CostHistory = { ...stored };
  for (const day of daily) {
    const old = stored[day.date] ?? {};
    const fams: Record<string, CostHistoryEntry> = tokensComparable ? { ...old } : {};
    for (const f of day.families) {
      if (tokensComparable && old[f.family]?.tokens > f.tokens) continue;
      fams[f.family] = { tokens: f.tokens, cost: f.cost };
    }
    history[day.date] = fams;
  }
  const sum = totalCost(history);
  // Second term keeps lifetime cost from before costHistory existed; the max
  // guards the case where history ran ahead of lifetime under max-merge.
  return { history, lifetime: Math.max(sum, storedLifetime - totalCost(stored) + sum) };
}
