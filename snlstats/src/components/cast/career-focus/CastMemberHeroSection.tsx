"use client";

import React from "react";
import Image from "next/image";

interface LeadershipBadge {
  category: "screenTime" | "sketches" | "powerRanking";
  seasons: string[];
}

interface CastMemberHeroSectionProps {
  name: string;
  headshot: string;
  status: string;
  joinSeason?: number | null;
  yearJoined: number | null;
  yearLeft: number | null;
  totalSeasons: number;
  totalEpisodes: number;
  leadershipBadges: LeadershipBadge[];
  className?: string;
}

const LEADERSHIP_LABELS: Record<
  LeadershipBadge["category"],
  { full: string; short: string }
> = {
  screenTime: { full: "Screen Time Leader", short: "Screen Leader" },
  sketches: { full: "Sketch Leader", short: "Sketch Leader" },
  powerRanking: { full: "Power Ranking Leader", short: "Power Leader" },
};

function StatBox({
  label,
  shortLabel = label,
  value,
  highlight = false,
}: {
  label: string;
  shortLabel?: string;
  value: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <div className="flex flex-col justify-between gap-2 border border-secondary/50 p-3 sm:p-4 rounded-sm bg-secondary/20">
      <p className="stat-label text-[10px] sm:text-xs uppercase text-white/60">
        <span className="sm:hidden">{shortLabel}</span>
        <span className="hidden sm:inline">{label}</span>
      </p>
      <p
        className={`font-mono font-bold ${
          highlight ? "text-base sm:text-lg text-primary" : "text-xl sm:text-2xl text-white"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

export function CastMemberHeroSection({
  name,
  headshot,
  status,
  joinSeason,
  yearJoined,
  yearLeft,
  totalSeasons,
  totalEpisodes,
  leadershipBadges,
  className = "",
}: CastMemberHeroSectionProps) {
  const tenure = yearJoined
    ? `${yearJoined} - ${yearLeft ?? "Present"}`
    : "Unknown";

  return (
    <div
      className={`relative w-full bg-neutral py-8 md:py-12 lg:py-16 ${className}`}
    >
      <div className="max-w-6xl mx-auto px-4 md:px-8">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          {/* Headshot: capped and centered until it sits beside the info */}
          <div className="shrink-0 w-full max-w-64 sm:max-w-80 mx-auto lg:mx-0 lg:w-80">
            <div className="relative border border-secondary rounded-sm overflow-hidden bg-secondary/30 aspect-square">
              <Image
                src={headshot}
                alt={`${name} headshot`}
                fill
                sizes="(max-width: 640px) 256px, 320px"
                className="object-cover"
                priority
              />
            </div>
          </div>

          <div className="flex-1 min-w-0 flex flex-col">
            {/* Tenure + status */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-4 mb-4 lg:mb-6">
              <span className="stat-label text-xs uppercase font-mono text-primary">
                {tenure}
              </span>

              {status && (
                <div className="flex items-center gap-2 px-3 py-1.5 bg-secondary/30 border border-secondary/50 rounded-sm">
                  <span className="w-2 h-2 bg-primary rounded-full" />
                  <span className="stat-label text-xs uppercase font-mono text-white">
                    {status}
                  </span>
                </div>
              )}

              {joinSeason && (
                <span className="px-3 py-1.5 border border-primary/60 bg-primary/10 rounded-sm font-mono text-xs font-bold uppercase text-primary">
                  Joined S{joinSeason}
                </span>
              )}
            </div>

            <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-tertiary text-center lg:text-left text-balance mb-6 lg:mb-8 leading-tight">
              {name}
            </h1>

            <div className="grid grid-cols-3 gap-2 sm:gap-4">
              <StatBox label="Total Seasons" shortLabel="Seasons" value={totalSeasons} />
              <StatBox label="Total Episodes" shortLabel="Episodes" value={totalEpisodes} />
              <StatBox label="Times Hosted" shortLabel="Hosted" value={0} />

              {leadershipBadges.map((badge) => (
                <StatBox
                  key={badge.category}
                  label={LEADERSHIP_LABELS[badge.category].full}
                  shortLabel={LEADERSHIP_LABELS[badge.category].short}
                  value={badge.seasons.join(", ")}
                  highlight
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}