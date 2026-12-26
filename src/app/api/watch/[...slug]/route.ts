import providerWorker from "@/lib/providers/index.js";
import { CORS_PNA_HEADERS, decryptFlixManifest } from "@/lib/hls-proxy";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const DEAD_STATUSES = new Set([401, 403, 404, 410, 451, 502, 503]);

function buildProbeHeaders(
  customHeaders: Record<string, string>,
  referer: string,
  includeReferer: boolean,
): Record<string, string> {
  const headers: Record<string, string> = {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    Accept: "*/*",
    Range: "bytes=0-2047",
    ...customHeaders,
  };
  if (includeReferer && referer) {
    headers.Referer = referer;
    try {
      headers.Origin =
        customHeaders.Origin || customHeaders.origin || new URL(referer).origin;
    } catch {
      // Ignore malformed referer
    }
  } else {
    delete headers.Referer;
    delete headers.Origin;
  }
  return headers;
}

async function fetchWithFallback(
  url: string,
  customHeaders: Record<string, string>,
  referer: string,
  timeoutMs: number,
  range: boolean = true,
): Promise<Response> {
  const headers = buildProbeHeaders(customHeaders, referer, Boolean(referer));
  if (!range) delete headers.Range;
  let res = await fetch(url, {
    headers,
    redirect: "follow",
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (res.status === 403 || res.status === 404) {
    const noRefHeaders = buildProbeHeaders(customHeaders, referer, false);
    if (!range) delete noRefHeaders.Range;
    res = await fetch(url, {
      headers: noRefHeaders,
      redirect: "follow",
      signal: AbortSignal.timeout(Math.min(timeoutMs, 2500)),
    });
  }
  return res;
}

function resolvePlaylistLine(
  line: string,
  effectiveUrl: string,
): string | null {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) return null;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  try {
    return new URL(trimmed, effectiveUrl).toString();
  } catch {
    return null;
  }
}

async function isStreamReachable(
  stream: any,
  defaultHeaders?: Record<string, string>,
): Promise<boolean> {
  if (!stream?.url || typeof stream.url !== "string") return false;
  const type = String(stream.type || "").toLowerCase();
  if (type === "embed" || type === "iframe") return true;

  const customHeaders: Record<string, string> = {
    ...(defaultHeaders || {}),
    ...(stream.headers || {}),
  };
  const referer =
    stream.referer || customHeaders.Referer || customHeaders.referer || "";
  const playlistKey = stream.playlist_key || stream.key || "";

  try {
    // 1. Fetch master/media playlist without truncating if it's an HLS stream
    const isMp4 = type === "mp4" || stream.url.split("?")[0].endsWith(".mp4");
    const masterRes = await fetchWithFallback(
      stream.url,
      customHeaders,
      referer,
      3500,
      isMp4,
    );
    if (DEAD_STATUSES.has(masterRes.status)) return false;
    if (isMp4) return true;

    const ct = (masterRes.headers.get("content-type") || "").toLowerCase();
    const rawBuf = Buffer.from(await masterRes.arrayBuffer());
    const text = decryptFlixManifest(rawBuf, playlistKey || undefined);
    const lowerHead = text.slice(0, 200).trimStart().toLowerCase();
    if (
      !text.startsWith("#EXTM3U") &&
      (ct.includes("text/html") ||
        lowerHead.startsWith("<!doctype html") ||
        lowerHead.startsWith("<html"))
    ) {
      return false;
    }

    if (!text.startsWith("#EXTM3U")) return true;

    const masterEffectiveUrl = masterRes.url || stream.url;
    const lines = text.split(/\r?\n/);

    // 2. If master playlist, follow first variant playlist
    let mediaLines = lines;
    let mediaEffectiveUrl = masterEffectiveUrl;
    if (text.includes("#EXT-X-STREAM-INF")) {
      const firstVariant = lines
        .map((l) => resolvePlaylistLine(l, masterEffectiveUrl))
        .find((u): u is string => Boolean(u));
      if (!firstVariant) return false;

      const childRes = await fetchWithFallback(
        firstVariant,
        customHeaders,
        referer,
        3500,
        false,
      );
      if (DEAD_STATUSES.has(childRes.status)) return false;
      const childBuf = Buffer.from(await childRes.arrayBuffer());
      const childText = decryptFlixManifest(childBuf, playlistKey || undefined);
      if (!childText.startsWith("#EXTM3U")) return false;
      mediaEffectiveUrl = childRes.url || firstVariant;
      mediaLines = childText.split(/\r?\n/);
    }

    // 3. Probe the first media segment to catch CDNs whose playlists return 200 but segments 404/403
    const firstSegment = mediaLines
      .map((l) => resolvePlaylistLine(l, mediaEffectiveUrl))
      .find((u): u is string => Boolean(u));
    if (!firstSegment) return true;

    const segRes = await fetchWithFallback(
      firstSegment,
      customHeaders,
      referer,
      3000,
      true,
    );
    if (DEAD_STATUSES.has(segRes.status)) return false;
    // Cancel body quickly after verifying headers/status
    void segRes.body?.cancel().catch(() => {});
    return true;
  } catch {
    // Do not drop merely slow/timed-out hosts during probe
    return true;
  }
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string[] }> },
) {
  try {
    const { slug } = await context.params;
    const currentUrl = new URL(req.url);
    const skipProbe = currentUrl.searchParams.get("raw") === "1";
    const targetUrl = new URL(`/watch/${slug.join("/")}${currentUrl.search}`, req.url);
    let timer: ReturnType<typeof setTimeout> | undefined;
    const res = await Promise.race([
      providerWorker.fetch(
        new Request(targetUrl.toString(), { headers: req.headers }),
        {},
      ),
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error("Watch provider timed out")),
          18_000,
        );
      }),
    ]).finally(() => {
      if (timer) clearTimeout(timer);
    });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      return NextResponse.json(
        {
          streams: [],
          subtitles: [],
          intro: { start: 0, end: 0 },
          outro: { start: 0, end: 0 },
          error: errBody?.error || `Provider returned ${res.status}`,
        },
        { status: 200, headers: CORS_PNA_HEADERS },
      );
    }

    if (skipProbe) {
      return res;
    }

    const body = await res.json().catch(() => null);
    if (!body || !Array.isArray(body.streams) || body.streams.length === 0) {
      return NextResponse.json(
        body || {
          streams: [],
          subtitles: [],
          intro: { start: 0, end: 0 },
          outro: { start: 0, end: 0 },
        },
        { status: 200, headers: CORS_PNA_HEADERS },
      );
    }

    // Filter out confirmed dead/Cloudflare-403/segment-404 HLS streams before returning to client
    const hlsChecks = await Promise.all(
      body.streams.map((s: any) => isStreamReachable(s, body.headers)),
    );
    const filteredStreams = body.streams.filter((_: any, i: number) => hlsChecks[i]);

    return NextResponse.json(
      {
        ...body,
        streams: filteredStreams,
      },
      { status: 200, headers: CORS_PNA_HEADERS },
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        streams: [],
        subtitles: [],
        intro: { start: 0, end: 0 },
        outro: { start: 0, end: 0 },
        error: error?.message,
      },
      { status: 200, headers: CORS_PNA_HEADERS },
    );
  }
}
