import { describe, expect, it } from "vitest";
import { recomputeTotals } from "./costHistory";

const day = (date: string, families: [string, number, number][]) =>
  ({
    date,
    families: families.map(([family, tokens, cost]) => ({ family, tokens, cost })),
  }) as Parameters<typeof recomputeTotals>[2][number];

describe("recomputeTotals", () => {
  it("lowers a repriced day whose logs are complete", () => {
    const r = recomputeTotals(
      { "2026-12-17": { Fable: { tokens: 100, cost: 412 } } },
      412,
      [day("2026-12-17", [["Fable", 100, 168]])],
      true,
    );
    expect(r.history["2026-12-17"].Fable.cost).toBe(168);
    expect(r.lifetime).toBe(168);
  });

  it("keeps entries whose logs were partly or fully deleted", () => {
    const stored = {
      "2026-07-01": { Opus: { tokens: 50, cost: 40 } },
      "2026-08-27": { Fable: { tokens: 90, cost: 273 }, Opus: { tokens: 80, cost: 152 } },
    };
    const r = recomputeTotals(stored, 465, [day("2026-08-27", [["Opus", 60, 99]])], true);
    expect(r.history).toEqual(stored);
    expect(r.lifetime).toBe(465);
  });

  it("takes grown and new days, and keeps lifetime from before the history", () => {
    const r = recomputeTotals(
      { "2026-12-21": { Opus: { tokens: 10, cost: 10 } } },
      110, // 100 predates costHistory
      [day("2026-12-21", [["Opus", 20, 15]]), day("2026-12-22", [["Haiku", 1, 2]])],
      true,
    );
    expect(r.history["2026-12-21"].Opus).toEqual({ tokens: 20, cost: 15 });
    expect(r.lifetime).toBe(117);
  });

  it("replaces on-disk days outright when stored tokens predate dedup", () => {
    const r = recomputeTotals(
      { "2026-09-01": { Opus: { tokens: 400, cost: 40 }, Fable: { tokens: 4, cost: 4 } } },
      44,
      [day("2026-09-01", [["Opus", 100, 10]])],
      false,
    );
    expect(r.history["2026-09-01"]).toEqual({ Opus: { tokens: 100, cost: 10 } });
    expect(r.lifetime).toBe(10);
  });
});
