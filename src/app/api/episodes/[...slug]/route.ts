import providerWorker from "@/lib/providers/index.js";
import { CORS_PNA_HEADERS } from "@/lib/hls-proxy";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string[] }> },
) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const { slug } = await context.params;
    const currentUrl = new URL(req.url);
    const targetUrl = new URL(
      `/episodes/${slug.join("/")}${currentUrl.search}`,
      req.url,
    );

    const res = await Promise.race([
      providerWorker.fetch(
        new Request(targetUrl.toString(), { headers: req.headers }),
        {},
      ),
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error("Episodes provider timed out")),
          20_000,
        );
      }),
    ]).finally(() => {
      if (timer) clearTimeout(timer);
    });

    if (!res.ok) {
      return res;
    }

    const data = await res.json().catch(() => null);
    if (!data || typeof data !== "object") {
      return NextResponse.json(
        { page: 1, type: "all", providers: {} },
        { status: 200, headers: CORS_PNA_HEADERS },
      );
    }

    // Deduplicate top-level provider mirrors when `providers` already holds them
    // and strip bulky stack traces from error payloads (shrinks One Piece from ~7.3MB to ~2.9MB).
    const cleanProviders: Record<string, any> = {};
    if (data.providers && typeof data.providers === "object") {
      for (const [name, value] of Object.entries(data.providers as Record<string, any>)) {
        if (value && typeof value === "object" && "error" in value) {
          cleanProviders[name] = { error: value.error };
        } else {
          cleanProviders[name] = value;
        }
      }
    }

    const compact: Record<string, any> = {
      page: data.page ?? 1,
      type: data.type ?? "all",
      mappings: data.mappings,
      providers: cleanProviders,
    };

    return NextResponse.json(compact, {
      status: 200,
      headers: {
        ...CORS_PNA_HEADERS,
        "Cache-Control": "public, max-age=60, s-maxage=300",
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        page: 1,
        type: "all",
        providers: {},
        error: error?.message || "Failed to load episodes",
      },
      { status: 200, headers: CORS_PNA_HEADERS },
    );
  }
}
