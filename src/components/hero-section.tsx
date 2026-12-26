"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Play, Info, Layers } from "lucide-react";
import {
  Carousel,
  CarouselApi,
  CarouselContent,
  CarouselItem,
} from "./ui/carousel";
import { ROUTES } from "@/constants/routes";
import { MediaList } from "@/types/miruro-api";
import { cn } from "@/lib/utils";

type IHeroSectionProps = {
  spotlightAnime: MediaList[];
  isDataLoading: boolean;
};

const HeroSection = ({ spotlightAnime, isDataLoading }: IHeroSectionProps) => {
  const [api, setApi] = useState<CarouselApi>();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const slides = (spotlightAnime || []).slice(0, 8);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setSelectedIndex(api.selectedScrollSnap());
    onSelect();
    api.on("select", onSelect);
    api.on("reInit", onSelect);
    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api]);

  useEffect(() => {
    if (!api || slides.length <= 1) return;
    const id = setInterval(() => {
      api.scrollNext();
    }, 7000);
    return () => clearInterval(id);
  }, [api, slides.length]);

  if (isDataLoading || !slides.length) {
    return <LoadingSkeleton />;
  }

  return (
    <section className="relative w-full h-[78vh] sm:h-[82vh] md:h-[86vh] min-h-[540px] max-h-[820px] overflow-hidden bg-[#09090b]">
      <Carousel className="w-full h-full" setApi={setApi} opts={{ loop: true }}>
        <CarouselContent className="ml-0 h-full">
          {slides.map((anime, index) => (
            <CarouselItem key={anime.id || index} className="pl-0 h-full">
              <HeroCarouselItem anime={anime} rank={index + 1} />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      {/* Dot/pill carousel indicators centered above bottom edge */}
      {slides.length > 1 && (
        <div className="absolute bottom-6 sm:bottom-8 inset-x-0 z-30 flex items-center justify-center gap-1.5">
          {slides.map((_, idx) => {
            const active = idx === selectedIndex;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => api?.scrollTo(idx)}
                aria-label={`Go to spotlight ${idx + 1}`}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  active
                    ? "w-6 bg-white"
                    : "w-1.5 bg-white/35 hover:bg-white/60",
                )}
              />
            );
          })}
        </div>
      )}
    </section>
  );
};

const HeroCarouselItem = ({
  anime,
  rank,
}: {
  anime: MediaList;
  rank: number;
}) => {
  const desktopBg =
    anime.bannerImage ||
    anime.coverImage?.extraLarge ||
    anime.coverImage?.large ||
    "";
  const mobileBg =
    anime.coverImage?.extraLarge ||
    anime.coverImage?.large ||
    anime.bannerImage ||
    "";
  const title =
    anime.title?.english ||
    anime.title?.romaji ||
    anime.title?.native ||
    "Untitled";
  const epCount = anime.episodes || anime.nextAiringEpisode?.episode;
  const duration = anime.duration ? `${anime.duration}m` : null;
  const yearLabel = anime.seasonYear
    ? anime.season
      ? `${anime.season.charAt(0) + anime.season.slice(1).toLowerCase()} ${anime.seasonYear}`
      : String(anime.seasonYear)
    : null;

  return (
    <div className="relative w-full h-[78vh] sm:h-[82vh] md:h-[86vh] min-h-[540px] max-h-[820px] overflow-hidden">
      {/* Mobile portrait cover art */}
      {mobileBg && (
        <img
          src={mobileBg}
          alt={title}
          referrerPolicy="no-referrer"
          className="md:hidden absolute inset-0 w-full h-full object-cover object-center"
        />
      )}
      {/* Desktop widescreen banner art */}
      {desktopBg && (
        <img
          src={desktopBg}
          alt={title}
          referrerPolicy="no-referrer"
          className="hidden md:block absolute inset-0 w-full h-full object-cover object-center"
        />
      )}

      {/* Ambient dark scrims matching reference image */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/55 to-black/25" />
      <div className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#09090b]/85 via-[#09090b]/35 to-transparent" />

      {/* Centered-mobile / crisp editorial content block */}
      <div className="relative z-20 h-full max-w-[1440px] mx-auto px-5 sm:px-8 flex flex-col justify-end items-center md:items-start text-center md:text-left pb-16 sm:pb-20">
        <div className="max-w-2xl space-y-4">
          <p className="text-xs sm:text-sm font-bold tracking-[0.14em] uppercase">
            <span className="text-sky-400">SPOTLIGHT #{rank}</span>
            {anime.format && (
              <>
                <span className="mx-2 text-zinc-400">·</span>
                <span className="text-zinc-200">{anime.format}</span>
              </>
            )}
          </p>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-white tracking-tight leading-[1.08] line-clamp-2 text-balance drop-shadow-[0_4px_24px_rgba(0,0,0,0.6)]">
            {title}
          </h1>

          {/* Clean compact metadata row */}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 text-xs sm:text-sm text-zinc-200 tabular-nums">
            <span className="px-2 py-0.5 rounded-md border border-white/30 bg-black/30 text-[11px] font-bold tracking-wide text-white">
              HD
            </span>
            {epCount ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-white/10 backdrop-blur-sm border border-white/10 text-white font-medium">
                <Layers className="w-3.5 h-3.5 text-zinc-300" />
                {epCount} episodes
              </span>
            ) : null}
            {duration && <span className="text-zinc-300">{duration}</span>}
            {yearLabel && (
              <>
                {duration && <span className="text-zinc-500">·</span>}
                <span className="text-zinc-300">{yearLabel}</span>
              </>
            )}
          </div>

          {/* Primary Play + Details CTAs */}
          <div className="flex items-center justify-center md:justify-start gap-3 pt-2">
            <Link
              href={`${ROUTES.WATCH}?anime=${anime.id}&ep=1`}
              className="inline-flex items-center justify-center gap-2.5 h-12 px-7 sm:px-9 rounded-full bg-white hover:bg-zinc-200 text-zinc-950 font-bold text-sm sm:text-base transition-all duration-200 active:scale-[0.97] shadow-[0_8px_28px_rgba(255,255,255,0.16)] whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-zinc-950 text-zinc-950" />
              Play
            </Link>
            <Link
              href={`${ROUTES.ANIME_DETAILS}/${anime.id}`}
              className="inline-flex items-center justify-center gap-2 h-12 px-6 sm:px-8 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/15 text-white font-semibold text-sm sm:text-base transition-all duration-200 active:scale-[0.97] whitespace-nowrap"
            >
              <Info className="w-4 h-4" />
              Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

const LoadingSkeleton = () => (
  <div className="relative w-full h-[78vh] sm:h-[82vh] md:h-[86vh] min-h-[540px] max-h-[820px] bg-zinc-950 animate-pulse flex flex-col justify-end items-center md:items-start px-5 sm:px-8 pb-20">
    <div className="max-w-xl w-full space-y-4 flex flex-col items-center md:items-start">
      <div className="h-4 w-36 rounded bg-zinc-800" />
      <div className="h-12 w-3/4 rounded-xl bg-zinc-800" />
      <div className="h-6 w-56 rounded-lg bg-zinc-800" />
      <div className="flex gap-3 pt-2">
        <div className="h-12 w-32 rounded-full bg-zinc-800" />
        <div className="h-12 w-32 rounded-full bg-zinc-800" />
      </div>
    </div>
  </div>
);

export default HeroSection;
