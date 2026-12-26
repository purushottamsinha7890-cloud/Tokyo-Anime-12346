"use client";

import React, { useState, useEffect, Suspense } from "react";
import parse from "html-react-parser";
import Container from "@/components/container";
import AnimeCard from "@/components/anime-card";
import WatchButton from "@/components/watch-button";
import { IAnime } from "@/types/anime";
import AnimeCarousel from "@/components/anime-carousel";
import AnimeEpisodes from "@/components/anime-episodes";
import SeasonsRow from "@/components/seasons-row";
import CastCharactersRow from "@/components/cast-characters-row";
import LocalDiscussion from "@/components/local-discussion";
import { ROUTES } from "@/constants/routes";
import WatchTrailer from "@/components/watch-trailer";
import Select, { ISelectOptions } from "@/components/common/select";
import {
  Ban,
  BookmarkCheck,
  CheckCheck,
  Hand,
  Heart,
  Trash2,
  TvMinimalPlay,
} from "lucide-react";
import { useParams } from "next/navigation";
import { useGetAnimeDetails } from "@/query/get-anime-details";
import Loading from "@/app/loading";
import { toast } from "sonner";
import {
  getLibraryEntry,
  LibraryStatus,
  removeFromLibrary,
  saveToLibrary,
  subscribeLibrary,
} from "@/lib/library";

const SelectOptions: ISelectOptions[] = [
  {
    value: "plan to watch",
    label: "Plan to Watch",
    icon: BookmarkCheck,
  },
  {
    value: "watching",
    label: "Watching",
    icon: TvMinimalPlay,
  },
  {
    value: "completed",
    label: "Completed",
    icon: CheckCheck,
  },
  {
    value: "on hold",
    label: "On Hold",
    icon: Hand,
  },
  {
    value: "dropped",
    label: "Dropped",
    icon: Ban,
  },
];

const Page = () => {
  const { slug } = useParams();
  const animeId = String(slug || "");
  const { data: anime, isLoading } = useGetAnimeDetails(animeId);
  const [selected, setSelected] = useState<string>("");

  useEffect(() => {
    const sync = () => {
      const entry = getLibraryEntry(animeId);
      setSelected(entry?.status || "");
    };
    sync();
    return subscribeLibrary(sync);
  }, [animeId]);

  const handleSelect = (value: string) => {
    if (!anime) return;
    const status = value as LibraryStatus;
    setSelected(status);
    saveToLibrary({
      id: animeId,
      title: anime.anime.info.name,
      poster: anime.anime.info.poster,
      format: anime.anime.info.stats.type || null,
      episodes:
        anime.anime.info.stats.episodes?.sub ||
        anime.anime.info.stats.episodes?.dub ||
        null,
      duration: anime.anime.info.stats.duration
        ? parseInt(String(anime.anime.info.stats.duration), 10) || null
        : null,
      status,
    });
    toast.success("Saved to your Library");
  };

  const handleRemove = () => {
    removeFromLibrary(animeId);
    setSelected("");
    toast.success("Removed from your Library");
  };

  return isLoading || !anime ? (
    <Loading />
  ) : (
    <div className="min-h-screen w-full bg-[#09090b] pb-32 overflow-x-clip">
      <div className="relative h-[34vh] md:h-[44vh] w-full overflow-hidden">
        <img
          src={anime.anime.info.bannerImage || anime.anime.info.poster}
          alt={anime.anime.info.name}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
        <WatchTrailer
          videoHref={anime.anime.info.promotionalVideos[0]?.source}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/55 to-[#09090b]/30" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09090b]/85 via-transparent to-transparent" />
      </div>

      <Container className="relative z-10 space-y-6 pb-8">
        {/* Hero header block */}
        <div className="-mt-24 md:-mt-36 flex flex-col gap-6 md:flex-row md:items-end md:gap-12">
          <AnimeCard
            title={anime.anime.info.name}
            poster={anime.anime.info.poster}
            href={`${ROUTES.ANIME_DETAILS}/${anime.anime.info.id}`}
            displayDetails={false}
            variant="lg"
            className="shrink-0 shadow-2xl"
          />
          <div className="flex min-w-0 flex-col gap-4 pb-2 md:pb-6">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-zinc-300">
              {anime.anime.info.stats.type && (
                <span className="uppercase tracking-wider text-sky-400">
                  {anime.anime.info.stats.type}
                </span>
              )}
              {anime.anime.info.stats.quality && (
                <span className="rounded border border-white/25 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {anime.anime.info.stats.quality}
                </span>
              )}
              {anime.anime.info.stats.rating && (
                <span className="text-zinc-400">
                  {anime.anime.info.stats.rating}
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight text-white">
              {anime.anime.info.name}
            </h1>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <WatchButton />
              <Select
                placeholder="Add to Library"
                value={selected}
                options={SelectOptions}
                onChange={handleSelect}
                placeholderIcon={Heart}
              />
              {selected && (
                <button
                  type="button"
                  onClick={handleRemove}
                  aria-label="Remove from Library"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.08] text-zinc-300 ring-1 ring-white/10 backdrop-blur-md transition hover:bg-red-500/20 hover:text-red-300 hover:ring-red-400/30"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Synopsis & metadata */}
        <div className="grid grid-cols-1 gap-6 pt-2 md:grid-cols-5 md:gap-10">
          <div className="md:col-span-4 space-y-2.5">
            <div className="text-sm sm:text-base leading-7 text-zinc-300 max-w-3xl">
              {parse(
                anime.anime.info.description || "No description available.",
              )}
            </div>
          </div>
          <div className="md:col-span-1 rounded-2xl bg-zinc-900/50 p-4 ring-1 ring-white/[0.06] h-fit">
            <dl className="grid grid-cols-2 md:grid-cols-1 gap-3 text-xs">
              {anime.anime.moreInfo.aired && (
                <div>
                  <dt className="text-zinc-500">Aired</dt>
                  <dd className="text-zinc-200 font-medium">
                    {anime.anime.moreInfo.aired}
                  </dd>
                </div>
              )}
              {anime.anime.moreInfo.status && (
                <div>
                  <dt className="text-zinc-500">Status</dt>
                  <dd className="text-zinc-200 font-medium">
                    {anime.anime.moreInfo.status}
                  </dd>
                </div>
              )}
              {anime.anime.moreInfo.studios && (
                <div>
                  <dt className="text-zinc-500">Studios</dt>
                  <dd className="text-zinc-200 font-medium">
                    {anime.anime.moreInfo.studios}
                  </dd>
                </div>
              )}
              {anime.anime.moreInfo.genres?.length > 0 && (
                <div className="col-span-2 md:col-span-1">
                  <dt className="text-zinc-500">Genres</dt>
                  <dd className="text-zinc-200 font-medium">
                    {anime.anime.moreInfo.genres.join(", ")}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        {/* Screenshot 3: Episodes grid/list + countdown banner */}
        <Suspense
          fallback={
            <div className="h-64 w-full animate-pulse rounded-3xl bg-zinc-900/50" />
          }
        >
          <AnimeEpisodes animeId={anime.anime.info.id} />
        </Suspense>

        {/* Screenshot 3: Seasons landscape horizontal row */}
        <SeasonsRow
          currentAnime={{
            id: anime.anime.info.id,
            name: anime.anime.info.name,
            poster: anime.anime.info.poster,
            bannerImage: anime.anime.info.bannerImage,
          }}
          seasons={anime.seasons}
        />

        {/* Screenshot 2: Circular Cast & Characters with inset Voice Actor portraits */}
        <CastCharactersRow
          characters={anime.anime.info.charactersVoiceActors}
        />

        {/* Screenshot 2: Login-free Community Discussion */}
        <LocalDiscussion animeId={anime.anime.info.id} episodeNumber={1} />

        {/* Screenshot 2: You Might Also Like horizontal poster shelf */}
        {!!anime.recommendedAnimes.length && (
          <AnimeCarousel
            anime={anime.recommendedAnimes as IAnime[]}
            title="You Might Also Like"
          />
        )}
      </Container>
    </div>
  );
};

export default Page;
