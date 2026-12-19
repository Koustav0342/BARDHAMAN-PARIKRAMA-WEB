import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://bardhaman-parikrama-web.vercel.app";
  const routes = [
    "",
    "/pandals",
    "/routes",
    "/map",
    "/food",
    "/tourist-places",
    "/tourist-places/sarbamangala-temple-heritage",
    "/tourist-places/108-shiva-temples-nababhat",
    "/tourist-places/bardhaman-rajbari-rajbati",
    "/tourist-places/kankaleshwari-kali-temple",
    "/tourist-places/kamalakanta-kalibari-borhat",
    "/tourist-places/bardhamaneshwar-temple-alamganj",
    "/tourist-places/radhaballav-shyamsundar-thakurbari",
    "/tourist-places/curzon-gate-bijoy-toran",
    "/tourist-places/krishnasayar-eco-park",
    "/tourist-places/bardhaman-science-centre-planetarium",
    "/tourist-places/ramnabagan-wildlife-sanctuary",
    "/tourist-places/sher-afghan-tomb-alamganj",
    "/tourist-places/sadarghat-damodar-riverfront",
    "/schedule",
    "/gallery",
    "/stories",
    "/history",
    "/utsav",
    "/people",
    "/people/moumita-biswas-misra",
    "/people/soumen-karfa",
    "/safety",
    "/business",
    "/advertise",
    "/careers",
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
