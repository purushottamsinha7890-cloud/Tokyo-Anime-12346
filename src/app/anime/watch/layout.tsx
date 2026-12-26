"use client";

import Loading from "@/app/loading";
import parse from "html-react-parser";
import { ROUTES } from "@/constants/routes";
import Container from "@/components/container";
import AnimeCard from "@/components/anime-card";
import { useAnimeStore } from "@/store/anime-store";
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
import { useRouter, useSearchParams } from "next/navigation";
import { useGetAnimeDetails } from "@/query/get-anime-details";
import React, { ReactNode, Suspense, useEffect, useMemo, useState } from "react";
import AnimeCarousel from "@/components/anime-carousel";
import AnimeEpisodes from "@/components/anime-episodes";
import SeasonsRow from "@/components/seasons-row";
import CastCharactersRow from "@/components/cast-characters-row";
import LocalDiscussion from "@/components/local-discussion";
import { IAnime } from "@/types/anime";
import { toast } from "sonner";
import { useGetAllEpisodes } from "@/query/get-all-episodes";
import {
  getLibraryEntry,
  LibraryStatus,
  removeFromLibrary,
  saveToLibrary,
  subscribeLibrary,
} from "@/lib/library";

type Props = {
  children: ReactNode;
};

const SelectOptions: ISelectOptions[] = [
  { label: "Watching", value: "watching", icon: TvMinimalPlay },
  { label: "Plan to watch", value: "plan to watch", icon: BookmarkCheck },
  { label: "On Hold", value: "on hold", icon: Hand },
  { label: "Completed", value: "completed", icon: CheckCheck },
  { label: "Dropped", value: "dropped", icon: Ban },
];

const WatchLayoutContent = (props: Props) => {
  const searchParams = useSearchParams();
  const { setAnime, setSelectedEpisode } = useAnimeStore();
  const router = useRouter();

  const currentAnimeId = useMemo(
    () => searchParams.get("anime"),
    [searchParams],
  );
  const episodeId = searchParams.get("episode");
  const epNumberParam = searchParams.get("ep");
  const currentEpNum = epNumberParam ? Number(epNumberParam) : 1;

  const [animeId, setAnimeId] = useState<string | null>(currentAnimeId);
  const [selected, setSelected] = useState<string>("");

  useEffect(() => {
    if (currentAnimeId !== animeId) {
      setAnimeId(currentAnimeId);
    }
  }, [currentAnimeId, animeId]);

  const { data: anime, isLoading } = useGetAnimeDetails(animeId as string);
  const { data: episodes } = useGetAllEpisodes(animeId as string);

  useEffect(() => {
    if (anime) {
      setAnime(anime);
    }
  }, [anime, setAnime]);

  useEffect(() => {
    if (!animeId && typeof window !== "undefined") {
      router.push(ROUTES.HOME);
    }
  }, [animeId, router]);

  useEffect(() => {
    if (!animeId) return;
    const sync = () => {
      const entry = getLibraryEntry(animeId);
      setSelected(entry?.status || "");
    };
    sync();
    return subscribeLibrary(sync);
  }, [animeId]);

  // Auto-resolve episode ID if only episode number (ep) is in query or if no episode parameter exists
  useEffect(() => {
    if (episodes?.episodes?.length) {
      if (episodeId) {
        setSelectedEpisode(episodeId);
      } else {
        const epNum = epNumberParam ? Number(epNumberParam) : 1;
        const matchedEp =
          episodes.episodes.find((e) => e.number === epNum) ||
          episodes.episodes[0];
        if (matchedEp?.episodeId) {
          setSelectedEpisode(matchedEp.episodeId);
          if (typeof window !== "undefined") {
            const url = new URL(window.location.href);
            url.searchParams.set("episode", matchedEp.episodeId);
            window.history.replaceState({}, "", url.toString());
          }
        }
      }
    }
  }, [episodes, episodeId, epNumberParam, setSelectedEpisode]);

  const handleSelect = (value: string) => {
    if (!animeId || !anime?.anime.info.name || !anime?.anime.info.poster) return;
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
    if (!animeId) return;
    removeFromLibrary(animeId);
    setSelected("");
    toast.success("Removed from your Library");
  };

  if (isLoading) return <Loading />;

  return (
    anime?.anime.info && (
      <div className="min-h-screen bg-[#09090b] overflow-x-clip">
        <Container className="pt-20 sm:pt-24 space-y-6 pb-20">
          {/* Video player */}
          <div className="w-full">{props.children}</div>

          {/* Anime header & login-free Library action */}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <div className="w-24 sm:w-32 shrink-0">
              <AnimeCard
                title={anime.anime.info.name}
                poster={anime.anime.info.poster}
                displayDetails={false}
                href={`${ROUTES.ANIME_DETAILS}/${anime.anime.info.id}`}
              />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {anime.anime.info.name}
                <span className="ml-2 text-base font-medium text-sky-400">
                  Ep {currentEpNum}
                </span>
              </h1>
              <div className="flex flex-wrap items-center gap-2.5">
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
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.08] text-zinc-300 ring-1 ring-white/10 transition hover:bg-red-500/20 hover:text-red-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              <div className="line-clamp-3 text-sm leading-relaxed text-zinc-400 max-w-3xl">
                {parse(anime.anime.info.description || "")}
              </div>
            </div>
          </div>

          {/* Screenshot 3: Episodes grid/list + countdown */}
          <AnimeEpisodes
            animeId={animeId as string}
            activeEpisodeNumber={currentEpNum}
          />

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

          {/* Screenshot 2: Cast & Characters with inset Voice Actors */}
          <CastCharactersRow
            characters={anime.anime.info.charactersVoiceActors}
          />

          {/* Screenshot 2: Login-free Community Discussion */}
          <LocalDiscussion
            animeId={animeId as string}
            episodeNumber={currentEpNum}
          />

          {/* Screenshot 2: You Might Also Like */}
          {!!anime.recommendedAnimes.length && (
            <AnimeCarousel
              title="You Might Also Like"
              anime={anime.recommendedAnimes as IAnime[]}
            />
          )}
        </Container>
      </div>
    )
  );
};

export default function Layout({ children }: Props) {
  return (
    <Suspense fallback={<Loading />}>
      <WatchLayoutContent>{children}</WatchLayoutContent>
    </Suspense>
  );
}
