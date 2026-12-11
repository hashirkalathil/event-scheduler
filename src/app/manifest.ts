import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Event Scheduler",
    short_name: "My Day",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f1e8",
    theme_color: "#2b1f1a",
    icons: [192, 512].map((s) => ({ src: `/icons/icon-${s}.png`, sizes: `${s}x${s}`, type: "image/png" })),
  };
}
