import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Event Scheduler",
    short_name: "Scheduler",
    start_url: "/start",
    display: "standalone",
    background_color: "#f7f1e8",
    theme_color: "#2b1f1a",
    // The artwork sits inside the maskable safe zone, so the same files serve both purposes.
    icons: (["any", "maskable"] as const).flatMap((purpose) =>
      [192, 512].map((s) => ({ src: `/icons/icon-${s}.png`, sizes: `${s}x${s}`, type: "image/png", purpose })),
    ),
  };
}
