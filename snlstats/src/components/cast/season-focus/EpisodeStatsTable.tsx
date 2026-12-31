// src/components/cast/EpisodeStatsTable.tsx
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Select } from "@/src/components/ui/Select";

interface EpisodeData {
  seasonNumber: number;
  episodeNumber: number;
  hostMusicalGuest: string;
  airDate: string;
  powerRanking: number;
  screenTimeSeconds: number;
  segmentCount: number;
  castRank: number;
  totalCastInEpisode: number;
}

interface EpisodeStatsTableProps {
  data: EpisodeData[];
  className?: string;
}

type SortType = "latest" | "oldest";

const formatScreenTime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.round(seconds % 60);

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${minutes}:${String(secs).padStart(2, "0")}`;
};

const formatDate = (dateStr: string): string => {
  const [year, month, day] = dateStr.split("-");
  return `${month}.${day}.${year.slice(-2)}`;
};

const episodeCode = (row: EpisodeData) =>
  `${row.seasonNumber}.${String(row.episodeNumber).padStart(2, "0")}`;

const episodeHref = (row: EpisodeData) =>
  `/seasons/${row.seasonNumber}/episodes/${row.episodeNumber}`;

const HEADERS = [
  "Episode",
  "Host / Musical Guest",
  "Air Date",
  "Screen Time",
  "Segment Count",
  "Raw PWR Score",
];

export function EpisodeStatsTable({
  data,
  className = "",
}: EpisodeStatsTableProps) {
  const [sortBy, setSortBy] = useState<SortType>("latest");

  if (!data || data.length === 0) {
    return (
      <div className="bg-secondary/80 backdrop-blur-sm border border-[#2C2C2A] p-6 rounded-lg">
        <p className="text-tertiary">No episode data available</p>
      </div>
    );
  }

  const sortedData = [...data].sort((a, b) => {
    const diff =
      a.seasonNumber - b.seasonNumber || a.episodeNumber - b.episodeNumber;
    return sortBy === "latest" ? -diff : diff;
  });

  return (
    <div className={className}>
      <div className="bg-secondary/80 backdrop-blur-sm border border-[#2C2C2A] p-4 sm:p-6 rounded-lg">
        {/* Header */}
        <div className="mb-4 sm:mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h3 className="font-heading text-2xl sm:text-h3 text-white font-bold">
              Episode-by-Episode Performance
            </h3>
            <p className="stat-label mt-2 text-xs uppercase">Season Log</p>
          </div>

          <Select
            aria-label="Sort episodes"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortType)}
          >
            <option value="latest">Latest</option>
            <option value="oldest">Oldest</option>
          </Select>
        </div>

        {/* Phones: one card per episode */}
        <ul className="md:hidden divide-y divide-white/10">
          {sortedData.map((row) => (
            <li key={episodeCode(row)} className="py-4">
              <div className="flex justify-between font-mono text-xs">
                <span className="font-bold text-white">{episodeCode(row)}</span>
                <span className="text-white/50">{formatDate(row.airDate)}</span>
              </div>

              <Link
                href={episodeHref(row)}
                className="mt-1 block font-mono text-sm uppercase text-primary"
              >
                {row.hostMusicalGuest}
              </Link>

              <dl className="mt-3 grid grid-cols-3 gap-2 font-mono">
                {[
                  ["Time", formatScreenTime(row.screenTimeSeconds)],
                  ["Segments", row.segmentCount],
                  ["PWR", row.powerRanking.toFixed(1)],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-[10px] uppercase text-white/50">
                      {label}
                    </dt>
                    <dd
                      className={`text-sm font-bold ${
                        label === "PWR" ? "text-primary" : "text-white"
                      }`}
                    >
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>

        {/* Tablet and up: full table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-secondary/50">
                {HEADERS.map((header, i) => (
                  <th
                    key={header}
                    className={`px-3 lg:px-4 py-3 stat-label text-xs uppercase text-white/60 ${
                      i < 2 ? "text-left" : "text-center"
                    }`}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sortedData.map((row) => (
                <tr
                  key={episodeCode(row)}
                  className="border-b border-secondary/30 hover:bg-secondary/30 transition-colors"
                >
                  <td className="px-3 lg:px-4 py-4 font-mono text-sm font-bold text-white">
                    {episodeCode(row)}
                  </td>
                  <td className="px-3 lg:px-4 py-4">
                    <Link
                      href={episodeHref(row)}
                      className="font-mono text-sm text-primary hover:text-tertiary transition-colors uppercase"
                    >
                      {row.hostMusicalGuest}
                    </Link>
                  </td>
                  <td className="px-3 lg:px-4 py-4 text-center font-mono text-sm text-white/80">
                    {formatDate(row.airDate)}
                  </td>
                  <td className="px-3 lg:px-4 py-4 text-center font-mono text-sm text-white">
                    {formatScreenTime(row.screenTimeSeconds)}
                  </td>
                  <td className="px-3 lg:px-4 py-4 text-center font-mono text-sm text-white">
                    {row.segmentCount}
                  </td>
                  <td className="px-3 lg:px-4 py-4 text-center font-mono text-sm text-primary font-bold">
                    {row.powerRanking.toFixed(1)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}