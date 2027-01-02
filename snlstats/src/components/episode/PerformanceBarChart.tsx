"use client";

import React, { useState, useEffect, useRef } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from "recharts";
import { Select } from "@/src/components/ui/Select";
import { getAxisTicks, formatTick } from "@/src/lib/chartAxis";

interface CastPerformanceData {
  id: string;
  name: string;
  slug: string;
  headshot?: string;
  screenTimeSeconds: number;
  sketchCount: number;
  powerRanking: number;
  status: string;
}

type Metric = "screenTime" | "sketchCount" | "powerRanking";

interface PerformanceBarChartProps {
  data: CastPerformanceData[];
  metric: Metric;
  backgroundImage?: string;
  className?: string;
}

type SortOption = "highest" | "lowest" | "alphabetical";

const METRICS = {
  screenTime: { title: "Screen Time:", axis: "Screen time" },
  sketchCount: { title: "Appearances:", axis: "Appearances" },
  powerRanking: { title: "Power Ranking:", axis: "Power ranking score" },
};

const formatValue = (value: number, metric: Metric): string => {
  if (metric === "screenTime") {
    return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, "0")}`;
  }
  if (metric === "sketchCount") return String(Math.round(value));
  return value.toFixed(2);
};

const getMetricValue = (member: CastPerformanceData, metric: Metric) => {
  if (metric === "screenTime") return member.screenTimeSeconds;
  if (metric === "sketchCount") return member.sketchCount;
  return Number(member.powerRanking);
};

// Red, orange, yellow, light green, green, strong green
const BAND_COLORS = [
  [239, 68, 68],
  [249, 115, 22],
  [255, 210, 0],
  [163, 230, 53],
  [34, 197, 94],
  [21, 128, 61],
];

// The value where each color above is at its purest (mid-range, except the ends)
const COLOR_STOPS: Record<Metric, number[]> = {
  screenTime: [60, 90, 180, 285, 405, 480], // 1:00, 1:30, 3:00, 4:45, 6:45, 8:00
  sketchCount: [1, 2, 3, 4, 5, 6],
  powerRanking: [20, 30, 50, 70, 90, 100],
};

// Blends between the two colors on either side of the value
const getBarColor = (value: number, metric: Metric): string => {
  const stops = COLOR_STOPS[metric];
  const next = stops.findIndex((stop) => value <= stop);

  if (next === 0) return `rgb(${BAND_COLORS[0].join(", ")})`;
  if (next === -1) return `rgb(${BAND_COLORS[BAND_COLORS.length - 1].join(", ")})`;

  const t = (value - stops[next - 1]) / (stops[next] - stops[next - 1]);
  const mixed = BAND_COLORS[next - 1].map((channel, i) =>
    Math.round(channel + (BAND_COLORS[next][i] - channel) * t),
  );

  return `rgb(${mixed.join(", ")})`;
};

interface ChartRow {
  name: string;
  value: number;
  absent: boolean;
  fill: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ChartRow }>;
  metric: Metric;
}

const CustomTooltip = ({ active, payload, metric }: CustomTooltipProps) => {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;

  return (
    <div className="bg-secondary border border-primary p-3 rounded-lg">
      <p className="font-sans font-semibold text-tertiary">{row.name}</p>
      <p className="font-mono text-primary font-bold">
        {row.absent ? "Absent" : formatValue(row.value, metric)}
      </p>
    </div>
  );
};

export function PerformanceBarChart({
  data,
  metric,
  backgroundImage,
  className = "",
}: PerformanceBarChartProps) {
  const [sortBy, setSortBy] = useState<SortOption>("highest");
  const [showAll, setShowAll] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Used only to size the axis, not to color the bars
  const maxVal = Math.max(
    ...data
      .filter((m) => m.status !== "absent")
      .map((m) => getMetricValue(m, metric)),
    0,
  );

  const rows: ChartRow[] = data.map((member) => {
    const absent = member.status === "absent";
    const value = absent ? 0 : getMetricValue(member, metric);

    return {
      name: member.name,
      value,
      absent,
      fill: absent ? "transparent" : getBarColor(value, metric),
    };
  });

  rows.sort((a, b) => {
    if (sortBy === "alphabetical") return a.name.localeCompare(b.name);
    // Absent counts as the lowest: last for highest, first for lowest
    const byPresence = Number(a.absent) - Number(b.absent);
    const diff = byPresence || b.value - a.value;
    return (
      (sortBy === "highest" ? diff : -diff) || a.name.localeCompare(b.name)
    );
  });

  // Top five is present cast only; "See All" includes everyone
  const chartData = showAll ? rows : rows.filter((r) => !r.absent).slice(0, 5);
  const canExpand = data.length > 5;

  const isMobile = width < 640;
  const ticks = getAxisTicks(
    maxVal,
    isMobile ? 3 : 6,
    metric === "screenTime",
    metric === "sketchCount",
  );
  const chartHeight = Math.max(400, chartData.length * (isMobile ? 32 : 40) + 60);

  const buttonClass =
    "bg-primary text-neutral px-4 py-2 rounded-sm font-sans text-sm font-semibold hover:bg-tertiary transition-colors whitespace-nowrap";

  return (
    <div
      className={`relative rounded-lg overflow-hidden bg-cover bg-center ${className}`}
      style={{
        backgroundImage: backgroundImage ? `url(${backgroundImage})` : undefined,
      }}
    >
      <div className="relative bg-secondary/80 backdrop-blur-sm border border-[#2C2C2A] p-4 sm:p-6 rounded-lg">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h3 className="font-subheading text-h4 text-tertiary font-bold">
              {METRICS[metric].title}
            </h3>
            <p className="stat-label mt-1">
              {showAll ? "All" : "Top five"} cast members:
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Select
              aria-label="Sort cast members"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-full !font-sans !normal-case !text-sm !font-semibold"
            >
              <option value="highest">Highest First</option>
              <option value="lowest">Lowest First</option>
              <option value="alphabetical">A-Z</option>
            </Select>

            {canExpand && (
              <button onClick={() => setShowAll(!showAll)} className={buttonClass}>
                {showAll ? "Show Top 5" : "See All"}
              </button>
            )}
          </div>
        </div>

        {/* Chart */}
        <div ref={containerRef} className="w-full min-w-0 overflow-hidden">
          {width > 0 && (
            <BarChart
              width={width}
              height={chartHeight}
              data={chartData}
              layout="vertical"
              margin={{ top: 10, right: isMobile ? 52 : 80, left: 0, bottom: 10 }}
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
                  value: METRICS[metric].axis,
                  position: "insideBottom",
                  fill: "#8A8885",
                  fontSize: 12,
                }}
              />
              <YAxis
                dataKey="name"
                type="category"
                stroke="#B4B2A9"
                width={isMobile ? 90 : 160}
                interval={0}
                tick={{ fontSize: isMobile ? 10 : 12 }}
              />
              <Tooltip
                content={<CustomTooltip metric={metric} />}
                cursor={{ fill: "rgba(255, 210, 0, 0.1)" }}
              />
              <Bar
                dataKey="value"
                radius={[0, 8, 8, 0]}
                // Keeps zero-value (absent) rows as bars, so label indexes stay aligned
                minPointSize={1}
                label={(props) => {
                  const { x, y, width, height, index } = props;
                  const row = chartData[index as number];

                  if (
                    !row ||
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
                      fill={row.absent ? "#8A8885" : "#FFD200"}
                      fontSize={isMobile ? 10 : 12}
                      fontWeight="bold"
                      fontFamily="monospace"
                      dominantBaseline="middle"
                    >
                      {row.absent ? "Absent" : formatValue(row.value, metric)}
                    </text>
                  );
                }}
              >
                {chartData.map((row) => (
                  <Cell key={row.name} fill={row.fill} />
                ))}
              </Bar>
            </BarChart>
          )}
        </div>

        {canExpand && (
          <div className="mt-4 text-center">
            <button
              onClick={() => setShowAll(!showAll)}
              className="text-primary hover:text-tertiary font-sans font-semibold transition-colors duration-base"
            >
              {showAll ? "Collapse to Top 5" : `View All ${data.length} Cast Members`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}