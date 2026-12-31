// src/components/cast/EpisodeStatsChartClient.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { Select } from "@/src/components/ui/Select";
import { getAxisTicks, formatTick } from "@/src/lib/chartAxis";

interface EpisodeData {
  episodeNumber: number;
  hostMusicalGuest: string;
  airDate: string;
  powerRanking: number;
  screenTimeSeconds: number;
  segmentCount: number;
  castRank: number;
  totalCastInEpisode: number;
  seasonNumber?: number;
}

interface EpisodeStatsChartClientProps {
  data: EpisodeData[];
  seasonNumber: number;
}

type MetricType = "screenTime" | "segments" | "powerRanking";
type SortType = "latest" | "oldest" | "highest" | "lowest";

const METRICS: { value: MetricType; label: string; short: string }[] = [
  { value: "powerRanking", label: "Power Ranking", short: "Power" },
  { value: "screenTime", label: "Screen Time", short: "Time" },
  { value: "segments", label: "Segment Count", short: "Segments" },
];

const AXIS_TITLES: Record<MetricType, string> = {
  powerRanking: "Power ranking score",
  screenTime: "Screen time",
  segments: "Segment count",
};

const formatTimeLabel = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.round(seconds % 60);

  if (hours > 0) return `${hours}H ${minutes}M`;
  return `${minutes}M ${secs}S`;
};

const getMetricValue = (entry: EpisodeData, metric: MetricType): number => {
  if (metric === "screenTime") return entry.screenTimeSeconds;
  if (metric === "segments") return entry.segmentCount;
  return entry.powerRanking;
};

const formatValue = (value: number, metric: MetricType): string => {
  if (metric === "screenTime") return formatTimeLabel(value);
  if (metric === "segments") return Math.round(value).toString();
  return value.toFixed(1);
};

// Red (0) -> Yellow (0.5) -> Green (1)
const getBarColor = (normalized: number): string => {
  const [from, to, ratio] =
    normalized < 0.5
      ? [[239, 68, 68], [255, 210, 0], normalized * 2]
      : [[255, 210, 0], [34, 197, 94], (normalized - 0.5) * 2];

  const [r, g, b] = (from as number[]).map((c, i) =>
    Math.round(c + ((to as number[])[i] - c) * (ratio as number)),
  );

  return `rgb(${r}, ${g}, ${b})`;
};

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: EpisodeData }>;
  metric: MetricType;
}

const CustomTooltip = ({ active, payload, metric }: CustomTooltipProps) => {
  if (!active || !payload?.length) return null;

  const data = payload[0].payload;

  return (
    <div className="w-[220px] sm:w-[300px] whitespace-normal bg-secondary border border-primary p-3 rounded-lg">
      <p className="font-sans font-semibold text-sm text-tertiary">
        EP {data.episodeNumber} - {data.hostMusicalGuest}
      </p>
      <p className="font-mono text-white/60 text-xs">{data.airDate}</p>
      <p className="font-mono text-primary font-bold mt-1">
        {formatValue(getMetricValue(data, metric), metric)}
      </p>
      <p className="font-mono text-white/60 text-xs">
        Rank: #{data.castRank} / {data.totalCastInEpisode}
      </p>
    </div>
  );
};

export function EpisodeStatsChartClient({
  data,
  seasonNumber,
}: EpisodeStatsChartClientProps) {
  const [metric, setMetric] = useState<MetricType>("powerRanking");
  const [sortBy, setSortBy] = useState<SortType>("latest");

  // Measure the card so the chart always fits it exactly
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = useState(0);

  useEffect(() => {
    const element = chartContainerRef.current;
    if (!element) return;

    const observer = new ResizeObserver(([entry]) => {
      setChartWidth(entry.contentRect.width);
    });
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  if (!data || data.length === 0) {
    return (
      <div className="bg-secondary/80 backdrop-blur-sm border border-[#2C2C2A] p-6 rounded-lg">
        <p className="text-tertiary">No episode data available</p>
      </div>
    );
  }

  const sortedData = [...data].sort((a, b) => {
    if (sortBy === "latest") return b.episodeNumber - a.episodeNumber;
    if (sortBy === "oldest") return a.episodeNumber - b.episodeNumber;

    const diff = getMetricValue(a, metric) - getMetricValue(b, metric);
    return sortBy === "highest" ? -diff : diff;
  });

  const values = sortedData.map((entry) => getMetricValue(entry, metric));
  const minVal = Math.min(...values);
  const range = Math.max(...values) - minVal;

  const isMobile = chartWidth < 640;
  const chartHeight = Math.max(250, data.length * 35);

  const ticks = getAxisTicks(
    Math.max(...values),
    isMobile ? 3 : 6,
    metric === "screenTime",
    metric === "segments",
  );

  const episodeLabel = (entry: EpisodeData) => {
    const code = `${seasonNumber}.${String(Math.round(entry.episodeNumber)).padStart(2, "0")}`;
    // Phones show only the episode code; tap a bar for the names
    return isMobile ? code : `${code} - ${entry.hostMusicalGuest}`;
  };

  return (
    <div className="min-w-0 bg-secondary/80 backdrop-blur-sm border border-[#2C2C2A] p-4 sm:p-6 rounded-lg">
      {/* Header with Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-4 sm:mb-6 gap-4">
        <div>
          <h3 className="font-heading text-h3 text-tertiary font-bold">
            Stats Per Episode
          </h3>
          <p className="stat-label mt-2">
            Season {seasonNumber} Performance Breakdown
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="grid grid-cols-3 sm:flex gap-2">
            {METRICS.map(({ value, label, short }) => (
              <button
                key={value}
                onClick={() => setMetric(value)}
                aria-pressed={metric === value}
                className={`px-3 py-2 rounded-sm font-mono text-xs uppercase transition-colors whitespace-nowrap ${
                  metric === value
                    ? "bg-primary text-neutral font-bold"
                    : "bg-neutral border border-secondary text-tertiary hover:border-primary"
                }`}
              >
                <span className="sm:hidden">{short}</span>
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>

          <Select
            aria-label="Sort episodes"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortType)}
            className="h-full"
          >
            <option value="latest">Latest</option>
            <option value="oldest">Oldest</option>
            <option value="highest">Highest</option>
            <option value="lowest">Lowest</option>
          </Select>
        </div>
      </div>

      {/* Chart */}
      <div ref={chartContainerRef} className="w-full min-w-0 overflow-hidden">
        {chartWidth > 0 && (
          <BarChart
            width={chartWidth}
            height={chartHeight + 44}
            data={sortedData}
            layout="vertical"
            margin={{ top: 10, right: isMobile ? 56 : 80, left: 0, bottom: 10 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#2C2C2A"
              horizontal={false}
            />

            <XAxis
              type="number"
              height={44}
              stroke="#B4B2A9"
              domain={[0, ticks[ticks.length - 1]]}
              ticks={ticks}
              interval={0}
              tickFormatter={(value: number) =>
                formatTick(value, metric === "screenTime")
              }
              tick={{ fontSize: 11 }}
              label={{
                value: AXIS_TITLES[metric],
                position: "insideBottom",
                fill: "#8A8885",
                fontSize: 12,
              }}
            />

            <YAxis
              dataKey={episodeLabel}
              type="category"
              stroke="#B4B2A9"
              width={isMobile ? 44 : 220}
              interval={0}
              tick={{ fontSize: isMobile ? 10 : 11 }}
            />

            <Tooltip
              content={<CustomTooltip metric={metric} />}
              cursor={{ fill: "rgba(255, 210, 0, 0.1)" }}
            />

            <Bar
              dataKey={(entry) => getMetricValue(entry, metric)}
              shape={(props: any) => {
                const value = getMetricValue(props.payload, metric);
                const normalized = range === 0 ? 0.5 : (value - minVal) / range;

                return (
                  <rect
                    x={props.x}
                    y={props.y}
                    width={props.width}
                    height={props.height}
                    fill={getBarColor(normalized)}
                    rx={6}
                    ry={6}
                  />
                );
              }}
              label={(props) => {
                const { x, y, width, height, value } = props;

                if (
                  typeof x !== "number" ||
                  typeof y !== "number" ||
                  typeof width !== "number" ||
                  typeof height !== "number"
                ) {
                  return null;
                }

                return (
                  <text
                    x={x + width + 8}
                    y={y + height / 2}
                    fill="#FFD200"
                    fontSize={11}
                    fontWeight="bold"
                    fontFamily="monospace"
                    dominantBaseline="middle"
                  >
                    {formatValue(value as number, metric)}
                  </text>
                );
              }}
            />
          </BarChart>
        )}
      </div>
    </div>
  );
}