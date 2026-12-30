"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";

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

interface SeasonCardProps {
  season: Season;
}

export function SeasonCard({ season }: SeasonCardProps) {
  const seasonLink = `/seasons/${season.seasonNumber}`;

  return (
    <Link href={seasonLink} className="group no-underline hover:no-underline">
      <div className="relative overflow-hidden rounded-lg border border-[#2C2C2A] hover:border-primary transition-colors duration-base h-full">
        <div className="relative aspect-video overflow-hidden bg-black">
          {season.navImageUrl ? (
            <Image
              src={season.navImageUrl}
              alt={`Season ${season.seasonNumber}`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-contain group-hover:scale-105 transition-transform duration-base"
              priority={season.isLive}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-secondary to-secondary/50 flex items-center justify-center">
              <span className="text-[#8A8885] text-lg">
                Season {season.seasonNumber}
              </span>
            </div>
          )}

          {/* Live badge: same ping dot as the header */}
          {season.isLive && (
            <div className="absolute top-4 left-4 flex items-center gap-2 rounded-full border border-primary/60 bg-black/70 px-3 py-1.5 backdrop-blur-sm">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-primary opacity-40 animate-ping motion-reduce:animate-none" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
              </span>
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-primary">
                Live Now
              </span>
            </div>
          )}
        </div>

        <div className="p-5">
          <h3 className="relative w-fit pb-1 font-heading text-2xl font-bold text-white group-hover:text-primary transition-colors duration-base">
            Season {season.seasonNumber}
            <span className="absolute bottom-0 left-1/2 h-[2px] w-0 -translate-x-1/2 bg-primary transition-all duration-300 group-hover:w-8" />
          </h3>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-sm text-[#8A8885]">
              {season.yearStarted}-{season.yearEnded}
            </p>
            <span className="font-mono text-xs uppercase font-bold text-tertiary border border-secondary px-3 py-1.5 rounded-sm">
              {season.numEpisodes}{" "}
              {season.numEpisodes === 1 ? "Episode" : "Episodes"}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
