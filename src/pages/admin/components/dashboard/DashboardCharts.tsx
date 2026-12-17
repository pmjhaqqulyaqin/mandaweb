import React, { useState } from 'react';

export interface TrendPoint {
  dateKey: string;
  label: string;
  fullLabel: string;
  count: number;
  newsCount: number;
  logCount: number;
}

interface SplineTrendChartProps {
  points: TrendPoint[];
  loading?: boolean;
}

/** Builds smooth SVG cubic-bezier path using Catmull-Rom interpolation clamped against overshoot. */
function buildSmoothPaths(coords: Array<{ x: number; y: number }>, baselineY: number) {
  if (coords.length === 0) return { linePath: '', areaPath: '' };
  if (coords.length === 1) {
    const p = coords[0];
    return {
      linePath: `M ${p.x} ${p.y}`,
      areaPath: `M ${p.x} ${baselineY} L ${p.x} ${p.y} L ${p.x} ${baselineY} Z`,
    };
  }

  let line = `M ${coords[0].x.toFixed(2)} ${coords[0].y.toFixed(2)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[Math.max(0, i - 1)];
    const p1 = coords[i];
    const p2 = coords[i + 1];
    const p3 = coords[Math.min(coords.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    let cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    let cp2y = p2.y - (p3.y - p1.y) / 6;

    // Prevent spline overshoot above peak or below baseline
    const minY = Math.min(p1.y, p2.y);
    const maxY = Math.max(p1.y, p2.y);
    cp1y = Math.max(minY - 6, Math.min(baselineY, cp1y));
    cp2y = Math.max(minY - 6, Math.min(baselineY, cp2y));
    if (p1.y === p2.y) {
      cp1y = p1.y;
      cp2y = p2.y;
    }

    line += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }

  const last = coords[coords.length - 1];
  const first = coords[0];
  const area = `${line} L ${last.x.toFixed(2)} ${baselineY.toFixed(2)} L ${first.x.toFixed(2)} ${baselineY.toFixed(2)} Z`;

  return { linePath: line, areaPath: area };
}

export const SplineTrendChart: React.FC<SplineTrendChartProps> = ({ points, loading = false }) => {
  // Default highlight is the latest point with non-zero activity, or the final day
  const defaultIdx = (() => {
    for (let i = points.length - 1; i >= 0; i--) {
      if (points[i].count > 0) return i;
    }
    return Math.max(0, points.length - 1);
  })();

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const activeIdx = hoveredIdx !== null && points[hoveredIdx] ? hoveredIdx : defaultIdx;

  if (loading && points.length === 0) {
    return (
      <div className="h-[190px] sm:h-[210px] rounded-2xl bg-violet-50/60 animate-pulse flex items-center justify-center text-xs text-violet-400 font-medium">
        Memuat grafik aktivitas...
      </div>
    );
  }

  const width = 560;
  const height = 195;
  const padLeft = 28;
  const padRight = 28;
  const padTop = 34;
  const padBottom = 34;
  const baselineY = height - padBottom;
  const plotWidth = width - padLeft - padRight;
  const plotHeight = baselineY - padTop;

  const maxVal = Math.max(2, ...points.map((p) => p.count));
  const coords = points.map((pt, idx) => {
    const x =
      points.length <= 1
        ? padLeft + plotWidth / 2
        : padLeft + (idx / (points.length - 1)) * plotWidth;
    const y = baselineY - (pt.count / maxVal) * plotHeight;
    return { x, y, pt };
  });

  const { linePath, areaPath } = buildSmoothPaths(coords, baselineY);
  const activePoint = coords[activeIdx];
  const totalCount = points.reduce((sum, p) => sum + p.count, 0);

  return (
    <div className="relative select-none">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Grafik tren aktivitas website (${totalCount} total aktivitas pada periode terpilih)`}
        className="w-full h-[185px] sm:h-[210px] overflow-visible"
      >
        <defs>
          <linearGradient id="mwSplineStroke" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="52%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#F9736B" />
          </linearGradient>
          <linearGradient id="mwSplineFill" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.22" />
            <stop offset="70%" stopColor="#60A5FA" stopOpacity="0.09" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Subtle horizontal guides */}
        {[0.25, 0.6].map((ratio, idx) => {
          const gy = baselineY - ratio * plotHeight;
          return (
            <line
              key={idx}
              x1={padLeft}
              y1={gy}
              x2={width - padRight}
              y2={gy}
              stroke="#E2E8F0"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          );
        })}

        {/* Baseline */}
        <line x1={padLeft} y1={baselineY} x2={width - padRight} y2={baselineY} stroke="#E2E8F0" strokeWidth="1.2" />

        {/* Gradient Area + Smooth Curve */}
        {areaPath && <path d={areaPath} fill="url(#mwSplineFill)" />}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke="url(#mwSplineStroke)"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Active vertical guide & dot */}
        {activePoint && (
          <g>
            <line
              x1={activePoint.x}
              y1={activePoint.y + 6}
              x2={activePoint.x}
              y2={baselineY}
              stroke="#8B5CF6"
              strokeOpacity="0.25"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
            <circle
              cx={activePoint.x}
              cy={activePoint.y}
              r="9"
              fill="#8B5CF6"
              fillOpacity="0.16"
            />
            <circle
              cx={activePoint.x}
              cy={activePoint.y}
              r="5"
              fill="#FFFFFF"
              stroke="#7C3AED"
              strokeWidth="3"
            />

            {/* Floating dark pill tooltip matching reference style */}
            {(() => {
              const pillW = 108;
              const pillH = 28;
              const clampedX = Math.max(pillW / 2 + 4, Math.min(width - pillW / 2 - 4, activePoint.x));
              const pillY = Math.max(2, activePoint.y - 38);
              return (
                <g transform={`translate(${clampedX - pillW / 2}, ${pillY})`}>
                  <rect
                    width={pillW}
                    height={pillH}
                    rx="14"
                    fill="#1E1B4B"
                    className="drop-shadow-md"
                  />
                  <text
                    x={pillW / 2}
                    y="18"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="12.5"
                    fontWeight="700"
                    fontFamily="Inter, sans-serif"
                  >
                    {activePoint.pt.count} Aktivitas
                  </text>
                </g>
              );
            })()}
          </g>
        )}

        {/* Interactive hit targets & X-axis labels */}
        {coords.map(({ x, pt }, idx) => {
          const isCurrent = idx === activeIdx;
          const showLabel =
            points.length <= 10 || idx === 0 || idx === points.length - 1 || idx % 5 === 0 || isCurrent;
          return (
            <g
              key={pt.dateKey}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIdx(idx)}
              onClick={() => setHoveredIdx(idx)}
            >
              <rect
                x={x - Math.max(12, plotWidth / (points.length * 2))}
                y={0}
                width={Math.max(24, plotWidth / points.length)}
                height={height}
                fill="transparent"
              />
              {showLabel && (
                <text
                  x={x}
                  y={height - 9}
                  textAnchor="middle"
                  fill={isCurrent ? '#4C1D95' : '#64748B'}
                  fontSize="12"
                  fontWeight={isCurrent ? '700' : '500'}
                  fontFamily="Inter, sans-serif"
                >
                  {pt.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {activePoint && (
        <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 px-1">
          <span>
            Terpilih: <strong className="text-slate-800">{activePoint.pt.fullLabel}</strong>
          </span>
          <span className="tabular-nums">
            {activePoint.pt.newsCount} publikasi berita &bull; {activePoint.pt.logCount} log admin
          </span>
        </div>
      )}
    </div>
  );
};

export interface DonutSlice {
  id: string;
  label: string;
  value: number;
  color: string;
  tab?: string;
}

interface CompositionDonutChartProps {
  slices: DonutSlice[];
  centerLabel: string;
  centerSublabel: string;
  onSelectTab?: (tab: string) => void;
}

export const CompositionDonutChart: React.FC<CompositionDonutChartProps> = ({
  slices,
  centerLabel,
  centerSublabel,
  onSelectTab,
}) => {
  const total = slices.reduce((sum, s) => sum + Math.max(0, s.value), 0);
  const size = 148;
  const strokeWidth = 17;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={`Distribusi konten CMS: ${centerLabel} ${centerSublabel}`}
          className="-rotate-90"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#EEF2FF"
            strokeWidth={strokeWidth}
          />
          {total > 0 &&
            slices
              .filter((s) => s.value > 0)
              .map((s) => {
                const segLength = (s.value / total) * circumference;
                const dashArray = `${Math.max(2, segLength - 3)} ${circumference}`;
                const dashOffset = -cumulativeOffset;
                cumulativeOffset += segLength;
                return (
                  <circle
                    key={s.id}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={s.color}
                    strokeWidth={strokeWidth}
                    strokeDasharray={dashArray}
                    strokeDashoffset={dashOffset}
                    strokeLinecap="round"
                    className="transition-all duration-500"
                  />
                );
              })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
          <span className="text-2xl font-heading font-bold text-slate-900 tabular-nums leading-tight">
            {centerLabel}
          </span>
          <span className="text-[11px] font-medium text-slate-500 mt-0.5">{centerSublabel}</span>
        </div>
      </div>

      <div className="w-full min-w-0 space-y-2">
        {slices.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => s.tab && onSelectTab?.(s.tab)}
            className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl hover:bg-violet-50/70 transition-colors text-left group"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: s.color }}
              />
              <span className="text-xs font-medium text-slate-600 group-hover:text-slate-900 truncate">
                {s.label}
              </span>
            </div>
            <span className="text-xs font-bold text-slate-900 tabular-nums shrink-0">
              {s.value} item
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export interface CapsuleBarItem {
  key: string;
  label: string;
  value: number;
  accentGradient: string;
  dotColor: string;
}

interface CapsuleActivityBarsProps {
  items: CapsuleBarItem[];
  emptyText?: string;
}

export const CapsuleActivityBars: React.FC<CapsuleActivityBarsProps> = ({
  items,
  emptyText = 'Belum ada aktivitas minggu ini.',
}) => {
  const maxVal = Math.max(1, ...items.map((i) => i.value));
  const allZero = items.every((i) => i.value === 0);

  if (items.length === 0) {
    return <p className="text-xs text-slate-400 py-10 text-center">{emptyText}</p>;
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-7 gap-2 items-end h-[132px] pt-4 px-1">
        {items.map((item) => {
          const pct = item.value > 0 ? Math.max(18, Math.round((item.value / maxVal) * 100)) : 8;
          return (
            <div key={item.key} className="flex flex-col items-center justify-end h-full gap-1.5">
              <span className="text-[11px] font-bold text-slate-700 tabular-nums">
                {item.value}
              </span>
              <div className="w-full flex-1 flex items-end justify-center">
                <div
                  className={`w-3.5 sm:w-4 rounded-full transition-all duration-500 ${
                    item.value > 0 ? item.accentGradient : 'bg-slate-200/80'
                  }`}
                  style={{ height: `${pct}%` }}
                  title={`${item.label}: ${item.value}`}
                />
              </div>
              <span
                className="w-3.5 sm:w-4 h-1 rounded-full shrink-0"
                style={{ backgroundColor: item.dotColor }}
              />
              <span className="text-[10px] font-medium text-slate-500 truncate">{item.label}</span>
            </div>
          );
        })}
      </div>
      {allZero && (
        <p className="text-[11px] text-center text-slate-400">
          Belum ada catatan log 7 hari terakhir — batang akan naik otomatis saat ada pembaruan.
        </p>
      )}
    </div>
  );
};
