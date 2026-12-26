"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Bookmark, Clock, Compass, Trash2 } from "lucide-react";
import AnimeCard from "@/components/anime-card";
import { ROUTES } from "@/constants/routes";
import {
  getLibrary,
  getLocalHistory,
  LibraryEntry,
  LibraryStatus,
  LocalWatchProgress,
  removeFromLibrary,
  removeLocalHistory,
  subscribeLibrary,
} from "@/lib/library";
import { cn } from "@/lib/utils";

type TabId = "all" | LibraryStatus | "history";

const TABS: { id: TabId; label: string }[] = [
  { id: "all", label: "All Saved" },
  { id: "watching", label: "Watching" },
  { id: "plan to watch", label: "Plan to Watch" },
  { id: "completed", label: "Completed" },
  { id: "on hold", label: "On Hold" },
  { id: "dropped", label: "Dropped" },
  { id: "history", label: "History" },
];

const STATUS_LABEL: Record<LibraryStatus, string> = {
  watching: "Watching",
  "plan to watch": "Plan to Watch",
  completed: "Completed",
  "on hold": "On Hold",
  dropped: "Dropped",
};

function LibraryContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const tabParam = (searchParams.get("tab") || "all") as TabId;
  const activeTab = TABS.some((t) => t.id === tabParam) ? tabParam : "all";

  const [library, setLibrary] = useState<LibraryEntry[]>([]);
  const [history, setHistory] = useState<LocalWatchProgress[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const sync = () => {
      setLibrary(getLibrary());
      setHistory(getLocalHistory());
      setMounted(true);
    };
    sync();
    return subscribeLibrary(sync);
  }, []);

  const filteredLibrary = useMemo(() => {
    if (activeTab === "all") return library;
    if (activeTab === "history") return [];
    return library.filter((item) => item.status === activeTab);
  }, [library, activeTab]);

  const selectTab = (tab: TabId) => {
    const next = tab === "all" ? ROUTES.LIBRARY : `${ROUTES.LIBRARY}?tab=${encodeURIComponent(tab)}`;
    router.replace(next, { scroll: false });
  };

  return (
    <div className="min-h-screen bg-[#09090b] pt-24 sm:pt-28 pb-32">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="mb-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-sky-400">
            Personal
          </p>
          <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            My Library
          </h1>
          <p className="mt-1.5 text-sm text-zinc-400">
            Saved directly on this device — no login required.
          </p>
        </div>

        {/* Segmented tabs */}
        <div className="no-scrollbar mb-8 flex items-center gap-2 overflow-x-auto pb-1">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const count =
              tab.id === "all"
                ? library.length
                : tab.id === "history"
                  ? history.length
                  : library.filter((e) => e.status === tab.id).length;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => selectTab(tab.id)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition",
                  isActive
                    ? "bg-white text-zinc-950 shadow-sm"
                    : "bg-white/[0.07] text-zinc-300 ring-1 ring-white/10 hover:bg-white/[0.12] hover:text-white",
                )}
              >
                <span>{tab.label}</span>
                {mounted && count > 0 && (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums leading-none",
                      isActive
                        ? "bg-zinc-950/15 text-zinc-900"
                        : "bg-white/10 text-zinc-300",
                    )}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {!mounted ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx}>
                <div className="aspect-[2/3] w-full animate-pulse rounded-2xl bg-zinc-800/80" />
                <div className="mt-2.5 h-4 w-4/5 animate-pulse rounded bg-zinc-800/80" />
              </div>
            ))}
          </div>
        ) : activeTab === "history" ? (
          history.length === 0 ? (
            <EmptyState
              icon={<Clock className="h-7 w-7 text-sky-400" />}
              title="No watch history yet"
              description="Start watching any anime and your progress will show up here automatically."
            />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {history.map((item) => (
                <div key={item.animeId} className="group relative">
                  <AnimeCard
                    title={item.title}
                    poster={item.poster}
                    href={`${ROUTES.WATCH}?anime=${item.animeId}&ep=${item.episodeNumber}`}
                    watchDetail={{
                      id: item.animeId,
                      episodeId: String(item.episodeNumber),
                      episodeNumber: item.episodeNumber,
                      current: item.current,
                      timestamp: item.duration,
                      created: new Date(item.updatedAt).toISOString(),
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => removeLocalHistory(item.animeId)}
                    aria-label={`Remove ${item.title} from history`}
                    className="absolute top-2.5 right-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-zinc-200 backdrop-blur-md ring-1 ring-white/15 opacity-90 sm:opacity-0 transition hover:bg-red-500/80 hover:text-white group-hover:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )
        ) : filteredLibrary.length === 0 ? (
          <EmptyState
            icon={<Bookmark className="h-7 w-7 text-sky-400" />}
            title={
              activeTab === "all"
                ? "Your library is empty"
                : `No anime in ${STATUS_LABEL[activeTab]}`
            }
            description="Open any anime page and tap Add to Library to keep track of what you want to watch."
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {filteredLibrary.map((item) => (
              <div key={item.id} className="group relative">
                <AnimeCard
                  title={item.title}
                  poster={item.poster}
                  format={item.format}
                  episodes={item.episodes}
                  duration={item.duration}
                  subTitle={
                    activeTab === "all" ? STATUS_LABEL[item.status] : undefined
                  }
                  href={`${ROUTES.ANIME_DETAILS}/${item.id}`}
                />
                <button
                  type="button"
                  onClick={() => removeFromLibrary(item.id)}
                  aria-label={`Remove ${item.title} from library`}
                  className="absolute top-2.5 right-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-zinc-200 backdrop-blur-md ring-1 ring-white/15 opacity-90 sm:opacity-0 transition hover:bg-red-500/80 hover:text-white group-hover:opacity-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyState({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl bg-zinc-900/50 px-6 py-20 text-center ring-1 ring-white/[0.06]">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-400/10 ring-1 ring-sky-400/20">
        {icon}
      </div>
      <h2 className="text-xl font-bold text-white">{title}</h2>
      <p className="mt-2 max-w-sm text-sm text-zinc-400">{description}</p>
      <Link
        href="/search?q="
        className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-bold text-zinc-950 transition hover:bg-zinc-100 active:scale-95"
      >
        <Compass className="h-4 w-4" />
        Browse Anime
      </Link>
    </div>
  );
}

export default function LibraryPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#09090b] pt-28 pb-32 px-6">
          <div className="mx-auto max-w-[1440px] h-10 w-48 animate-pulse rounded bg-zinc-800" />
        </div>
      }
    >
      <LibraryContent />
    </Suspense>
  );
}
