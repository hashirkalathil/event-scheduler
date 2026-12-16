/** Reading places from map links. Kept free of Firebase so it can be unit-tested. */
export type Coords = [lat: number, lng: number];
export type Travel = { km: number | null; min?: number };
export type Leg = { id: string; from: string; to: string; fromTitle: string };

const NUM = String.raw`(-?\d{1,3}(?:\.\d+)?)`;
const PAIR = String.raw`${NUM},[\s+]*${NUM}`;

/** Latitude and longitude written in a full map link, most exact form first. */
export function coords(link: string): Coords | null {
  let url: URL, text: string;
  try {
    url = new URL(link);
    text = decodeURIComponent(url.href);
  } catch {
    return null;
  }
  const param = ["q", "query", "destination", "ll"].map((k) => url.searchParams.get(k)?.trim().replace(/^loc:/, "") ?? "");
  const match =
    [...text.matchAll(new RegExp(`!3d${NUM}!4d${NUM}`, "g"))].at(-1) ??
    param.map((v) => v.match(new RegExp(`^${PAIR}$`))).find(Boolean) ??
    text.match(new RegExp(`/(?:search|place)/${PAIR}(?=[/?#]|$)`)) ??
    // Last resort: the centre of the map view, which is near the place but not always on it.
    text.match(new RegExp(`/@${PAIR}`));
  if (!match) return null;
  const lat = Number(match[1]), lng = Number(match[2]);
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? [lat, lng] : null;
}

/** Each programme with a map link, paired with the nearest earlier one that has a different place. */
export function legs(list: { id: string; title: string; mapUrl: string }[]): Leg[] {
  const out: Leg[] = [];
  let last: (typeof list)[number] | undefined;
  for (const e of list) {
    if (!/^https?:\/\//i.test(e.mapUrl)) continue;
    if (last && last.mapUrl !== e.mapUrl) out.push({ id: e.id, from: last.mapUrl, to: e.mapUrl, fromTitle: last.title });
    last = e;
  }
  return out;
}

export async function legKey(from: string, to: string) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${from}\n${to}`));
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}

export const travelText = ({ km, min }: Travel) => (km === null ? "Distance unavailable" : `${km} km · ${min} min`);
