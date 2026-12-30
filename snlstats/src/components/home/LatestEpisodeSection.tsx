import { prisma } from "@/src/lib/prisma";
import Image from "next/image";

const normalize = (name?: string | null) => name?.trim().toLowerCase() ?? "";

// Step the size down for long names so they don't wrap awkwardly
const titleSize = (name: string) => {
  if (name.length <= 16) return "text-4xl md:text-5xl lg:text-6xl";
  if (name.length <= 28) return "text-3xl md:text-4xl lg:text-5xl";
  return "text-2xl md:text-3xl lg:text-4xl";
};

export async function LatestEpisodeSection() {
  // Get the most recent episode by airDate
  const latestEpisode = await prisma.episode.findFirst({
    orderBy: { airDate: "desc" },
    select: {
      season: { select: { seasonNumber: true } },
      episodeNumber: true,
      airDate: true,
      host: true,
      musicalGuest: true,
      imageUrls: true,
    },
  });

  if (!latestEpisode?.imageUrls?.length) {
    return (
      <div className="border border-secondary/30 rounded-lg bg-secondary/20 p-8 text-center">
        <p className="text-[#8A8885]">No episodes available</p>
      </div>
    );
  }

  const { host, musicalGuest, imageUrls, episodeNumber } = latestEpisode;
  const { seasonNumber } = latestEpisode.season;
  const hostName = host?.trim() || "TBA";
  const isDoubleDuty = !!normalize(host) && normalize(host) === normalize(musicalGuest);

  const formattedDate = latestEpisode.airDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC", // keeps a date-only value from shifting back a day
  });

  return (
    <div className="relative w-full">
      <div className="mb-4">
        <span className="inline-block bg-primary/10 border border-primary px-3 py-1 rounded-full text-primary font-mono font-bold text-xs uppercase">
          Latest Episode
        </span>
      </div>

      <div className="border border-secondary/30 rounded-lg overflow-hidden bg-secondary/20 backdrop-blur-sm">
        <div className="flex flex-col md:flex-row">
          {/* Image: blurred copy fills the frame, sharp copy is never cropped */}
          <div className="relative w-full md:w-3/5 aspect-video md:aspect-auto md:min-h-[26rem] overflow-hidden bg-black">
            <Image
              src={imageUrls[0]}
              alt=""
              aria-hidden
              fill
              className="object-cover scale-110 blur-2xl opacity-50"
              sizes="(max-width: 768px) 100vw, 60vw"
            />
            <Image
              src={imageUrls[0]}
              alt={`${hostName} episode bumper`}
              fill
              className="object-contain"
              sizes="(max-width: 768px) 100vw, 60vw"
              priority
            />
          </div>

          <div className="w-full md:w-2/5 p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
            <p className="mb-6 text-primary font-mono font-bold text-xl lg:text-2xl uppercase tracking-wide">
              Season {seasonNumber}, Episode {episodeNumber}
            </p>

            <p className="mb-1 text-[#8A8885] font-mono text-xs uppercase">
              {isDoubleDuty ? "Host & Musical Guest" : "Host"}
            </p>
            <h2
              className={`mb-6 font-heading font-bold uppercase text-white leading-tight text-balance break-words ${titleSize(hostName)}`}
            >
              {hostName}
            </h2>

            <dl className="space-y-3 mb-6">
              {!isDoubleDuty && (
                <div>
                  <dt className="text-[#8A8885] font-mono text-xs uppercase mb-1">Musical Guest</dt>
                  <dd className="text-tertiary font-sans text-base sm:text-lg">
                    {musicalGuest || "TBA"}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-[#8A8885] font-mono text-xs uppercase mb-1">Aired</dt>
                <dd className="text-tertiary font-sans text-base sm:text-lg">{formattedDate}</dd>
              </div>
            </dl>

            <a
              href={`/seasons/${seasonNumber}/episodes/${episodeNumber}`}
              className="inline-flex items-center gap-2 w-fit text-primary hover:text-tertiary transition-colors duration-base font-mono font-bold text-sm uppercase"
            >
              View Details
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}