"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Clock, Play } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { useGetAnimeSchedule } from "@/query/get-anime-schedule";
import { ROUTES } from "@/constants/routes";

function AnimeSchedule() {
  const currentDate = new Date();
  const baseDays = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
  ];
  const currentDayIndex = currentDate.getDay();
  const daysOfWeek = [
    ...baseDays.slice(currentDayIndex),
    ...baseDays.slice(0, currentDayIndex),
  ];
  const currentDay = daysOfWeek[0];
  const [currentSelectedTab, setCurrentSelectedTab] =
    React.useState<string>(currentDay);

  const selectedDate = useMemo(() => {
    const offset = Math.max(0, daysOfWeek.indexOf(currentSelectedTab));
    const date = new Date(currentDate);
    date.setDate(currentDate.getDate() + offset);
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSelectedTab]);

  const { isLoading, data } = useGetAnimeSchedule(selectedDate);

  function getDateForWeekday(targetDay: string) {
    const offset = Math.max(0, daysOfWeek.indexOf(targetDay));
    const date = new Date(currentDate);
    date.setDate(currentDate.getDate() + offset);
    return date;
  }

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 py-8">
      <div className="mb-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-sky-400">
          Airing This Week
        </p>
        <h2 className="mt-0.5 text-[22px] sm:text-2xl font-bold tracking-tight text-white">
          Release Schedule
        </h2>
      </div>

      <Tabs
        orientation="vertical"
        defaultValue={currentDay}
        onValueChange={(val) => setCurrentSelectedTab(val)}
        value={currentSelectedTab}
        className="flex w-full flex-col gap-5 md:flex-row"
      >
        <TabsList className="no-scrollbar flex h-auto w-full shrink-0 flex-row justify-start gap-1.5 overflow-x-auto rounded-2xl bg-zinc-900/70 p-1.5 ring-1 ring-white/10 md:h-fit md:w-52 md:flex-col">
          {daysOfWeek.map((day) => {
            const dateObj = getDateForWeekday(day);
            const isToday = day === currentDay;

            return (
              <TabsTrigger
                key={day}
                value={day}
                className="flex shrink-0 items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-zinc-400 transition-all hover:bg-white/[0.06] hover:text-white data-[state=active]:bg-sky-400/15 data-[state=active]:text-sky-400 data-[state=active]:shadow-none data-[state=active]:border-b-0 data-[state=active]:ring-1 data-[state=active]:ring-sky-400/30"
              >
                <div className="flex flex-col items-start">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    {day.slice(0, 3)}
                    <span className="hidden md:inline">{day.slice(3)}</span>
                  </span>
                  <span className="text-[11px] opacity-75">
                    {dateObj.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>
                {isToday && (
                  <span className="ml-2 rounded-full bg-sky-400/20 px-2 py-0.5 text-[10px] font-semibold text-sky-300">
                    Today
                  </span>
                )}
              </TabsTrigger>
            );
          })}
        </TabsList>

        <div className="min-h-[260px] w-full flex-1">
          {isLoading ? (
            <LoadingSkeleton />
          ) : (
            daysOfWeek.map((day) => (
              <TabsContent key={day} value={day} className="mt-0">
                {day === currentSelectedTab && (
                  <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {data?.scheduledAnimes.map((anime, idx) => {
                      const timeFormatted = new Date(
                        anime.airingTimestamp,
                      ).toLocaleTimeString("en-US", {
                        hour: "numeric",
                        minute: "2-digit",
                        hour12: true,
                      });

                      return (
                        <Link
                          key={`${anime.id}-${anime.episode}-${idx}`}
                          href={`${ROUTES.ANIME_DETAILS}/${anime.id}`}
                          className="group flex flex-row gap-3 rounded-2xl bg-zinc-900/60 p-3 ring-1 ring-white/[0.06] transition hover:bg-zinc-900 hover:ring-white/15"
                        >
                          {anime.poster ? (
                            <div className="relative h-24 w-16 shrink-0 overflow-hidden rounded-xl bg-zinc-800">
                              <img
                                src={anime.poster}
                                alt={anime.name}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                              />
                            </div>
                          ) : (
                            <div className="flex h-24 w-16 shrink-0 items-center justify-center rounded-xl bg-zinc-800">
                              <Clock className="h-5 w-5 text-zinc-500" />
                            </div>
                          )}

                          <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                            <div className="flex flex-col gap-1">
                              <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                                <Clock className="h-3 w-3 text-sky-400" />
                                {timeFormatted}
                              </span>
                              <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-white transition group-hover:text-sky-400">
                                {anime.name}
                              </h3>
                            </div>

                            <div className="mt-2 flex items-center justify-between gap-2">
                              <span className="rounded-md bg-white/[0.07] px-2 py-0.5 text-[11px] font-semibold text-zinc-200">
                                Ep {anime.episode}
                              </span>
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-sky-400 transition group-hover:translate-x-0.5">
                                <Play className="h-3 w-3 fill-current" />
                                Details
                              </span>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </TabsContent>
            ))
          )}
        </div>
      </Tabs>
    </section>
  );
}

const LoadingSkeleton = () => {
  return (
    <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3, 4, 5, 6].map((idx) => (
        <div
          key={idx}
          className="flex animate-pulse flex-row gap-3 rounded-2xl bg-zinc-900/50 p-3 ring-1 ring-white/[0.05]"
        >
          <div className="h-24 w-16 shrink-0 rounded-xl bg-zinc-800" />
          <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
            <div className="space-y-2">
              <div className="h-3 w-16 rounded bg-zinc-800" />
              <div className="h-4 w-4/5 rounded bg-zinc-800" />
            </div>
            <div className="mt-2 flex items-center justify-between">
              <div className="h-5 w-12 rounded-md bg-zinc-800" />
              <div className="h-4 w-14 rounded bg-zinc-800" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default AnimeSchedule;
