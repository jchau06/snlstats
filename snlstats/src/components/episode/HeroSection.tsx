"use client";

import React from "react";
import { ImageCarousel } from "./ImageCarousel";
import { EpisodeHeader } from "./EpisodeHeader";

interface CastMemberInfo {
  id: string;
  name: string;
  slug: string;
}

interface HeroSectionProps {
  images: string[];
  season: number;
  episode: number;
  airDate: Date;
  host: string;
  musicalGuest: string;
  liveFromNewYorkCast?: CastMemberInfo[];
  backgroundImage?: string;
  className?: string;
}

export function HeroSection({
  images,
  season,
  episode,
  airDate,
  host,
  musicalGuest,
  className = "",
}: HeroSectionProps) {
  return (
    <div
      className={`relative w-full md:aspect-video overflow-hidden rounded-lg ${className}`}
    >
      {/* Phones: its own 16:9 block. md and up: fills the hero. */}
      <div className="relative aspect-video md:aspect-auto md:absolute md:inset-0">
        <ImageCarousel
          images={images}
          alt={`SNL S${season}E${episode}`}
          className="absolute inset-0 w-full h-full"
        />
      </div>

      {/* Only needed where text sits on the image */}
      <div className="hidden md:block absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent z-10 pointer-events-none" />

      <div className="md:absolute md:inset-0 flex flex-col justify-end pointer-events-none">
        <EpisodeHeader
          season={season}
          episode={episode}
          airDate={airDate}
          host={host}
          musicalGuest={musicalGuest}
        />
      </div>
    </div>
  );
}
