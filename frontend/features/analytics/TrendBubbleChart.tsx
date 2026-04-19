"use client";

import { useState } from "react";
import type { TrendPrediction, SignalStrength } from "@/types";

// ── Layout constants ──────────────────────────────────────────────────────────
const VW = 720;
const VH = 320;
const PAD_L = 90;   // space for Y labels
const PAD_R = 20;
const PAD_T = 32;
const PAD_B = 52;   // space for X labels
const CW = VW - PAD_L - PAD_R;   // chart width
const CH = VH - PAD_T - PAD_B;   // chart height

// ── Signal config ─────────────────────────────────────────────────────────────
const SIG: Record<SignalStrength, { fill: string; stroke: string; r: number; label: string }> = {
  high:   { fill: "#CC3333", stroke: "#a32828", r: 16, label: "Strong" },
  medium: { fill: "#E8940A", stroke: "#b87008", r: 11, label: "Moderate" },
  low:    { fill: "#6B7280", stroke: "#4b5563", r:  7, label: "Weak" },
};

// ── Y-axis bands (horizon) ────────────────────────────────────────────────────
function horizonBand(days: number): { center: number; label: string } {
  if (days <= 30)  return { center: CH * 0.82, label: "Near term\n(≤30d)" };
  if (days <= 90)  return { center: CH * 0.50, label: "Mid term\n(31-90d)" };
  return               { center: CH * 0.18, label: "Long term\n(>90d)" };
}

// ── Deterministic jitter so bubbles don't pile up ─────────────────────────────
function jitter(id: string, range: number): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (Math.imul(31, h) + id.charCodeAt(i)) | 0;
  return ((h % (range * 2)) - range);
}

// ── Tooltip ───────────────────────────────────────────────────────────────────
function Tooltip({
  trend, cx, cy,
}: { trend: TrendPrediction; cx: number; cy: number }) {
  const TW = 200;
  const TH = 80;
  // Clamp so tooltip stays inside viewbox
  const tx = Math.min(Math.max(cx - TW / 2, PAD_L), VW - PAD_R - TW);
  const ty = cy < PAD_T + CH / 2 ? cy + 20 : cy - TH - 16;
  const sig = SIG[trend.signalStrength];

  return (
    <g style={{ pointerEvents: "none" }}>
      {/* Shadow */}
      <rect x={tx + 2} y={ty + 2} width={TW} height={TH} rx={8} fill="rgba(0,0,0,0.08)" />
      {/* Card */}
      <rect x={tx} y={ty} width={TW} height={TH} rx={8} fill="white" stroke="#D9D8D3" strokeWidth={1} />
      {/* Left accent */}
      <rect x={tx} y={ty} width={4} height={TH} rx={8} fill={sig.fill} />
      <rect x={tx} y={ty + 4} width={4} height={TH - 8} fill={sig.fill} />
      {/* Name */}
      <foreignObject x={tx + 12} y={ty + 10} width={TW - 20} height={30}>
        <p
          xmlns="http://www.w3.org/1999/xhtml"
          style={{ margin: 0, fontSize: 12, fontWeight: 700, color: "#1A1A1A", whiteSpace: "normal", lineHeight: 1.3 }}
        >
          {trend.trendName.length > 34 ? trend.trendName.slice(0, 34) + "…" : trend.trendName}
        </p>
      </foreignObject>
      {/* Meta */}
      <text x={tx + 12} y={ty + 52} style={{ fontSize: 10, fill: "#8A8A8A" }}>
        Confidence: {(trend.confidence * 100).toFixed(0)}%
        {trend.category ? `  ·  ${trend.category}` : ""}
      </text>
      <text x={tx + 12} y={ty + 66} style={{ fontSize: 10, fill: "#8A8A8A" }}>
        Forecast: {trend.forecastPeriod}  ·  {sig.label} signal
      </text>
    </g>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
interface Props {
  trends: TrendPrediction[];
}

export function TrendBubbleChart({ trends }: Props) {
  const [hovered, setHovered] = useState<string | null>(null);

  // Precompute bubble positions
  const bubbles = trends.map((t) => {
    const x = PAD_L + (t.confidence * CW);
    const band = horizonBand(t.horizonDays);
    const y = PAD_T + band.center + jitter(t.id, 22);
    return { ...t, cx: x, cy: y };
  });

  const xTicks = [0, 25, 50, 75, 100];
  const yBands = [
    { y: PAD_T + CH * 0.18, label: "Long term" },
    { y: PAD_T + CH * 0.50, label: "Mid term" },
    { y: PAD_T + CH * 0.82, label: "Near term" },
  ];

  const hoveredBubble = bubbles.find((b) => b.id === hovered);

  return (
    <div className="bg-white rounded-lg border border-[#D9D8D3] shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-[15px] font-semibold text-[#1A1A1A]">Signal Strength Map</h3>
          <p className="text-[12px] text-[#8A8A8A] mt-0.5">
            Each bubble is a trend — X = AI confidence, Y = forecast horizon, size = signal strength
          </p>
        </div>
        {/* Legend */}
        <div className="flex items-center gap-4 shrink-0">
          {(["high", "medium", "low"] as SignalStrength[]).map((s) => (
            <div key={s} className="flex items-center gap-1.5">
              <svg width={SIG[s].r * 2} height={SIG[s].r * 2}>
                <circle
                  cx={SIG[s].r} cy={SIG[s].r} r={SIG[s].r - 1}
                  fill={SIG[s].fill} fillOpacity={0.85}
                  stroke={SIG[s].stroke} strokeWidth={1}
                />
              </svg>
              <span className="text-[11px] text-[#6B7280] capitalize">{SIG[s].label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* SVG chart */}
      <svg
        viewBox={`0 0 ${VW} ${VH}`}
        width="100%"
        style={{ display: "block", overflow: "visible" }}
        aria-label="Trend signal strength bubble chart"
      >
        {/* ── Background quadrant ── */}
        {/* High-confidence zone shading */}
        <rect
          x={PAD_L + CW * 0.7} y={PAD_T}
          width={CW * 0.3} height={CH}
          fill="#2D9E6B" fillOpacity={0.04}
          rx={4}
        />
        <text
          x={PAD_L + CW * 0.71} y={PAD_T + 14}
          style={{ fontSize: 9, fill: "#2D9E6B", fontWeight: 600 }}
        >
          HIGH CONFIDENCE
        </text>

        {/* ── Grid lines ── */}
        {xTicks.map((tick) => {
          const x = PAD_L + (tick / 100) * CW;
          return (
            <line
              key={tick}
              x1={x} y1={PAD_T}
              x2={x} y2={PAD_T + CH}
              stroke="#EAE9E4" strokeWidth={1}
              strokeDasharray="4 3"
            />
          );
        })}
        {yBands.map((band) => (
          <line
            key={band.label}
            x1={PAD_L} y1={band.y}
            x2={PAD_L + CW} y2={band.y}
            stroke="#EAE9E4" strokeWidth={1}
            strokeDasharray="4 3"
          />
        ))}

        {/* ── Axes ── */}
        {/* X axis */}
        <line x1={PAD_L} y1={PAD_T + CH} x2={PAD_L + CW} y2={PAD_T + CH} stroke="#D9D8D3" strokeWidth={1} />
        {/* Y axis */}
        <line x1={PAD_L} y1={PAD_T} x2={PAD_L} y2={PAD_T + CH} stroke="#D9D8D3" strokeWidth={1} />

        {/* ── X tick labels ── */}
        {xTicks.map((tick) => (
          <text
            key={tick}
            x={PAD_L + (tick / 100) * CW}
            y={PAD_T + CH + 18}
            textAnchor="middle"
            style={{ fontSize: 10, fill: "#8A8A8A" }}
          >
            {tick}%
          </text>
        ))}
        <text
          x={PAD_L + CW / 2}
          y={VH - 4}
          textAnchor="middle"
          style={{ fontSize: 11, fill: "#6B7280", fontWeight: 600 }}
        >
          AI Confidence
        </text>

        {/* ── Y band labels ── */}
        {yBands.map((band) => (
          <text
            key={band.label}
            x={PAD_L - 8}
            y={band.y + 4}
            textAnchor="end"
            style={{ fontSize: 10, fill: "#8A8A8A" }}
          >
            {band.label}
          </text>
        ))}

        {/* ── Bubbles (non-hovered first so hovered renders on top) ── */}
        {bubbles
          .filter((b) => b.id !== hovered)
          .map((b) => {
            const s = SIG[b.signalStrength];
            return (
              <circle
                key={b.id}
                cx={b.cx} cy={b.cy} r={s.r}
                fill={s.fill} fillOpacity={0.75}
                stroke={s.stroke} strokeWidth={1.5}
                style={{ cursor: "pointer", transition: "opacity 0.15s" }}
                onMouseEnter={() => setHovered(b.id)}
                onMouseLeave={() => setHovered(null)}
              />
            );
          })}

        {/* ── Hovered bubble (on top) ── */}
        {bubbles
          .filter((b) => b.id === hovered)
          .map((b) => {
            const s = SIG[b.signalStrength];
            return (
              <g key={b.id}>
                {/* Glow ring */}
                <circle cx={b.cx} cy={b.cy} r={s.r + 6} fill={s.fill} fillOpacity={0.15} />
                <circle
                  cx={b.cx} cy={b.cy} r={s.r}
                  fill={s.fill} fillOpacity={0.95}
                  stroke={s.stroke} strokeWidth={2}
                  style={{ cursor: "pointer" }}
                  onMouseEnter={() => setHovered(b.id)}
                  onMouseLeave={() => setHovered(null)}
                />
              </g>
            );
          })}

        {/* ── Tooltip ── */}
        {hoveredBubble && (
          <Tooltip trend={hoveredBubble} cx={hoveredBubble.cx} cy={hoveredBubble.cy} />
        )}
      </svg>
    </div>
  );
}
