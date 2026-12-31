"use client";

import React, { useState, useMemo } from "react";
import { SeasonEpisodesSection } from "./SeasonEpisodesSection";
import { Select } from "@/src/components/ui/Select";

interface Episode {
  id: string;
  seasonId: string;
  seasonNumber: number;
  episodeNumber: number;
  airDate: Date;
  host: string;
  musicalGuest: string;
  slug?: string;
  imageUrls?: string[];
}

interface Season {
  id: string;
  seasonNumber: number;
  yearStarted: number;
  yearEnded: number;
  numEpisodes: number;
  heroImageUrl?: string;
  isLive?: boolean;
}

interface EpisodesPageClientProps {
  seasons: Season[];
  episodes: Episode[];
  currentVersion?: "us" | "uk";
}

type GlobalSortType = "latest" | "oldest";
type VersionType = "us" | "uk";

export function EpisodesPageClient({
  seasons,
  episodes,
  currentVersion = "us",
}: EpisodesPageClientProps) {
  const [globalSort, setGlobalSort] = useState<GlobalSortType>("latest");
  const [version, setVersion] = useState<VersionType>(currentVersion);
  const [expandedSeasons, setExpandedSeasons] = useState<Set<string>>(
    new Set(),
  );

  const toggleSeasonExpanded = (seasonId: string) => {
    setExpandedSeasons((prev) => {
      const next = new Set(prev);
      if (next.has(seasonId)) {
        next.delete(seasonId);
      } else {
        next.add(seasonId);
      }
      return next;
    });
  };

  // Group episodes by season
  const episodesBySeasonId = useMemo(() => {
    const grouped = new Map<string, Episode[]>();
    episodes.forEach((ep) => {
      if (!grouped.has(ep.seasonId)) {
        grouped.set(ep.seasonId, []);
      }
      grouped.get(ep.seasonId)!.push(ep);
    });
    return grouped;
  }, [episodes]);

  const sortedSeasons = useMemo(
    () =>
      [...seasons].sort((a, b) =>
        globalSort === "latest"
          ? b.seasonNumber - a.seasonNumber
          : a.seasonNumber - b.seasonNumber,
      ),
    [seasons, globalSort],
  );

  return (
    <div className="space-y-8">
      {/* Header with Controls */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <h1 className="font-heading text-4xl md:text-5xl font-bold text-white">
          EPISODES
        </h1>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex gap-2">
            {(["latest", "oldest"] as const).map((value) => (
              <button
                key={value}
                onClick={() => setGlobalSort(value)}
                className={`px-4 py-2 rounded-sm font-mono text-xs uppercase font-bold transition-colors whitespace-nowrap ${
                  globalSort === value
                    ? "bg-primary text-neutral"
                    : "bg-neutral border border-secondary text-tertiary hover:border-primary"
                }`}
              >
                {value} First
              </button>
            ))}
          </div>

          <Select
            aria-label="Show version"
            value={version}
            onChange={(e) => setVersion(e.target.value as VersionType)}
          >
            <option value="us">US Version (NBC)</option>
            <option value="uk" disabled>
              UK Version (Coming Soon)
            </option>
          </Select>
        </div>
      </div>

      {/* Seasons */}
      <div className="space-y-6">
        {sortedSeasons.map((season) => (
          <SeasonEpisodesSection
            key={season.id}
            season={season}
            episodes={episodesBySeasonId.get(season.id) || []}
            globalSort={globalSort}
            isExpanded={expandedSeasons.has(season.id)}
            onToggleExpanded={() => toggleSeasonExpanded(season.id)}
          />
        ))}
      </div>
    </div>
  );
}
