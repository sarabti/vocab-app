"use server";

export async function resolveCommonsAudio(
  sourceUrl: string,
): Promise<string | null> {
  const pageId = commonsPageId(sourceUrl);
  if (!pageId) return null;

  const endpoint = new URL("https://commons.wikimedia.org/w/api.php");
  endpoint.searchParams.set("action", "query");
  endpoint.searchParams.set("pageids", pageId);
  endpoint.searchParams.set("prop", "imageinfo");
  endpoint.searchParams.set("iiprop", "url|mime");
  endpoint.searchParams.set("format", "json");

  const response = await fetch(endpoint, {
    headers: {
      "User-Agent": "VocabApp/0.1 (pronunciation lookup)",
    },
  });
  if (!response.ok) return null;

  const info = readFileInfo(await response.json());
  if (!info?.url) return null;
  return toPlayableUrl(info.url, info.mime);
}

function commonsPageId(sourceUrl: string): string | null {
  let url: URL;
  try {
    url = new URL(sourceUrl);
  } catch {
    return null;
  }
  if (url.hostname !== "commons.wikimedia.org") return null;
  const pageId = url.searchParams.get("curid");
  if (!pageId || !/^\d+$/.test(pageId)) return null;
  return pageId;
}

function readFileInfo(
  payload: unknown,
): { url?: string; mime?: string } | null {
  if (!isRecord(payload)) return null;
  const query = payload.query;
  if (!isRecord(query) || !isRecord(query.pages)) return null;

  for (const page of Object.values(query.pages)) {
    if (!isRecord(page) || !Array.isArray(page.imageinfo)) continue;
    const info = page.imageinfo[0];
    if (!isRecord(info)) continue;
    return {
      url: typeof info.url === "string" ? info.url : undefined,
      mime: typeof info.mime === "string" ? info.mime : undefined,
    };
  }
  return null;
}

function toPlayableUrl(fileUrl: string, mime: string | undefined): string | null {
  let url: URL;
  try {
    url = new URL(fileUrl);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.hostname !== "upload.wikimedia.org") {
    return null;
  }

  url.search = "";
  url.hash = "";
  const path = url.pathname;
  if (mime === "audio/mpeg" || path.endsWith(".mp3")) return url.toString();
  if (mime === "audio/wav" || path.endsWith(".wav")) return url.toString();
  if (
    mime === "application/ogg" ||
    mime === "audio/ogg" ||
    path.endsWith(".ogg")
  ) {
    const filename = path.slice(path.lastIndexOf("/") + 1);
    if (!filename || !path.includes("/wikipedia/commons/")) return null;
    url.pathname = `${path.replace("/wikipedia/commons/", "/wikipedia/commons/transcoded/")}/${filename}.mp3`;
    return url.toString();
  }
  return null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
