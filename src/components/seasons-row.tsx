"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { Season } from "@/types/anime-details";
import { cn } from "@/lib/utils";

type Props = {
  currentAnime: {
    id: string;
    name: string;
    poster: string;
    bannerImage?: string;
  };
  seasons: Season[];
};

const SeasonsRow = ({ currentAnime, seasons }: Props) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const items: Season[] = React.useMemo(() => {
    const others = (seasons || []).filter(
      (s) => s.id && String(s.id) !== String(currentAnime.id),
    );
    const currentItem: Season = {
      id: String(currentAnime.id),
      name: currentAnime.name,
      title: "Current",
      poster: currentAnime.poster,
      bannerImage: currentAnime.bannerImage || currentAnime.poster,
      isCurrent: true,
    };
    return [currentItem, ...others];
  }, [currentAnime, seasons]);

  if (items.length <= 1) return null;

  const scrollTrack = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(260, el.clientWidth * 0.78);
    el.scrollBy({
      left: direction === "right" ? distance : -distance,
      behavior: "smooth",
    });
  };

  return (
    <section className="w-full py-6">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-[22px] sm:text-2xl font-bold tracking-tight text-white">
          Seasons
        </h2>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => scrollTrack("left")}
            aria-label="Scroll seasons left"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.08] text-zinc-200 backdrop-blur-md ring-1 ring-white/10 transition hover:bg-white/[0.16] hover:text-white active:scale-95"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollTrack("right")}
            aria-label="Scroll seasons right"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.08] text-zinc-200 backdrop-blur-md ring-1 ring-white/10 transition hover:bg-white/[0.16] hover:text-white active:scale-95"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="no-scrollbar flex gap-3.5 overflow-x-auto snap-x snap-mandatory pb-2 -mx-4 px-4 sm:mx-0 sm:px-0"
      >
        {items.map((item) => {
          const bg = item.bannerImage || item.poster;
          return (
            <Link
              key={item.id}
              href={`${ROUTES.ANIME_DETAILS}/${item.id}`}
              className={cn(
                "group relative aspect-[16/9] w-[68vw] min-w-[225px] max-w-[290px] shrink-0 snap-start overflow-hidden rounded-2xl bg-zinc-900 transition",
                item.isCurrent
                  ? "ring-2 ring-white"
                  : "ring-1 ring-white/10 hover:ring-white/30",
              )}
            >
              {bg && (
                <img
                  src={bg}
                  alt={item.name}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className={cn(
                    "h-full w-full object-cover transition-transform duration-500 group-hover:scale-105",
                    item.isCurrent && "brightness-75",
                  )}
                />
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15" />

              {item.isCurrent && (
                <span className="absolute right-2.5 top-2.5 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-zinc-950 shadow">
                  Now
                </span>
              )}

              <div className="absolute inset-x-3.5 bottom-3">
                <p className="line-clamp-2 text-sm font-bold leading-snug text-white drop-shadow">
                  {item.name}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
};

export default SeasonsRow;
