import React from "react";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";

const Footer = () => {
  return (
    <footer className="w-full bg-[#09090b] border-t border-white/8 pt-10 pb-28 sm:pb-32 px-4 sm:px-8 mt-10">
      <div className="max-w-[1440px] mx-auto flex flex-col items-center text-center gap-4">
        <Link
          href={ROUTES.HOME}
          className="text-xl font-extrabold tracking-tight text-white"
        >
          Tokyo<span className="text-sky-400">Anime</span>
        </Link>
        <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-zinc-400">
          <Link href={ROUTES.HOME} className="hover:text-white transition-colors">
            Home
          </Link>
          <Link
            href={`${ROUTES.SEARCH}?type=movie`}
            className="hover:text-white transition-colors"
          >
            Movies
          </Link>
          <Link
            href={`${ROUTES.SEARCH}?type=tv`}
            className="hover:text-white transition-colors"
          >
            TV Shows
          </Link>
          <Link
            href={`${ROUTES.SEARCH}?q=`}
            className="hover:text-white transition-colors"
          >
            Browse
          </Link>
          <Link
            href={ROUTES.LIBRARY}
            className="hover:text-white transition-colors"
          >
            Library
          </Link>
        </div>
        <p className="text-xs text-zinc-500 max-w-md leading-relaxed">
          TokyoAnime does not store any media files on its server. All streams
          are served from third-party providers.
        </p>
        <p className="text-xs text-zinc-600">&copy; {new Date().getFullYear()} TokyoAnime</p>
      </div>
    </footer>
  );
};

export default Footer;
