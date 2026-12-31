"use client";

import React, { useState, useMemo } from "react";
import { EpisodeGrid } from "@/src/components/ui/EpisodeGrid";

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

interface SeasonEpisodesSectionProps {
  season: Season;
  episodes: Episode[];
  globalSort: "latest" | "oldest";
  isExpanded: boolean;
  onToggleExpanded: () => void;
}

type SeasonalSortType = "latest" | "oldest";

export function SeasonEpisodesSection({
  season,
  episodes,
  globalSort,
  isExpanded,
  onToggleExpanded,
}: SeasonEpisodesSectionProps) {
  // null means "follow the page-level sort"
  const [seasonalSort, setSeasonalSort] = useState<SeasonalSortType | null>(
    null,
  );
  const activeSort = seasonalSort ?? globalSort;

  const sortedEpisodes = useMemo(
    () =>
      [...episodes].sort((a, b) =>
        activeSort === "latest"
          ? b.episodeNumber - a.episodeNumber
          : a.episodeNumber - b.episodeNumber,
      ),
    [episodes, activeSort],
  );

  const seasonInfo = (
    <div className="flex items-center gap-4 text-left">
      <div className="flex items-center justify-center w-20 h-20 shrink-0 bg-primary rounded-lg">
        <span className="font-heading text-3xl font-bold text-neutral">
          {season.seasonNumber}
        </span>
      </div>
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <h3 className="font-heading text-h4 text-white font-bold">
            Season {season.seasonNumber}
          </h3>
          {season.isLive && (
            <span className="stat-label text-[10px] uppercase bg-primary text-neutral px-2 py-1 rounded-full font-bold">
              Current Season
            </span>
          )}
        </div>
        <p className="text-tertiary text-sm">
          {season.yearStarted}-{season.yearEnded} · {episodes.length}{" "}
          {episodes.length === 1 ? "Episode" : "Episodes"}
        </p>
      </div>
    </div>
  );

  const arrow = (
    <svg
      className={`w-6 h-6 shrink-0 text-tertiary group-hover:text-primary transition-colors ${
        isExpanded ? "rotate-180" : ""
      }`}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M19 14l-7 7m0 0l-7-7m7 7V3"
      />
    </svg>
  );

  if (!isExpanded) {
    return (
      <div className="border border-[#2C2C2A] rounded-lg overflow-hidden">
        <button
          onClick={onToggleExpanded}
          aria-expanded={false}
          className="w-full bg-secondary/50 hover:bg-secondary/70 transition-colors p-6 flex items-center justify-between gap-4 group"
        >
          {seasonInfo}
          {arrow}
        </button>
      </div>
    );
  }

  return (
    <div className="border border-[#2C2C2A] rounded-lg overflow-hidden">
      <div className="bg-secondary/50 p-6 border-b border-[#2C2C2A]">
        <div className="flex items-center justify-between gap-4 mb-6">
          {seasonInfo}
          <button
            onClick={onToggleExpanded}
            aria-expanded={true}
            aria-label={`Collapse season ${season.seasonNumber}`}
            className="group p-2 hover:bg-secondary/70 rounded-lg transition-colors"
          >
            {arrow}
          </button>
        </div>

        {/* Season-level sort */}
        <div className="flex gap-2">
          {(["latest", "oldest"] as const).map((value) => (
            <button
              key={value}
              onClick={() => setSeasonalSort(value)}
              className={`px-3 py-2 rounded-sm font-mono text-xs uppercase font-bold transition-colors ${
                activeSort === value
                  ? "bg-primary text-neutral"
                  : "bg-neutral border border-secondary text-tertiary hover:border-primary"
              }`}
            >
              {value}
            </button>
          ))}
        </div>
      </div>

      <div className="p-6">
        {sortedEpisodes.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-[#B4B2A9]">No episodes available</p>
          </div>
        ) : (
          <EpisodeGrid episodes={sortedEpisodes} />
        )}
      </div>
    </div>
  );
}
