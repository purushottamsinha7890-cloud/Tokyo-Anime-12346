"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Play } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { usePathname } from "next/navigation";
import { getLocalHistory, subscribeLibrary } from "@/lib/library";

const WatchButton = () => {
  const pathName = usePathname();
  const animeId = pathName.split("/")[2];
  const [lastEp, setLastEp] = useState<number | null>(null);

  useEffect(() => {
    const sync = () => {
      const local = getLocalHistory().find((h) => h.animeId === String(animeId));
      if (local && local.episodeNumber > 0) {
        setLastEp(local.episodeNumber);
        return;
      }
      try {
        const stored = localStorage.getItem("watched");
        const arr = stored ? JSON.parse(stored) : [];
        if (Array.isArray(arr)) {
          const match = arr.find(
            (e) => String(e?.anime?.id) === String(animeId),
          );
          const ep = Number(match?.episodes?.[match.episodes.length - 1] ?? 0);
          if (ep > 0) {
            setLastEp(ep);
            return;
          }
        }
      } catch {
        // ignore
      }
      setLastEp(null);
    };
    sync();
    return subscribeLibrary(sync);
  }, [animeId]);

  const href = lastEp
    ? `${ROUTES.WATCH}?anime=${animeId}&ep=${lastEp}`
    : `${ROUTES.WATCH}?anime=${animeId}&ep=1`;

  return (
    <Link
      href={href}
      className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white px-7 text-sm font-bold text-zinc-950 shadow-lg transition hover:bg-zinc-100 active:scale-95"
    >
      <Play className="h-4 w-4 fill-current" />
      <span>{lastEp ? `Resume Ep ${lastEp}` : "Play"}</span>
    </Link>
  );
};

export default WatchButton;
