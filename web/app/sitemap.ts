import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const origin = baseUrl.replace(/\/$/, "");
  return [
    { url: origin, changeFrequency: "monthly", priority: 1 },
    { url: `${origin}/signup`, changeFrequency: "yearly", priority: 0.4 },
  ];
}
