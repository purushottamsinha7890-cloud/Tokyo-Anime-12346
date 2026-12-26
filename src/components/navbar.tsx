"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";
import { Shuffle } from "lucide-react";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/constants/routes";
import useScrollPosition from "@/hooks/use-scroll-position";

const NavBar = () => {
  const { y } = useScrollPosition();
  const pathname = usePathname();
  const isScrolled = y > 24;
  const isRandom = pathname === ROUTES.RANDOM;

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-[100] transition-all duration-300",
        isScrolled
          ? "bg-[#09090b]/80 backdrop-blur-xl border-b border-white/10"
          : "bg-gradient-to-b from-black/75 via-black/30 to-transparent",
      )}
    >
      <div className="mx-auto flex items-center justify-between px-4 sm:px-6 lg:px-8 h-16 max-w-[1440px]">
        <Link
          href={ROUTES.HOME}
          className="flex items-center gap-2.5 group whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-lg"
          aria-label="TokyoAnime Home"
        >
          <span className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-400/35 text-sky-400 shadow-[0_0_24px_rgba(56,189,248,0.22)] group-hover:scale-105 transition-transform">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M3 6.5H21M5 10.5H19M7 10.5V20M17 10.5V20M12 6.5V10.5"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
            Tokyo<span className="text-sky-400">Anime</span>
          </span>
        </Link>

        <Link
          href={ROUTES.RANDOM}
          title="Shuffle random anime"
          aria-label="Random anime"
          className={cn(
            "flex items-center justify-center w-11 h-11 rounded-full border backdrop-blur-md transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400",
            isRandom
              ? "bg-sky-500/20 border-sky-400/40 text-sky-400"
              : "bg-white/10 hover:bg-white/20 border-white/15 text-white",
          )}
        >
          <Shuffle className="w-5 h-5" />
        </Link>
      </div>
    </header>
  );
};

export default NavBar;
