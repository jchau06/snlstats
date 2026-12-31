// src/app/seasons/[seasonNumber]/episodes/[ep]/page.tsx
import { prisma } from "@/src/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/src/components/ui/Button";
import { HeroSection } from "@/src/components/episode/HeroSection";
import { LfnyBadge } from "@/src/components/episode/LiveFromNewYorkBadge";
import { PerformanceAnalyticsSection } from "@/src/components/episode/PerformanceAnalyticsSection";

export const revalidate = 3600; // refresh at most once an hour

interface Props {
  params: Promise<{
    seasonNumber: string;
    ep: string;
  }>;
}

export async function generateStaticParams() {
  const episodes = await prisma.episode.findMany({
    include: { season: true },
  });

  return episodes.map((ep) => ({
    seasonNumber: ep.season.seasonNumber.toString(),
    ep: ep.episodeNumber.toString(),
  }));
}

export default async function EpisodePage({ params }: Props) {
  // In Next.js 15+, params is a Promise
  const { seasonNumber, ep } = await params;

  const seasonNum = parseInt(seasonNumber, 10);
  const episodeNum = parseInt(ep, 10);

  if (isNaN(seasonNum) || isNaN(episodeNum)) {
    notFound();
  }

  // Fetch episode with all related data
  const episode = await prisma.episode.findFirst({
    where: {
      episodeNumber: episodeNum,
      season: { seasonNumber: seasonNum },
    },
    include: {
      performances: {
        include: { castMember: true },
        orderBy: { screenTimeSeconds: "desc" },
      },
      liveFromNewYork: true,
    },
  });

  if (!episode) {
    notFound();
  }

  // Only link to a next episode that exists in the database
  const nextEpisode = await prisma.episode.findFirst({
    where: { seasonId: episode.seasonId, episodeNumber: episodeNum + 1 },
    select: { id: true },
  });

  // Get LFNY cast with full details
  const lfnyCastMembers = episode.liveFromNewYork?.castMemberIds
    ? (
        await Promise.all(
          episode.liveFromNewYork.castMemberIds.map((id) =>
            prisma.castMember.findUnique({
              where: { id },
              select: { id: true, name: true, slug: true },
            }),
          ),
        )
      ).filter(
        (member): member is { id: string; name: string; slug: string } =>
          member !== null,
      )
    : [];

  // Transform performance data for charts
  const performanceData = episode.performances.map((perf) => ({
    id: perf.id,
    name: perf.castMember.name,
    slug: perf.castMember.slug,
    headshot: perf.castMember.headshot || undefined,
    screenTimeSeconds: perf.screenTimeSeconds,
    sketchCount: perf.sketchCount,
    powerRanking: Number(perf.powerRanking),
    status: perf.status,
  }));

  return (
    <div className="w-full bg-neutral">
      {/* Hero Section */}
      <div className="px-4 md:px-8 py-8">
        <div className="max-w-6xl mx-auto">
          <Link
            href={`/seasons/${seasonNum}`}
            className="group mb-4 inline-flex items-center gap-2 rounded-full border border-[#2C2C2A] px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#A09E99] hover:border-primary hover:text-primary transition-colors"
          >
            <span className="text-primary transition-transform group-hover:-translate-x-1">
              ←
            </span>
            Season {seasonNum}
          </Link>

          <HeroSection
            images={episode.imageUrls || []}
            season={seasonNum}
            episode={episodeNum}
            airDate={new Date(episode.airDate)}
            host={episode.host || "TBD"}
            musicalGuest={episode.musicalGuest || "TBD"}
            liveFromNewYorkCast={[]}
          />
        </div>
      </div>

      {/* Main Content Container */}
      <div className="px-4 md:px-8 py-4">
        <div className="max-w-6xl mx-auto">
          {/* Live From New York Section */}
          <LfnyBadge liveFromNewYorkCast={lfnyCastMembers} />

          {/* Performance Analytics Section */}
          <PerformanceAnalyticsSection
            data={performanceData}
            seasonNumber={seasonNum}
            episodeNumber={episodeNum}
          />

          {/* Navigation */}
          <div className="flex justify-between items-center pt-8 border-t border-[#2C2C2A]">
            {episodeNum > 1 ? (
              <Link href={`/seasons/${seasonNum}/episodes/${episodeNum - 1}`}>
                <Button variant="outline" size="md">
                  ← Previous episode
                </Button>
              </Link>
            ) : (
              <div />
            )}

            {nextEpisode ? (
              <Link href={`/seasons/${seasonNum}/episodes/${episodeNum + 1}`}>
                <Button variant="outline" size="md">
                  Next episode →
                </Button>
              </Link>
            ) : (
              <div />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
