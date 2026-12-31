"use client";

import React from "react";

interface EpisodeHeaderProps {
  season: number;
  episode: number;
  airDate: Date;
  host: string;
  musicalGuest: string;
  className?: string;
}

export function EpisodeHeader({
  season,
  episode,
  airDate,
  host,
  musicalGuest,
  className = "",
}: EpisodeHeaderProps) {
  const formattedDate = airDate.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC", // keeps a date-only value from shifting back a day
  });

  // Ignores the "TBD" placeholder so two unknowns never count as a match
  const hostKey = host.trim().toLowerCase();
  const isDoubleDuty =
    !!hostKey &&
    hostKey !== "tbd" &&
    hostKey === musicalGuest.trim().toLowerCase();

  const credits = isDoubleDuty
    ? [["Host & Musical Guest", host]]
    : [
        ["Host", host],
        ["Music", musicalGuest],
      ];

  return (
    <div
      className={`relative z-20 px-1 pt-4 md:px-8 md:pt-0 md:pb-8 lg:px-12 lg:pb-12 ${className}`}
    >
      <span className="text-white/70 md:text-white font-mono font-bold text-xs md:text-sm">
        AIRED: {formattedDate}
      </span>

      <h1 className="font-heading text-2xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-tertiary mt-1 mb-3 md:mt-3 md:mb-4 lg:mb-8 leading-tight">
        SEASON {season}, EPISODE {episode}
      </h1>

      {/* Phones: side by side. md and up: stacked. */}
      <dl className="grid grid-cols-2 gap-3 md:flex md:flex-col md:gap-4 lg:gap-6">
        {credits.map(([label, name]) => (
          <div
            key={label}
            className={`flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2 md:gap-3 ${
              isDoubleDuty ? "col-span-2" : ""
            }`}
          >
            <dt className="stat-label uppercase text-xs md:text-sm lg:text-base whitespace-nowrap">
              {label}:
            </dt>
            <dd className="font-sans text-base md:text-xl lg:text-2xl font-bold text-primary uppercase break-words">
              {name}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}