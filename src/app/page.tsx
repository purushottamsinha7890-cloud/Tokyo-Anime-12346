"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useGetSpotlightAnime } from "@/query/get-spotlight-anime";
import { useGetRecentAnime } from "@/query/get-recent-anime";
import { useGetPopularAnime } from "@/query/get-popular-anime";
import { useGetTrendingAnime } from "@/query/get-trending-anime";
import { useGetUpcomingAnime } from "@/query/get-upcoming-anime";

const HeroSection = dynamic(() => import("@/components/hero-section"));
const LatestEpisodesAnime = dynamic(
  () => import("@/components/latest-episodes-section"),
);
const ContinueWatching = dynamic(() => import("@/components/continue-watching"));
const AnimeSections = dynamic(() => import("@/components/anime-sections"));
const AnimeSchedule = dynamic(() => import("@/components/anime-schedule"));

export default function Home() {
  const { data: spotlightList = [], isLoading: isLoadingSpotlight } =
    useGetSpotlightAnime();
  const { isLoading: isLoadingRecent } = useGetRecentAnime(1, 20);
  const { data: popularRes, isLoading: isLoadingPopular } =
    useGetPopularAnime(1, 16);
  const { data: trendingRes, isLoading: isLoadingTrending } =
    useGetTrendingAnime(1, 12);
  const { data: upcomingRes, isLoading: isLoadingUpcoming } =
    useGetUpcomingAnime(1, 16);

  const popularList = popularRes?.results || [];
  const trendingList = (trendingRes?.results || []).slice(0, 10);
  const upcomingList = upcomingRes?.results || [];

  return (
    <div className="relative flex flex-col bg-[#09090b] overflow-x-clip">
      <HeroSection
        spotlightAnime={spotlightList}
        isDataLoading={isLoadingSpotlight}
      />

      {/* Subtle ambient glow matching reference screenshots */}
      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top_left,rgba(56,189,248,0.08),transparent_55%),radial-gradient(ellipse_at_top_right,rgba(251,146,60,0.06),transparent_55%)]"
        />

        <LatestEpisodesAnime loading={isLoadingRecent} />

        <ContinueWatching loading={false} />

        <AnimeSections
          eyebrow="This Week"
          title="Top 10 Trending"
          href="/search?sort=most-watched"
          ranked
          animeList={trendingList}
          loading={isLoadingTrending}
        />

        <AnimeSections
          eyebrow="Fan Favorites"
          title="Most Popular"
          href="/search?sort=score"
          animeList={popularList}
          loading={isLoadingPopular}
        />

        <AnimeSections
          eyebrow="Coming Soon"
          title="Upcoming Anime"
          href="/search?status=not-yet-aired"
          animeList={upcomingList}
          loading={isLoadingUpcoming}
        />

        <AnimeSchedule />
      </div>
    </div>
  );
}
