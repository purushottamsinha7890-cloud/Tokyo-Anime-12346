"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ArrowDownUp, MessageSquare, Send, Trash2 } from "lucide-react";

type DiscussionPost = {
  id: string;
  author: string;
  text: string;
  createdAt: number;
};

type Props = {
  animeId: string;
  episodeNumber?: number;
};

function storageKey(animeId: string, episodeNumber: number) {
  return `tokyoanime_discussion_${animeId}_ep_${episodeNumber}`;
}

function timeAgo(ts: number): string {
  const diff = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

const LocalDiscussion = ({ animeId, episodeNumber = 1 }: Props) => {
  const [posts, setPosts] = useState<DiscussionPost[]>([]);
  const [author, setAuthor] = useState("");
  const [text, setText] = useState("");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  useEffect(() => {
    try {
      const savedName = localStorage.getItem("tokyoanime_guest_name") || "";
      setAuthor(savedName);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey(animeId, episodeNumber));
      const parsed = raw ? JSON.parse(raw) : [];
      setPosts(Array.isArray(parsed) ? parsed : []);
    } catch {
      setPosts([]);
    }
  }, [animeId, episodeNumber]);

  const sortedPosts = useMemo(() => {
    const copy = [...posts];
    copy.sort((a, b) =>
      sortOrder === "newest"
        ? b.createdAt - a.createdAt
        : a.createdAt - b.createdAt,
    );
    return copy;
  }, [posts, sortOrder]);

  const savePosts = (next: DiscussionPost[]) => {
    setPosts(next);
    try {
      localStorage.setItem(storageKey(animeId, episodeNumber), JSON.stringify(next));
    } catch {
      // ignore quota errors
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanText = text.trim();
    if (!cleanText) return;
    const cleanAuthor = author.trim() || "Anime Fan";
    try {
      localStorage.setItem("tokyoanime_guest_name", cleanAuthor);
    } catch {
      // ignore
    }
    const entry: DiscussionPost = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      author: cleanAuthor,
      text: cleanText,
      createdAt: Date.now(),
    };
    savePosts([entry, ...posts]);
    setText("");
  };

  const handleDelete = (id: string) => {
    savePosts(posts.filter((p) => p.id !== id));
  };

  return (
    <section className="w-full py-6">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-sky-400">
            Community
          </p>
          <h2 className="mt-0.5 text-[22px] sm:text-2xl font-bold tracking-tight text-white">
            Discussion{" "}
            <span className="font-medium text-zinc-500">
              · Episode {episodeNumber}
            </span>
          </h2>
        </div>

        <button
          type="button"
          onClick={() =>
            setSortOrder((prev) => (prev === "newest" ? "oldest" : "newest"))
          }
          title={`Sort by ${sortOrder === "newest" ? "oldest" : "newest"}`}
          aria-label="Toggle sort order"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-zinc-200 backdrop-blur-md ring-1 ring-white/10 transition hover:bg-white/[0.16] hover:text-white active:scale-95"
        >
          <ArrowDownUp className="h-4 w-4" />
        </button>
      </div>

      {/* Login-free note composer */}
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl bg-zinc-900/55 p-4 ring-1 ring-white/[0.07]"
      >
        <div className="flex flex-col gap-3">
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Your nickname (optional)"
            maxLength={32}
            className="h-10 w-full rounded-xl bg-white/[0.05] px-3.5 text-sm text-white placeholder:text-zinc-500 ring-1 ring-white/[0.07] outline-none transition focus:ring-sky-400/50 sm:max-w-[220px]"
          />
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Share your thoughts on Episode ${episodeNumber}...`}
            rows={2}
            maxLength={500}
            className="w-full resize-none rounded-2xl bg-white/[0.05] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 ring-1 ring-white/[0.07] outline-none transition focus:ring-sky-400/50"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-zinc-500">
              Saved locally — no sign-in needed
            </span>
            <button
              type="submit"
              disabled={!text.trim()}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-5 text-xs font-bold text-zinc-950 transition hover:bg-zinc-100 disabled:opacity-40 active:scale-95"
            >
              <Send className="h-3.5 w-3.5" />
              Post
            </button>
          </div>
        </div>
      </form>

      {sortedPosts.length > 0 ? (
        <div className="mt-4 space-y-2.5">
          {sortedPosts.map((post) => (
            <div
              key={post.id}
              className="group rounded-2xl bg-zinc-900/45 p-4 ring-1 ring-white/[0.06]"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-500/20 text-xs font-bold text-sky-400">
                    {post.author.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="truncate text-sm font-semibold text-white">
                    {post.author}
                  </span>
                  <span className="shrink-0 text-xs text-zinc-500">
                    {timeAgo(post.createdAt)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(post.id)}
                  aria-label="Delete comment"
                  className="text-zinc-500 opacity-80 sm:opacity-0 transition hover:text-red-400 group-hover:opacity-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-zinc-300">
                {post.text}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-4 flex items-center gap-2.5 rounded-2xl bg-white/[0.03] px-4 py-4 text-xs text-zinc-500 ring-1 ring-white/[0.05]">
          <MessageSquare className="h-4 w-4 text-zinc-600" />
          <span>Be the first to drop a note for Episode {episodeNumber}.</span>
        </div>
      )}
    </section>
  );
};

export default LocalDiscussion;
