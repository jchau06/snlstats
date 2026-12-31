// src/components/cast/SeasonStatsChartClient.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { Select } from "@/src/components/ui/Select";

interface ChartData {
  seasonNumber: number;
  yearStarted: number;
  yearEnded: number;
  totalScreenTimeSeconds: number;
  totalAppearances: number;
  averageScreenTimeSeconds: number;
  averageAppearances: number;
  powerRankingSeason: number;
  castMembersInSeason: number;
  castMemberRankInSeason: number;
}

interface SeasonStatsChartClientProps {
  data: ChartData[];
}

type MetricType = "screenTime" | "segments" | "powerRanking";
type DataType = "totals" | "averages";
type SortType = "latest" | "oldest" | "highest" | "lowest";

const METRICS: { value: MetricType; label: string; short: string }[] = [
  { value: "screenTime", label: "Screen Time", short: "Time" },
  { value: "segments", label: "Segment Count", short: "Segments" },
  { value: "powerRanking", label: "Power Ranking", short: "Power" },
];

const DATA_TYPES: { value: DataType; label: string }[] = [
  { value: "totals", label: "Totals" },
  { value: "averages", label: "Averages" },
];

const toggleClass = (active: boolean) =>
  `px-3 py-2 rounded-sm font-mono text-xs uppercase transition-colors whitespace-nowrap ${
    active
      ? "bg-primary text-neutral font-bold"
      : "bg-neutral border border-secondary text-tertiary hover:border-primary"
  }`;

const formatTimeLabel = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.round(seconds % 60);

  if (hours > 0) return `${hours}H ${minutes}M`;
  return `${minutes}M ${secs}S`;
};

const getMetricValue = (
  entry: ChartData,
  metric: MetricType,
  dataType: DataType,
): number => {
  if (metric === "screenTime") {
    return dataType === "totals"
      ? entry.totalScreenTimeSeconds
      : entry.averageScreenTimeSeconds;
  }

  if (metric === "segments") {
    return dataType === "totals"
      ? entry.totalAppearances
      : entry.averageAppearances;
  }

  return entry.powerRankingSeason;
};

const formatValue = (
  value: number,
  metric: MetricType,
  dataType: DataType,
): string => {
  if (metric === "screenTime") return formatTimeLabel(value);

  if (metric === "segments" && dataType === "totals") {
    return Math.round(value).toString();
  }

  return value.toFixed(2);
};

// Time steps that land on clean labels (30s up to 2h)
const TIME_STEPS = [30, 60, 120, 300, 600, 900, 1800, 3600, 7200];

const getAxisTicks = (
  max: number,
  maxIntervals: number,
  isTime: boolean,
  wholeNumbers: boolean,
): number[] => {
  const rough = max / maxIntervals || 1;
  let step: number;

  if (isTime) {
    step = TIME_STEPS.find((s) => s >= rough) ?? Math.ceil(rough / 3600) * 3600;
  } else {
    const power = 10 ** Math.floor(Math.log10(rough));
    step = [1, 2, 5, 10].map((n) => n * power).find((s) => s >= rough)!;
    if (wholeNumbers) step = Math.max(1, Math.ceil(step));
  }

  const count = Math.max(1, Math.ceil(max / step));
  return Array.from({ length: count + 1 }, (_, i) => i * step);
};

const formatTick = (value: number, metric: MetricType): string => {
  if (metric !== "screenTime") return String(Number(value.toFixed(2)));
  if (value === 0) return "0";

  const hours = Math.floor(value / 3600);
  const minutes = Math.floor((value % 3600) / 60);
  const secs = value % 60;

  return [hours && `${hours}H`, minutes && `${minutes}M`, secs && `${secs}S`]
    .filter(Boolean)
    .join(" ");
};

const getAxisTitle = (metric: MetricType, dataType: DataType): string => {
  const perEpisode = dataType === "averages" ? " per episode" : "";

  if (metric === "screenTime") return `Screen time${perEpisode}`;
  if (metric === "segments") return `Segments${perEpisode}`;
  return "Power ranking score";
};

const getSubtitle = (metric: MetricType, dataType: DataType): string => {
  const metricName =
    metric === "screenTime"
      ? "Screen time"
      : metric === "segments"
        ? "Segment count"
        : "Power ranking";

  return `${metricName} ${dataType} by season`;
};

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ChartData }>;
  metric: MetricType;
  dataType: DataType;
}

const CustomTooltip = ({
  active,
  payload,
  metric,
  dataType,
}: CustomTooltipProps) => {
  if (!active || !payload?.length) return null;

  const data = payload[0].payload;

  return (
    <div className="bg-secondary border border-primary p-3 rounded-lg">
      <p className="font-sans font-semibold text-tertiary">
        S{data.seasonNumber} ({data.yearStarted}-{data.yearEnded})
      </p>
      <p className="font-mono text-primary font-bold">
        {formatValue(getMetricValue(data, metric, dataType), metric, dataType)}
      </p>
      <p className="font-mono text-white/60 text-sm">
        Rank: #{data.castMemberRankInSeason} / {data.castMembersInSeason}
      </p>
    </div>
  );
};

export function SeasonStatsChartClient({ data }: SeasonStatsChartClientProps) {
  const [metric, setMetric] = useState<MetricType>("screenTime");
  const [dataType, setDataType] = useState<DataType>("totals");
  const [sortBy, setSortBy] = useState<SortType>("latest");

  /*
   * Measure the available width instead of using
   * Recharts ResponsiveContainer, which avoids the
   * -1 x -1 measurement warning.
   */
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = useState(800);

  useEffect(() => {
    const element = chartContainerRef.current;
    if (!element) return;

    const updateWidth = () => {
      const width = element.getBoundingClientRect().width;
      if (width > 0) setChartWidth(width);
    };

    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  if (!data || data.length === 0) {
    return (
      <div className="bg-secondary/80 backdrop-blur-sm border border-[#2C2C2A] p-6 rounded-lg">
        <p className="text-tertiary">No season data available</p>
      </div>
    );
  }

  const sortedData = [...data].sort((a, b) => {
    if (sortBy === "latest") return b.seasonNumber - a.seasonNumber;
    if (sortBy === "oldest") return a.seasonNumber - b.seasonNumber;

    const aVal = getMetricValue(a, metric, dataType);
    const bVal = getMetricValue(b, metric, dataType);

    return sortBy === "highest" ? bVal - aVal : aVal - bVal;
  });

  const isMobile = chartWidth < 640;
  const chartHeight = Math.max(200, data.length * (isMobile ? 56 : 50));
  // Phones show just "S52", which frees most of the width for bars
  const yAxisWidth = isMobile ? 40 : 140;
  const chartRightMargin = isMobile ? 64 : 90;

  const ticks = getAxisTicks(
    Math.max(...data.map((d) => getMetricValue(d, metric, dataType))),
    isMobile ? 3 : 6,
    metric === "screenTime",
    metric === "segments" && dataType === "totals",
  );

  return (
    <div className="bg-secondary/80 backdrop-blur-sm border border-[#2C2C2A] p-4 sm:p-6 rounded-lg">
      {/* Header with Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-4 sm:mb-6 gap-4">
        <div>
          <h3 className="font-heading text-h3 text-tertiary font-bold">
            Stats Per Season
          </h3>
          <p className="stat-label mt-2">{getSubtitle(metric, dataType)}</p>
        </div>

        {/* Phones: two full-width rows. Larger screens: inline. */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 sm:gap-3">
          <div className="grid grid-cols-3 sm:flex gap-2">
            {METRICS.map(({ value, label, short }) => (
              <button
                key={value}
                onClick={() => setMetric(value)}
                aria-pressed={metric === value}
                className={toggleClass(metric === value)}
              >
                <span className="sm:hidden">{short}</span>
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>

          {/* "contents" lets these join the parent row on larger screens */}
          <div className="grid grid-cols-3 gap-2 sm:contents">
            <div className="col-span-2 grid grid-cols-2 sm:flex gap-2">
              {DATA_TYPES.map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => setDataType(value)}
                  aria-pressed={dataType === value}
                  className={toggleClass(dataType === value)}
                >
                  {label}
                </button>
              ))}
            </div>

            <Select
              aria-label="Sort seasons"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortType)}
              wrapperClassName="min-w-0"
              className="h-full max-sm:!pl-3 max-sm:!pr-8"
            >
              <option value="latest">Latest</option>
              <option value="oldest">Oldest</option>
              <option value="highest">Highest</option>
              <option value="lowest">Lowest</option>
            </Select>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div ref={chartContainerRef} className="w-full overflow-hidden">
        <BarChart
          width={chartWidth}
          height={chartHeight + 44}
          data={sortedData}
          layout="vertical"
          margin={{ top: 10, right: chartRightMargin, left: 0, bottom: 10 }}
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
            tickFormatter={(value: number) => formatTick(value, metric)}
            tick={{ fontSize: 12 }}
            label={{
              value: getAxisTitle(metric, dataType),
              position: "insideBottom",
              fill: "#8A8885",
              fontSize: 12,
            }}
          />

          <YAxis
            dataKey={(entry) =>
              isMobile
                ? `S${entry.seasonNumber}`
                : `S${entry.seasonNumber} (${entry.yearStarted}-${entry.yearEnded})`
            }
            type="category"
            stroke="#B4B2A9"
            width={yAxisWidth}
            tick={{ fontSize: 12 }}
          />

          <Tooltip
            content={<CustomTooltip metric={metric} dataType={dataType} />}
            cursor={{ fill: "rgba(255, 210, 0, 0.1)" }}
          />

          <Bar
            dataKey={(entry) => getMetricValue(entry, metric, dataType)}
            radius={[0, 6, 6, 0]}
            maxBarSize={40}
            label={(props) => {
              const { x, y, width, height, value } = props;

              if (
                typeof x !== "number" ||
                typeof y !== "number" ||
                typeof width !== "number" ||
                typeof height !== "number" ||
                typeof value !== "number"
              ) {
                return null;
              }

              return (
                <text
                  x={x + width + 8}
                  y={y + height / 2}
                  fill="#FFD200"
                  fontSize={12}
                  fontWeight="bold"
                  fontFamily="monospace"
                  textAnchor="start"
                  dominantBaseline="middle"
                >
                  {formatValue(value, metric, dataType)}
                </text>
              );
            }}
            fill="#FFD200"
          />
        </BarChart>
      </div>
    </div>
  );
}