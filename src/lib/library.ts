export type LibraryStatus =
  | "watching"
  | "plan to watch"
  | "completed"
  | "on hold"
  | "dropped";

export interface LibraryEntry {
  id: string;
  title: string;
  poster: string;
  format?: string | null;
  episodes?: number | null;
  duration?: number | null;
  status: LibraryStatus;
  updatedAt: number;
}

export interface LocalWatchProgress {
  animeId: string;
  title: string;
  poster: string;
  episodeNumber: number;
  current: number;
  duration: number;
  updatedAt: number;
}

const LIBRARY_KEY = "tokyoanime_library";
const HISTORY_KEY = "tokyoanime_watch_history";
const UPDATE_EVENT = "tokyoanime:library-updated";

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event(UPDATE_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function getLibrary(): LibraryEntry[] {
  const list = safeRead<LibraryEntry[]>(LIBRARY_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function getLibraryEntry(id: string): LibraryEntry | undefined {
  return getLibrary().find((item) => item.id === String(id));
}

export function saveToLibrary(entry: Omit<LibraryEntry, "updatedAt">): LibraryEntry[] {
  const current = getLibrary().filter((item) => item.id !== String(entry.id));
  const next: LibraryEntry[] = [
    { ...entry, id: String(entry.id), updatedAt: Date.now() },
    ...current,
  ];
  safeWrite(LIBRARY_KEY, next);
  return next;
}

export function removeFromLibrary(id: string): LibraryEntry[] {
  const next = getLibrary().filter((item) => item.id !== String(id));
  safeWrite(LIBRARY_KEY, next);
  return next;
}

export function getLocalHistory(): LocalWatchProgress[] {
  const list = safeRead<LocalWatchProgress[]>(HISTORY_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function recordLocalProgress(
  item: Omit<LocalWatchProgress, "updatedAt">,
): LocalWatchProgress[] {
  const current = getLocalHistory().filter((h) => h.animeId !== String(item.animeId));
  const next: LocalWatchProgress[] = [
    { ...item, animeId: String(item.animeId), updatedAt: Date.now() },
    ...current,
  ].slice(0, 30);
  safeWrite(HISTORY_KEY, next);
  return next;
}

export function removeLocalHistory(animeId: string): LocalWatchProgress[] {
  const next = getLocalHistory().filter((h) => h.animeId !== String(animeId));
  safeWrite(HISTORY_KEY, next);
  return next;
}

export function subscribeLibrary(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener(UPDATE_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(UPDATE_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}
