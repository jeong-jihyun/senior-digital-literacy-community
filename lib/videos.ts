/** 동영상은 별도 저장소(jeong-jihyun/baeum-madang-videos)의 사이트에 있고, 여기서는 목록만 읽는다. */
export const VIDEO_SITE = process.env.VIDEO_SITE ?? "https://jeong-jihyun.github.io/baeum-madang-videos/";
export const VIDEO_UPLOAD = "https://github.com/jeong-jihyun/baeum-madang-videos/upload/main/videos";
export type Video = { id: string; title: string; seconds: number; video: string; poster: string };

/** 모양이 맞는 것만 남기고, 주소는 id로 직접 만든다. */
export function readVideos(j: unknown, base = VIDEO_SITE): Video[] {
  const list = (j as { videos?: unknown } | null)?.videos;
  if (!Array.isArray(list)) return [];
  return list.flatMap((v) => v && typeof v.id === "string" && /^[0-9a-f]{16}$/.test(v.id) && typeof v.title === "string" && v.title.trim()
    ? [{ id: v.id, title: v.title.trim().slice(0, 80), seconds: Number.isFinite(v.seconds) ? Math.max(0, Math.round(v.seconds)) : 0, video: `${base}v/${v.id}.mp4`, poster: `${base}v/${v.id}.jpg` }] : []);
}
/** 5분마다 새 목록을 읽는다. 읽지 못하면 null */
export async function listVideos(): Promise<Video[] | null> {
  try {
    const r = await fetch(`${VIDEO_SITE}list.json`, { next: { revalidate: 300 }, signal: AbortSignal.timeout(4000) });
    if (r.status === 404) return []; // 아직 사이트를 열지 않았다
    return r.ok ? readVideos(await r.json()) : null;
  } catch { return null; }
}
export const lengthText = (s: number) => (s >= 60 ? `${Math.floor(s / 60)}분${s % 60 ? ` ${s % 60}초` : ""}` : `${s}초`);
