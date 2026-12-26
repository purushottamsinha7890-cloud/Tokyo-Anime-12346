"use client";

import React, { useRef } from "react";
import { ChevronLeft, ChevronRight, User } from "lucide-react";
import { CharactersVoiceActor } from "@/types/anime-details";

type Props = {
  characters: CharactersVoiceActor[];
};

const CastCharactersRow = ({ characters }: Props) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (!characters?.length) return null;

  const scrollTrack = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(240, el.clientWidth * 0.78);
    el.scrollBy({
      left: direction === "right" ? distance : -distance,
      behavior: "smooth",
    });
  };

  return (
    <section className="w-full py-6">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1.5">
          <h2 className="text-[22px] sm:text-2xl font-bold tracking-tight text-white">
            Cast &amp; Characters
          </h2>
          <ChevronRight className="h-5 w-5 text-zinc-400" />
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => scrollTrack("left")}
            aria-label="Scroll cast left"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.08] text-zinc-200 backdrop-blur-md ring-1 ring-white/10 transition hover:bg-white/[0.16] hover:text-white active:scale-95"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollTrack("right")}
            aria-label="Scroll cast right"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.08] text-zinc-200 backdrop-blur-md ring-1 ring-white/10 transition hover:bg-white/[0.16] hover:text-white active:scale-95"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="no-scrollbar flex gap-5 overflow-x-auto snap-x snap-mandatory pb-2 -mx-4 px-4 sm:mx-0 sm:px-0"
      >
        {characters.slice(0, 24).map((entry, idx) => {
          const char = entry.character;
          const va = entry.voiceActor;
          const hasVa =
            va && va.name && va.name !== "Unknown" && Boolean(va.poster);

          return (
            <div
              key={`${char.id || char.name}-${idx}`}
              className="flex w-[112px] sm:w-[126px] shrink-0 snap-start flex-col items-center text-center"
            >
              <div className="relative h-24 w-24 sm:h-28 sm:w-28">
                <div className="h-full w-full overflow-hidden rounded-full bg-zinc-800 ring-2 ring-white/10">
                  {char.poster ? (
                    <img
                      src={char.poster}
                      alt={char.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-zinc-500">
                      <User className="h-8 w-8" />
                    </div>
                  )}
                </div>

                {hasVa && (
                  <div
                    title={va.name}
                    className="absolute -bottom-0.5 -right-0.5 h-9 w-9 sm:h-10 sm:w-10 overflow-hidden rounded-full bg-zinc-800 ring-[3px] ring-[#09090b]"
                  >
                    <img
                      src={va.poster}
                      alt={va.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                )}
              </div>

              <p className="mt-3 line-clamp-1 w-full text-sm font-bold text-white">
                {char.name}
              </p>
              <p className="mt-0.5 line-clamp-1 w-full text-xs text-zinc-400">
                {va?.name && va.name !== "Unknown" ? va.name : char.cast || ""}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default CastCharactersRow;
