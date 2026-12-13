import type { MetadataRoute } from "next";
import { academyCopy } from "../messages/academy";

function getSiteOrigin(): string | undefined {
  const configured = process.env.SITE_URL?.trim();
  if (!configured) return undefined;
  try {
    const url = new URL(configured);
    return url.protocol === "https:" || url.protocol === "http:" ? url.origin : undefined;
  } catch {
    return undefined;
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = getSiteOrigin();
  if (!origin) return [];

  const publicPaths = ["/", "/detector", "/assistant", "/academy", "/radar"];
  const lessonPaths = academyCopy.en.lessons.map((lesson) => `/academy/${lesson.id}`);
  return [...publicPaths, ...lessonPaths].map((path) => ({
    url: new URL(path, origin).toString(),
  }));
}
