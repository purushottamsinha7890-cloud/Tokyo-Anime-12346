"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Shuffle, Film } from "lucide-react";
import { api } from "@/lib/api";
import { ROUTES } from "@/constants/routes";
import type { MediaList, PaginatedResponse } from "@/types/miruro-api";

export default function RandomAnimePage() {
  const router = useRouter();
  const [current, setCurrent] = useState<MediaList | null>(null);
  const [picked, setPicked] = useState<MediaList | null>(null);
  const [statusText, setStatusText] = useState("Picking something...");
  const [failed, setFailed] = useState(false);
  const cancelledRef = useRef(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  };

  const runShuffle = useCallback(async () => {
    clearTimers();
    cancelledRef.current = false;
    setFailed(false);
    setPicked(null);
    setStatusText("Picking something...");

    try {
      const randomPage = Math.floor(Math.random() * 4) + 1;
      const [trendRes, popRes] = await Promise.all([
        api.get<PaginatedResponse<MediaList>>("/trending", {
          params: { page: randomPage, per_page: 20 },
        }),
        api.get<PaginatedResponse<MediaList>>("/popular", {
          params: { page: randomPage, per_page: 20 },
        }),
      ]);

      if (cancelledRef.current) return;

      const combined = [
        ...(trendRes.data?.results || []),
        ...(popRes.data?.results || []),
      ].filter(
        (item) =>
          item &&
          !item.isAdult &&
          item.id &&
          (item.coverImage?.extraLarge || item.coverImage?.large),
      );

      if (!combined.length) {
        setFailed(true);
        setStatusText("Could not find an anime");
        return;
      }

      // Deduplicate by id
      const unique = Array.from(
        new Map(combined.map((item) => [item.id, item])).values(),
      );

      // Cycle rapidly through posters, then slow down and land on target
      const winner = unique[Math.floor(Math.random() * unique.length)];
      const steps = Math.min(12, Math.max(8, unique.length));
      const sequence: MediaList[] = [];
      for (let i = 0; i < steps - 1; i++) {
        sequence.push(unique[Math.floor(Math.random() * unique.length)]);
      }
      sequence.push(winner);

      let elapsed = 0;
      sequence.forEach((item, idx) => {
        const delay = idx < 5 ? 110 : idx < 8 ? 170 : 260;
        elapsed += idx === 0 ? 0 : delay;
        const t = setTimeout(() => {
          if (cancelledRef.current) return;
          setCurrent(item);
          if (idx === sequence.length - 1) {
            const title =
              item.title?.english ||
              item.title?.romaji ||
              item.title?.native ||
              "Found one!";
            setPicked(item);
            setStatusText(title);
            const navTimer = setTimeout(() => {
              if (!cancelledRef.current) {
                router.replace(`${ROUTES.ANIME_DETAILS}/${item.id}`);
              }
            }, 650);
            timersRef.current.push(navTimer);
          }
        }, elapsed);
        timersRef.current.push(t);
      });
    } catch {
      if (!cancelledRef.current) {
        setFailed(true);
        setStatusText("Could not load anime list");
      }
    }
  }, [router]);

  useEffect(() => {
    void runShuffle();
    return () => {
      cancelledRef.current = true;
      clearTimers();
    };
  }, [runShuffle]);

  const poster =
    current?.coverImage?.extraLarge || current?.coverImage?.large || "";
  const title =
    current?.title?.english || current?.title?.romaji || "TokyoAnime";

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#09090b] px-6 pb-28 pt-20">
      {/* Subtle warm/cool radial glow inspired by poster ambiance */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_center,rgba(251,146,60,0.12),transparent_48%),radial-gradient(ellipse_at_top,rgba(56,189,248,0.10),transparent_45%)]"
      />

      {poster && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 opacity-20 blur-3xl transition-all duration-300"
          style={{
            backgroundImage: `url(${poster})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
      )}

      <div className="relative z-10 flex flex-col items-center text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sky-400">
          Shuffle
        </p>
        <h1 className="mt-2 max-w-md text-3xl sm:text-4xl font-extrabold tracking-tight text-white line-clamp-2">
          {statusText}
        </h1>

        <div className="relative mt-8 aspect-[2/3] w-56 sm:w-64 overflow-hidden rounded-3xl bg-zinc-900 shadow-[0_24px_80px_rgba(0,0,0,0.75)] ring-1 ring-white/10 transition-transform duration-300">
          {poster ? (
            <img
              key={current?.id || "shuffle"}
              src={poster}
              alt={title}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover animate-in fade-in duration-150"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-800 via-zinc-900 to-zinc-950">
              <Film className="h-10 w-10 text-zinc-600 animate-pulse" />
            </div>
          )}
        </div>

        {(failed || picked) && (
          <button
            type="button"
            onClick={() => void runShuffle()}
            className="mt-8 inline-flex h-11 items-center gap-2 rounded-full bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-md ring-1 ring-white/15 transition hover:bg-white/20 active:scale-95"
          >
            <Shuffle className="h-4 w-4 text-sky-400" />
            {failed ? "Try Again" : "Shuffle Again"}
          </button>
        )}
      </div>
    </div>
  );
}
