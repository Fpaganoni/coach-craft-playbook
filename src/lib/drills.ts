export const CATEGORIES = ["Técnica", "Táctica", "Físico", "Porteros"];
export const AGE_GROUPS = ["Sub-12", "Sub-14", "Sub-16", "Mayores"];
export const OBJECTIVES = ["Pase y recepción", "Definición", "Presión", "Velocidad", "Blocaje"];

export type Drill = {
  id: string;
  title: string;
  description: string;
  coaching_points: string;
  video_url: string;
  category: string;
  age_group: string;
  objective: string;
  created_at: string;
};

export function parseVideo(url: string): { kind: "youtube" | "vimeo"; id: string } | null {
  if (!url) return null;
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  if (yt?.[1]) return { kind: "youtube", id: yt[1] };
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/);
  if (vm?.[1]) return { kind: "vimeo", id: vm[2] ? `${vm[1]}?h=${vm[2]}` : vm[1] };
  return null;
}

export function embedUrl(url: string): string | null {
  const v = parseVideo(url);
  if (!v) return null;
  return v.kind === "youtube"
    ? `https://www.youtube-nocookie.com/embed/${v.id}`
    : `https://player.vimeo.com/video/${v.id}`;
}

export function thumbnailUrl(url: string): string | null {
  const v = parseVideo(url);
  if (!v) return null;
  return v.kind === "youtube"
    ? `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`
    : `https://vumbnail.com/${v.id.split("?")[0]}.jpg`;
}
