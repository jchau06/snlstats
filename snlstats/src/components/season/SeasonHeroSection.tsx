"use client";

import React from "react";

interface SeasonHeroSectionProps {
  seasonNumber: number;
  yearStarted: number;
  yearEnded: number;
  numEpisodes: number;
  numCastMembers: number;
  avgViewership?: string;
  heroImageUrl: string;
  isLive?: boolean;
  className?: string;
}

export function SeasonHeroSection({
  seasonNumber,
  yearStarted,
  yearEnded,
  numEpisodes,
  numCastMembers,
  avgViewership,
  heroImageUrl,
  isLive = false,
  className = "",
}: SeasonHeroSectionProps) {
  const stats = [
    { label: "Episodes", value: numEpisodes },
    { label: "Cast Members", value: numCastMembers },
    ...(avgViewership
      ? [{ label: "Avg Viewership", value: avgViewership }]
      : []),
  ];

  return (
    <div
      className={`relative w-full min-h-[18rem] md:h-[32rem] overflow-hidden rounded-lg bg-cover bg-center ${className}`}
      style={{ backgroundImage: `url(${heroImageUrl})` }}
    >
      {/* Darkens only the lower half and left corner, keeping faces clear */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-tr from-black/70 via-transparent to-transparent pointer-events-none" />

      <div className="absolute inset-0 flex flex-col items-start justify-end p-4 sm:p-6 lg:p-10">
        {isLive && (
          <div className="mb-3 flex items-center gap-2 rounded-full border border-primary/60 bg-black/70 px-3 py-1.5 backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-primary opacity-40 animate-ping motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-primary">
              Live Season
            </span>
          </div>
        )}

        <h1 className="font-heading text-4xl sm:text-5xl lg:text-7xl font-bold uppercase leading-none text-white">
          Season <span className="text-primary">{seasonNumber}</span>
        </h1>

        <p className="mt-2 font-mono text-xs sm:text-sm tracking-[0.18em] text-white/70">
          {yearStarted} – {yearEnded}
        </p>

        <dl className="mt-4 flex flex-wrap divide-x divide-white/20 border-t border-white/20 pt-3">
          {stats.map(({ label, value }) => (
            <div key={label} className="px-4 sm:px-6 first:pl-0">
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/60">
                {label}
              </dt>
              <dd className="font-mono text-xl sm:text-2xl font-bold text-white">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}