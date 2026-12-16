import { coords } from "@/lib/travel";

const emulated = process.env.NEXT_PUBLIC_USE_EMULATORS === "true";
const project = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "demo-event-scheduler";
const documents = `${emulated ? "http://127.0.0.1:8080" : "https://firestore.googleapis.com"}/v1/projects/${project}/databases/(default)/documents`;

/** Reads with the caller's own token, so Firestore checks the sign-in and the security rules. */
async function mayEdit(token: string, diary: string) {
  let email: string;
  try {
    email = String(JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString()).email).toLowerCase();
  } catch {
    return false;
  }
  const read = async (path: string) => {
    const res = await fetch(`${documents}/${path}`, { headers: { Authorization: `Bearer ${token}` } });
    return res.ok ? (await res.json()).fields : undefined;
  };
  const id = encodeURIComponent(diary);
  const [member, found] = await Promise.all([read(`diaries/${id}/members/${encodeURIComponent(email)}`), read(`diaries/${id}`)]);
  return ["admin", "editor"].includes(member?.role?.stringValue) && found?.disabled?.booleanValue === false;
}

/** Only Google Maps addresses are ever fetched, so a link cannot point the server elsewhere. */
const isMaps = ({ protocol, hostname, pathname }: URL) =>
  protocol === "https:" &&
  (hostname === "maps.app.goo.gl" || /^maps\.google\.(com|co\.in)$/.test(hostname) ||
    (/^(goo\.gl|(www\.)?google\.(com|co\.in))$/.test(hostname) && pathname.startsWith("/maps")));

/** Follows share-link redirects until the address carries coordinates. */
async function locate(link: string) {
  let url = new URL(link);
  for (let hop = 0; hop < 5; hop++) {
    const found = coords(url.href);
    if (found || !isMaps(url)) return found;
    const res = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(8000) });
    if (res.status === 429 || res.status >= 500) throw new Error("Map link unavailable");
    const next = res.headers.get("location");
    if (!next) return null;
    url = new URL(next, url);
  }
  return coords(url.href);
}

export async function POST(request: Request) {
  const token = request.headers.get("authorization")?.replace(/^Bearer /, "");
  const { diary, from, to } = (await request.json().catch(() => null)) ?? {};
  const isLink = (v: unknown) => typeof v === "string" && v.length <= 500 && /^https?:\/\//i.test(v) && URL.canParse(v);
  if (typeof diary !== "string" || !diary || /^\.\.?$/.test(diary) || !isLink(from) || !isLink(to))
    return Response.json({ error: "Bad request" }, { status: 400 });
  try {
    if (!token || !(await mayEdit(token, diary))) return Response.json({ error: "Not allowed" }, { status: 403 });

    const places = await Promise.all([locate(from), locate(to)]);
    // Not saved, so it is tried again once the link or the parser improves.
    if (!places[0] || !places[1]) return Response.json({ km: null, save: false });

    const key = process.env.ORS_API_KEY;
    if (!key) throw new Error("ORS_API_KEY is not set");
    const res = await fetch("https://api.heigit.org/openrouteservice/v2/directions/driving-car", {
      method: "POST",
      headers: { Authorization: key, "Content-Type": "application/json" },
      body: JSON.stringify({ coordinates: places.map((p) => [p![1], p![0]]) }),
      signal: AbortSignal.timeout(8000),
    });
    const body = await res.json();
    // 2009: no route between the points. 2010: a point is not near any road.
    if ([2009, 2010].includes(body.error?.code)) return Response.json({ km: null, save: true });
    if (!res.ok) throw new Error(`Routing failed (${res.status})`);
    const { distance = 0, duration = 0 } = body.routes[0].summary;
    return Response.json({ km: Math.round(distance / 100) / 10, min: Math.round(duration / 60), save: true });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Could not calculate" }, { status: 502 });
  }
}
