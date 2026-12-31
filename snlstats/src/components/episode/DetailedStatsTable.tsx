"use client";

import React, { useState, useMemo } from "react";
import { Table } from "@/src/components/ui/Table";
import Image from "next/image";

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

interface DetailedStatsTableProps {
  data: CastPerformanceData[];
  seasonNumber?: number;
  episodeNumber?: number;
  backgroundImage?: string;
  className?: string;
}

type SortKey = "screenTime" | "sketchCount" | "powerRanking";

const formatScreenTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export function DetailedStatsTable({
  data,
  seasonNumber,
  episodeNumber,
  backgroundImage,
  className = "",
}: DetailedStatsTableProps) {
  const [showAll, setShowAll] = useState(false);

  // Default to Power Ranking, descending
  const [sortBy, setSortBy] = useState<SortKey>("powerRanking");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const presentCastMembers = useMemo(
    () => data.filter((m) => m.status === "present"),
    [data],
  );

  const sortedData = useMemo(() => {
    const value = (m: CastPerformanceData) =>
      sortBy === "screenTime"
        ? m.screenTimeSeconds
        : sortBy === "sketchCount"
          ? m.sketchCount
          : Number(m.powerRanking);

    const sorted = [...presentCastMembers].sort((a, b) =>
      sortOrder === "desc" ? value(b) - value(a) : value(a) - value(b),
    );

    return showAll ? sorted : sorted.slice(0, 5);
  }, [sortBy, sortOrder, showAll, presentCastMembers]);

  const handleSort = (key: string) => {
    // Clicking Rank, or the active column, reverses the direction
    if (key === "rank" || key === sortBy) {
      setSortOrder((current) => (current === "desc" ? "asc" : "desc"));
      return;
    }

    if (
      key === "screenTime" ||
      key === "sketchCount" ||
      key === "powerRanking"
    ) {
      setSortBy(key);
      setSortOrder("desc");
    }
  };

  // Exports everyone in the episode, not just the visible top five
  const exportCsv = () => {
    const rows = [
      [
        "Cast Member",
        "Status",
        "Screen Time",
        "Screen Time (sec)",
        "Appearances",
        "Power Ranking",
      ],
      ...[...data]
        .sort((a, b) => b.powerRanking - a.powerRanking)
        .map((m) => [
          m.name,
          m.status,
          formatScreenTime(m.screenTimeSeconds),
          m.screenTimeSeconds,
          m.sketchCount,
          Number(m.powerRanking).toFixed(1),
        ]),
    ];

    const csv = rows
      .map((row) =>
        row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","),
      )
      .join("\r\n");

    // The leading \uFEFF lets Excel read accented names correctly
    const url = URL.createObjectURL(
      new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download =
      seasonNumber && episodeNumber
        ? `snl-s${seasonNumber}e${String(episodeNumber).padStart(2, "0")}-cast-stats.csv`
        : "snl-episode-cast-stats.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const totalMembers = presentCastMembers.length;

  const tableData = sortedData.map((member, idx) => ({
    rank: String(sortOrder === "desc" ? idx + 1 : totalMembers - idx),

    castMember: (
      <div className="flex items-center gap-3">
        {member.headshot && (
          <div className="relative w-8 h-8 flex-shrink-0">
            <Image
              src={member.headshot}
              alt={member.name}
              width={32}
              height={32}
              className="rounded-full object-cover border border-primary"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"%3E%3Crect fill="%23222222" width="32" height="32"/%3E%3C/svg%3E';
              }}
            />
          </div>
        )}

        <a
          href={`/cast/${member.slug}`}
          className="text-primary hover:text-tertiary font-semibold transition-colors duration-base"
        >
          {member.name}
        </a>
      </div>
    ),

    screenTime: formatScreenTime(member.screenTimeSeconds),
    sketchCount: String(member.sketchCount),
    powerRanking: Number(member.powerRanking).toFixed(1),
  }));

  return (
    <div
      className={`relative rounded-lg overflow-hidden bg-cover bg-center ${className}`}
      style={{
        backgroundImage: backgroundImage
          ? `url(${backgroundImage})`
          : undefined,
      }}
    >
      <div className="relative bg-secondary/80 backdrop-blur-sm border border-[#2C2C2A] p-6 rounded-lg">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <h3 className="font-subheading text-h4 text-tertiary font-bold">
            DETAILED CAST STATS
          </h3>

          <button
            type="button"
            onClick={exportCsv}
            disabled={data.length === 0}
            className="bg-primary text-neutral px-4 py-2 rounded-sm font-sans text-sm font-semibold hover:bg-tertiary transition-colors flex items-center gap-2 self-start disabled:opacity-40"
          >
            <span aria-hidden="true">↓</span> Export CSV
          </button>
        </div>

        <Table
          columns={[
            { key: "rank", label: "Rank", align: "center", sortable: true },
            { key: "castMember", label: "Cast Member" },
            {
              key: "screenTime",
              label: "Screen Time",
              align: "center",
              sortable: true,
            },
            {
              key: "sketchCount",
              label: "Appearances",
              align: "center",
              sortable: true,
            },
            {
              key: "powerRanking",
              label: "Power Ranking",
              align: "center",
              sortable: true,
              highlight: true,
            },
          ]}
          data={tableData}
          onSort={handleSort}
          sortBy={sortBy}
          sortOrder={sortOrder}
        />

        {presentCastMembers.length > 5 && (
          <div className="mt-4 text-center">
            <button
              onClick={() => setShowAll(!showAll)}
              className="text-primary hover:text-tertiary font-sans font-semibold transition-colors duration-base"
            >
              {showAll
                ? "See top 5"
                : `See all ${presentCastMembers.length} members`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
