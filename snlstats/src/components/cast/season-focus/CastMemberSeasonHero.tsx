// src/components/cast/CastMemberSeasonHero.tsx
"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";

interface CastMemberSeasonHeroProps {
  name: string;
  seasonImage?: string;
  castMemberSlug: string;
  seasonNumber: number;
  seasonYears: string; // e.g., "2025-2026"
  joinSeason: number; // e.g., 50
  currentSeasonNumber: number; // e.g., 51
  careerSpan: string; // e.g., "Season 50 - Present"
  episodesPresent: number;
  totalEpisodesInSeason: number;
  screenTimeRanking: number | null;
  segmentRanking: number | null;
  powerRanking: number | null;
  className?: string;
}

// Which season of their career this is (1st, 2nd, ... 11th, ... 21st)
const getSeasonOrdinal = (joinSeason: number, seasonNumber: number): string => {
  const n = seasonNumber - joinSeason + 1;
  const teen = n % 100 >= 11 && n % 100 <= 13;
  const suffix = teen ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th");
  return `${n}${suffix}`;
};

function StatBox({
  label,
  value,
  highlight = false,
  className = "",
}: {
  label: string;
  value: React.ReactNode;
  highlight?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`flex flex-col justify-between gap-2 border border-secondary/50 p-3 sm:p-4 rounded-sm bg-secondary/20 ${className}`}
    >
      <p className="stat-label text-[10px] sm:text-xs uppercase text-white/60">
        {label}
      </p>
      <p
        className={`font-mono text-xl sm:text-2xl font-bold ${
          highlight ? "text-primary" : "text-white"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

export function CastMemberSeasonHero({
  name,
  seasonImage,
  castMemberSlug,
  seasonNumber,
  seasonYears,
  joinSeason,
  currentSeasonNumber,
  careerSpan,
  episodesPresent,
  totalEpisodesInSeason,
  screenTimeRanking,
  segmentRanking,
  powerRanking,
  className = "",
}: CastMemberSeasonHeroProps) {
  return (
    <div
      className={`relative w-full bg-neutral py-8 md:py-12 lg:py-16 ${className}`}
    >
      <div className="max-w-6xl mx-auto px-4 md:px-8">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          {/* Image: capped and centered until it sits beside the info */}
          {seasonImage && (
            <div className="shrink-0 w-full max-w-[28rem] mx-auto lg:mx-0 lg:w-96">
              <div className="relative w-full aspect-[4/3] border border-secondary rounded-sm overflow-hidden bg-secondary/30">
                <Image
                  src={seasonImage}
                  alt={name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 448px) 100vw, 448px"
                  priority
                />
              </div>
            </div>
          )}

          <div className="flex-1 min-w-0 flex flex-col">
            <div className="mb-6">
              <Link
                href={`/cast/${castMemberSlug}`}
                className="text-primary hover:text-tertiary transition-colors text-sm font-mono uppercase mb-4 inline-block"
              >
                ← Back to Career Stats
              </Link>

              <div className="flex flex-wrap gap-3">
                <div className="bg-primary/20 border border-primary px-4 py-2 rounded-sm">
                  <span className="font-mono text-sm font-bold text-primary uppercase">
                    Season {seasonNumber} Profile - {seasonYears}
                  </span>
                </div>
                <div className="bg-secondary/40 border border-secondary/60 px-4 py-2 rounded-sm">
                  <span className="font-mono text-sm font-bold text-tertiary uppercase">
                    {careerSpan}
                  </span>
                </div>
              </div>
            </div>

            <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-tertiary mb-6 lg:mb-8 leading-tight text-balance">
              {name}
            </h1>

            {/* 6-column grid: a row of two, then a row of three */}
            <div className="grid grid-cols-6 gap-2 sm:gap-4">
              <StatBox
                className="col-span-3"
                label="Career Season"
                value={getSeasonOrdinal(joinSeason, currentSeasonNumber)}
              />
              <StatBox
                className="col-span-3"
                label="Episodes Present"
                value={`${episodesPresent} / ${totalEpisodesInSeason}`}
              />
              <StatBox
                className="col-span-2"
                label="Screen Time Ranking"
                value={`#${screenTimeRanking ?? "—"}`}
                highlight
              />
              <StatBox
                className="col-span-2"
                label="Segment Ranking"
                value={`#${segmentRanking ?? "—"}`}
                highlight
              />
              <StatBox
                className="col-span-2"
                label="Power Ranking"
                value={`#${powerRanking ?? "—"}`}
                highlight
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
