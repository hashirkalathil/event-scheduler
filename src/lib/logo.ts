import type { Diary } from "./diaries";

const MAX_SIDE = 256;
/** Firestore rules allow up to 200 000 characters; stay well under it. */
const MAX_LENGTH = 150_000;

/** Shrinks an image file to a small data URL that fits in a Firestore document. */
export async function resizeLogo(file: File): Promise<string> {
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) throw new Error("Choose a PNG, JPG or WebP image.");
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("This image could not be read.");
  });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  let url = canvas.toDataURL("image/webp", 0.85);
  // Browsers that cannot encode WebP return PNG instead.
  if (!url.startsWith("data:image/webp")) url = canvas.toDataURL("image/png");
  if (url.length > MAX_LENGTH) url = canvas.toDataURL("image/jpeg", 0.8);
  if (url.length > MAX_LENGTH) throw new Error("This image is too detailed. Try a simpler logo.");
  return url;
}

/** The schedule a person opens by default: the one they run, else the first. */
export const pickDiary = (diaries: Diary[]) => diaries.find((d) => d.role === "admin") ?? diaries[0];
