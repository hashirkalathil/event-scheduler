import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/diaries", "/start", "/verify", "/no-access", "/signup", "/forgot"] },
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
