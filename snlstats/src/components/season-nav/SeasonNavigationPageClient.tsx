// src/components/seasons-nav/SeasonNavigationPageClient.tsx
"use client";

import React, { useState, useMemo } from "react";
import { SeasonCard } from "./SeasonCard";

interface Season {
  id: string;
  seasonNumber: number;
  yearStarted: number;
  yearEnded: number;
  numEpisodes: number;
  heroImageUrl?: string;
  navImageUrl?: string;
  isLive?: boolean;
}

interface SeasonNavigationPageClientProps {
  seasons: Season[];
  currentVersion?: "us" | "uk";
}

type GlobalSortType = "latest" | "oldest";
type VersionType = "us" | "uk";

const SORT_OPTIONS: { value: GlobalSortType; label: string }[] = [
  { value: "latest", label: "Latest First" },
  { value: "oldest", label: "Oldest First" },
];

export function SeasonNavigationPageClient({
  seasons,
  currentVersion = "us",
}: SeasonNavigationPageClientProps) {
  const [globalSort, setGlobalSort] = useState<GlobalSortType>("latest");
  const [version, setVersion] = useState<VersionType>(currentVersion);

  const sortedSeasons = useMemo(
    () =>
      [...seasons].sort((a, b) =>
        globalSort === "latest"
          ? b.seasonNumber - a.seasonNumber
          : a.seasonNumber - b.seasonNumber
      ),
    [seasons, globalSort]
  );

  return (
    <div className="space-y-8">
      {/* Header with Controls */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-secondary/30 pb-6">
        <h1 className="font-heading text-4xl md:text-5xl font-bold text-primary">
          SEASONS
        </h1>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex gap-2">
            {SORT_OPTIONS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => setGlobalSort(value)}
                aria-pressed={globalSort === value}
                className={`px-4 py-2 rounded-sm font-mono text-xs uppercase font-bold transition-colors whitespace-nowrap ${
                  globalSort === value
                    ? "bg-primary text-neutral"
                    : "bg-neutral border border-secondary text-tertiary hover:border-primary"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <select
            value={version}
            onChange={(e) => setVersion(e.target.value as VersionType)}
            aria-label="Show version"
            className="bg-neutral border border-secondary text-tertiary px-4 py-2 rounded-sm font-mono text-xs uppercase font-bold hover:border-primary transition-colors cursor-pointer"
          >
            <option value="us">US VERSION (NBC)</option>
            <option value="uk" disabled>
              UK VERSION (COMING SOON)
            </option>
          </select>
        </div>
      </div>

      {/* Seasons Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sortedSeasons.map((season) => (
          <SeasonCard key={season.id} season={season} />
        ))}
      </div>
    </div>
  );
}