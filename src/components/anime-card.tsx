"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Layers, Film } from "lucide-react";

import { cn, formatSecondsToMMSS } from "@/lib/utils";
import { WatchHistory } from "@/hooks/use-get-bookmark";

type Props = {
  className?: string;
  posterClassName?: string;
  poster: string;
  title: string;
  episodeCard?: boolean;
  episodes?: number | null;
  duration?: number | null;
  score?: number | null;
  format?: string | null;
  year?: number | null;
  subTitle?: string;
  displayDetails?: boolean;
  variant?: "sm" | "lg";
  href?: string;
  showGenre?: boolean;
  rank?: number;
  watchDetail?: WatchHistory | null;
};

const AnimeCard = ({
  displayDetails = true,
  variant = "sm",
  poster,
  title,
  episodes,
  duration,
  format,
  year,
  subTitle,
  href = "#",
  rank,
  watchDetail,
  className,
  posterClassName,
}: Props) => {
  const [imgError, setImgError] = useState(false);

  const safeCurrent =
    typeof watchDetail?.current === "number" ? watchDetail.current : 0;
  const safeTotal =
    typeof watchDetail?.timestamp === "number" && watchDetail.timestamp > 0
      ? watchDetail.timestamp
      : 0;
  const percentage =
    safeTotal > 0 ? Math.min(100, Math.max(0, (safeCurrent / safeTotal) * 100)) : 0;

  const metaParts: string[] = [];
  if (watchDetail) {
    metaParts.push(`Ep ${watchDetail.episodeNumber}`);
    if (safeTotal > 0) {
      metaParts.push(
        `${formatSecondsToMMSS(safeCurrent)} / ${formatSecondsToMMSS(safeTotal)}`,
      );
    }
  } else if (subTitle) {
    metaParts.push(subTitle);
  } else {
    if (format) metaParts.push(format.replace(/_/g, " "));
    if (duration && duration > 0) metaParts.push(`${duration}m`);
    else if (year) metaParts.push(String(year));
  }

  return (
    <Link
      href={href}
      className={cn(
        "group block w-full focus:outline-none",
        variant === "lg" && "w-[11rem] sm:w-[13rem] md:w-[16rem] lg:w-[17.5rem] shrink-0",
        className,
      )}
    >
      <div
        className={cn(
          "relative w-full aspect-[2/3] overflow-hidden rounded-2xl bg-zinc-900 ring-1 ring-white/5 transition-transform duration-300 group-hover:ring-white/20",
          posterClassName,
        )}
      >
        {poster && !imgError ? (
          <img
            src={poster}
            alt={title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-zinc-800 via-zinc-900 to-zinc-950 p-4 text-center">
            <Film className="h-7 w-7 text-zinc-600" />
            <span className="line-clamp-2 text-xs font-medium text-zinc-400">
              {title}
            </span>
          </div>
        )}

        {/* Subtle bottom scrim only for badge/progress contrast */}
        {(episodes || watchDetail || rank) && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
        )}

        {typeof rank === "number" && (
          <span
            aria-label={`Rank ${rank}`}
            className="pointer-events-none absolute top-2 left-2.5 flex h-7 min-w-7 items-center justify-center rounded-full bg-black/65 px-2 text-xs font-extrabold tabular-nums text-sky-400 backdrop-blur-md ring-1 ring-white/10"
          >
            #{rank}
          </span>
        )}

        {displayDetails && !!episodes && !watchDetail && (
          <div className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-lg bg-black/65 px-2 py-1 text-[11px] font-semibold leading-none text-white backdrop-blur-md ring-1 ring-white/10">
            <Layers className="h-3 w-3 text-zinc-200" />
            <span className="tabular-nums">{episodes}</span>
          </div>
        )}

        {watchDetail && (
          <>
            <div className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-lg bg-black/70 px-2 py-1 text-[11px] font-semibold leading-none text-white backdrop-blur-md ring-1 ring-white/10">
              <span>Ep {watchDetail.episodeNumber}</span>
            </div>
            {safeTotal > 0 && (
              <div className="absolute inset-x-0 bottom-0 h-1 bg-white/15">
                <div
                  className="h-full bg-sky-400 transition-all"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            )}
          </>
        )}
      </div>

      {displayDetails && (
        <div className="mt-2.5 px-0.5">
          <h3 className="line-clamp-2 text-[13.5px] sm:text-sm font-semibold leading-snug text-white transition-colors group-hover:text-sky-400">
            {title}
          </h3>
          {metaParts.length > 0 && (
            <p className="mt-1 truncate text-[12px] font-medium text-zinc-400">
              {metaParts.join(" · ")}
            </p>
          )}
        </div>
      )}
    </Link>
  );
};

export default AnimeCard;
