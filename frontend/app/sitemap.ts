import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://bardhaman-puja-web.onrender.com";
  const routes = [
    "",
    "/pandals",
    "/routes",
    "/map",
    "/food",
    "/tourist-places",
    "/schedule",
    "/gallery",
    "/stories",
    "/history",
    "/utsav",
    "/people",
    "/people/moumita-biswas-misra",
    "/people/soumen-karfa",
    "/greeting-card",
    "/travel-guide",
  ];
  return routes.map((r) => ({
    url: `${baseUrl}${r}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: r === "" ? 1.0 : 0.85,
  }));
}
