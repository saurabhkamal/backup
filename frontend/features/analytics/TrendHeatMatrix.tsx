"use client";

import type { TrendPrediction, SignalStrength } from "@/types";

const SIGNALS: SignalStrength[] = ["high", "medium", "low"];

const COL_LABELS: Record<SignalStrength, string> = {
  high: "Strong",
  medium: "Moderate",
  low: "Weak",
};

const COL_HEADER_COLOR: Record<SignalStrength, string> = {
  high: "text-[#CC3333]",
  medium: "text-[#E8940A]",
  low: "text-[#6B7280]",
};

// Interpolate white → deep purple based on intensity 0..1
function cellColor(intensity: number): string {
  if (intensity === 0) return "#F9F9F7";
  // Map intensity to opacity of the purple
  const alpha = Math.round(Math.min(0.12 + intensity * 0.80, 0.92) * 100) / 100;
  return `rgba(124,58,237,${alpha})`;
}

function cellTextColor(intensity: number): string {
  return intensity > 0.55 ? "#FFFFFF" : intensity > 0 ? "#3B0764" : "#D9D8D3";
}

interface Props {
  trends: TrendPrediction[];
}

export function TrendHeatMatrix({ trends }: Props) {
  // Build category list (deduplicated, sorted by total count desc)
  const categorySet = new Set<string>();
  trends.forEach((t) => { if (t.category) categorySet.add(t.category); });
  // Include an "Uncategorised" row for nulls
  const hasUncategorised = trends.some((t) => !t.category);

  // Count matrix
  const counts: Record<string, Record<SignalStrength, number>> = {};
  const allCategories = Array.from(categorySet);
  if (hasUncategorised) allCategories.push("Uncategorised");

  allCategories.forEach((cat) => {
    counts[cat] = { high: 0, medium: 0, low: 0 };
  });
  trends.forEach((t) => {
    const cat = t.category ?? "Uncategorised";
    if (counts[cat]) counts[cat][t.signalStrength]++;
  });

  // Sort categories by total trends desc
  const sortedCategories = allCategories.sort((a, b) => {
    const totalA = SIGNALS.reduce((s, sig) => s + (counts[a]?.[sig] ?? 0), 0);
    const totalB = SIGNALS.reduce((s, sig) => s + (counts[b]?.[sig] ?? 0), 0);
    return totalB - totalA;
  });

  // Max cell count for intensity scaling
  const maxCount = Math.max(
    1,
    ...sortedCategories.flatMap((cat) => SIGNALS.map((sig) => counts[cat][sig]))
  );

  if (sortedCategories.length === 0) return null;

  return (
    <div className="bg-white rounded-lg border border-[#D9D8D3] shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-5">
      {/* Header */}
      <div className="mb-4">
        <h3 className="text-[15px] font-semibold text-[#1A1A1A]">Category Heat Matrix</h3>
        <p className="text-[12px] text-[#8A8A8A] mt-0.5">
          Trend density per category — darker purple = more trends detected
        </p>
      </div>

      {/* Matrix grid */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse" style={{ minWidth: 320 }}>
          <thead>
            <tr>
              {/* Category label column */}
              <th className="text-left pb-2 pr-4 text-[11px] font-semibold text-[#8A8A8A] uppercase tracking-wide w-1/3">
                Category
              </th>
              {SIGNALS.map((sig) => (
                <th
                  key={sig}
                  className={`text-center pb-2 text-[11px] font-semibold uppercase tracking-wide ${COL_HEADER_COLOR[sig]}`}
                >
                  {COL_LABELS[sig]}
                </th>
              ))}
              <th className="text-center pb-2 text-[11px] font-semibold text-[#8A8A8A] uppercase tracking-wide">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedCategories.map((cat) => {
              const rowTotal = SIGNALS.reduce((s, sig) => s + counts[cat][sig], 0);
              return (
                <tr key={cat}>
                  <td className="py-1.5 pr-4">
                    <span className="text-[13px] font-medium text-[#1A1A1A] capitalize">
                      {cat}
                    </span>
                  </td>
                  {SIGNALS.map((sig) => {
                    const count = counts[cat][sig];
                    const intensity = count / maxCount;
                    return (
                      <td key={sig} className="py-1.5 px-2 text-center">
                        <div
                          className="inline-flex items-center justify-center rounded-md font-bold transition-all duration-300"
                          style={{
                            width: 48,
                            height: 40,
                            backgroundColor: cellColor(intensity),
                            color: cellTextColor(intensity),
                            fontSize: count === 0 ? 13 : 18,
                          }}
                        >
                          {count === 0 ? "—" : count}
                        </div>
                      </td>
                    );
                  })}
                  {/* Row total */}
                  <td className="py-1.5 px-2 text-center">
                    <span className="text-[13px] font-bold text-[#7C3AED]">{rowTotal}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
          {/* Column totals */}
          <tfoot>
            <tr className="border-t border-[#D9D8D3]">
              <td className="pt-2 pr-4 text-[11px] font-semibold text-[#8A8A8A] uppercase tracking-wide">
                Total
              </td>
              {SIGNALS.map((sig) => {
                const colTotal = sortedCategories.reduce(
                  (s, cat) => s + counts[cat][sig],
                  0
                );
                return (
                  <td key={sig} className="pt-2 text-center">
                    <span className={`text-[13px] font-bold ${COL_HEADER_COLOR[sig]}`}>
                      {colTotal}
                    </span>
                  </td>
                );
              })}
              <td className="pt-2 text-center">
                <span className="text-[13px] font-bold text-[#1A1A1A]">{trends.length}</span>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
