import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Bardhaman One | বর্ধমানের পুজো পরিক্রমা ২০২৬",
    short_name: "Bardhaman One",
    description:
      "A District. A Culture. A World of Experiences — Bardhaman Heritage, Durga Puja Parikrama 2026, Melas, Business Directory & Citizen Safety.",
    start_url: "/",
    display: "standalone",
    background_color: "#FBF3E4",
    theme_color: "#220309",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
