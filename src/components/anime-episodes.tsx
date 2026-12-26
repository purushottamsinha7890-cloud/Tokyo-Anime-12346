"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Captions, LayoutGrid, List, Mic, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/constants/routes";
import { useGetAllEpisodes } from "@/query/get-all-episodes";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

type Props = {
  animeId: string;
  activeEpisodeNumber?: number;
  onEpisodeSelect?: (episodeNumber: number) => void;
};

function formatCountdown(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "Airing soon";
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m`;
  return `${Math.max(1, m)}m`;
}

const RANGE_SIZE = 100;

const AnimeEpisodes = ({
  animeId,
  activeEpisodeNumber,
  onEpisodeSelect,
}: Props) => {
  const searchParams = useSearchParams();
  const epParam = Number(searchParams.get("ep") || 0);
  const currentEp = activeEpisodeNumber || (epParam > 0 ? epParam : 1);

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRange, setSelectedRange] = useState<string>("1-100");
  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000));

  const { data, isLoading } = useGetAllEpisodes(animeId);
  const allEpisodes = useMemo(() => data?.episodes || [], [data?.episodes]);
  const nextAiring = data?.nextAiringEpisode || null;

  useEffect(() => {
    if (!nextAiring?.airingAt) return;
    const id = setInterval(() => setNowSec(Math.floor(Date.now() / 1000)), 60_000);
    return () => clearInterval(id);
  }, [nextAiring?.airingAt]);

  const ranges = useMemo(() => {
    if (allEpisodes.length <= RANGE_SIZE) return [];
    const list: string[] = [];
    for (let i = 0; i < allEpisodes.length; i += RANGE_SIZE) {
      const start = i + 1;
      const end = Math.min(i + RANGE_SIZE, allEpisodes.length);
      list.push(`${start}-${end}`);
    }
    return list;
  }, [allEpisodes.length]);

  useEffect(() => {
    if (!ranges.length) return;
    const idx = Math.max(0, Math.floor((currentEp - 1) / RANGE_SIZE));
    setSelectedRange(ranges[idx] || ranges[0]);
  }, [ranges, currentEp]);

  const visibleEpisodes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      return allEpisodes.filter(
        (ep) =>
          String(ep.number).includes(q) ||
          ep.title.toLowerCase().includes(q),
      );
    }
    if (!ranges.length) return allEpisodes;
    const [start, end] = selectedRange.split("-").map(Number);
    if (!start || !end) return allEpisodes;
    return allEpisodes.filter((ep) => ep.number >= start && ep.number <= end);
  }, [allEpisodes, ranges.length, searchQuery, selectedRange]);

  const remainingSec = nextAiring
    ? nextAiring.airingAt
      ? nextAiring.airingAt - nowSec
      : nextAiring.timeUntilAiring
    : 0;

  return (
    <section className="w-full rounded-3xl bg-zinc-900/55 p-4 sm:p-6 ring-1 ring-white/[0.07] backdrop-blur-md">
      {/* Header row */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[22px] sm:text-2xl font-bold tracking-tight text-white">
            Episodes
          </h2>
          <p className="mt-0.5 text-xs sm:text-sm font-medium text-zinc-400">
            {isLoading ? "Loading..." : `${allEpisodes.length} total`}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-2xl bg-black/35 p-1 ring-1 ring-white/[0.08]">
          <button
            type="button"
            onClick={() => setViewMode("list")}
            aria-label="List view"
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-xl transition",
              viewMode === "list"
                ? "bg-white/15 text-white"
                : "text-zinc-400 hover:text-white",
            )}
          >
            <List className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            aria-label="Grid view"
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-xl transition",
              viewMode === "grid"
                ? "bg-white/15 text-white"
                : "text-zinc-400 hover:text-white",
            )}
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Search + Range row */}
      <div className="mt-4 flex items-center gap-2.5">
        <div className="relative flex-1 min-w-0">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Find episode"
            className="h-11 w-full rounded-2xl bg-white/[0.06] pl-10 pr-4 text-sm text-white placeholder:text-zinc-500 ring-1 ring-white/[0.08] outline-none transition focus:bg-white/[0.09] focus:ring-sky-400/50"
          />
        </div>

        {ranges.length > 0 && (
          <Select value={selectedRange} onValueChange={setSelectedRange}>
            <SelectTrigger className="h-11 w-[112px] shrink-0 rounded-2xl border-white/[0.08] bg-white/[0.06] text-sm font-semibold text-white">
              <SelectValue placeholder="Range" />
            </SelectTrigger>
            <SelectContent className="border-white/10 bg-zinc-900 text-white">
              <SelectGroup>
                {ranges.map((range) => (
                  <SelectItem key={range} value={range}>
                    {range.replace("-", "–")}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        )}
      </div>

      {/* Next episode countdown banner */}
      {nextAiring && remainingSec > 0 && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-sky-500/[0.14] px-4 py-3 ring-1 ring-sky-400/20">
          <span className="text-sm font-semibold text-sky-400">
            Next episode
            {nextAiring.episode ? ` #${nextAiring.episode}` : ""}
          </span>
          <span className="text-sm font-bold tabular-nums text-white">
            {formatCountdown(remainingSec)}
          </span>
        </div>
      )}

      {/* Episode items */}
      {isLoading ? (
        <div className="mt-4 grid grid-cols-5 gap-2.5 sm:grid-cols-8 md:grid-cols-10">
          {Array.from({ length: 20 }).map((_, idx) => (
            <div
              key={idx}
              className="h-11 animate-pulse rounded-xl bg-white/[0.06]"
            />
          ))}
        </div>
      ) : !visibleEpisodes.length ? (
        <div className="mt-4 rounded-2xl bg-white/[0.04] py-10 text-center text-sm text-zinc-400">
          No episodes found
        </div>
      ) : viewMode === "grid" ? (
        <div className="mt-4 grid max-h-[340px] grid-cols-5 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-8 md:grid-cols-10">
          {visibleEpisodes.map((episode) => {
            const isActive = episode.number === currentEp;
            return (
              <Link
                key={episode.episodeId || episode.number}
                href={`${ROUTES.WATCH}?anime=${animeId}&ep=${episode.number}`}
                onClick={() => onEpisodeSelect?.(episode.number)}
                title={episode.title || `Episode ${episode.number}`}
                className={cn(
                  "flex h-11 items-center justify-center rounded-xl text-sm font-semibold tabular-nums transition active:scale-95",
                  isActive
                    ? "bg-white text-zinc-950 font-bold shadow-sm"
                    : "bg-white/[0.07] text-zinc-100 hover:bg-white/[0.14]",
                )}
              >
                {episode.number}
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="mt-4 flex max-h-[360px] flex-col gap-2 overflow-y-auto pr-1">
          {visibleEpisodes.map((episode) => {
            const isActive = episode.number === currentEp;
            return (
              <Link
                key={episode.episodeId || episode.number}
                href={`${ROUTES.WATCH}?anime=${animeId}&ep=${episode.number}`}
                onClick={() => onEpisodeSelect?.(episode.number)}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm transition",
                  isActive
                    ? "bg-white text-zinc-950 font-bold"
                    : "bg-white/[0.05] text-zinc-200 hover:bg-white/[0.11]",
                )}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="shrink-0 font-bold tabular-nums">
                    Ep {episode.number}
                  </span>
                  {episode.title &&
                    episode.title !== `Episode ${episode.number}` && (
                      <span
                        className={cn(
                          "truncate text-xs sm:text-sm font-normal",
                          isActive ? "text-zinc-700" : "text-zinc-400",
                        )}
                      >
                        {episode.title}
                      </span>
                    )}
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {episode.hasSub && (
                    <Captions
                      className={cn(
                        "h-4 w-4",
                        isActive ? "text-zinc-900" : "text-zinc-400",
                      )}
                    />
                  )}
                  {episode.hasDub && (
                    <Mic
                      className={cn(
                        "h-4 w-4",
                        isActive ? "text-zinc-900" : "text-zinc-400",
                      )}
                    />
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default AnimeEpisodes;
