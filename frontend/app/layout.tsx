import type { Metadata } from "next";
import {
  Hind_Siliguri,
  Noto_Sans_Bengali,
  Noto_Serif_Bengali,
  Playfair_Display,
  Cormorant_Garamond,
  DM_Sans,
  Inter,
} from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
});

const notoBengali = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-bengali",
});

const notoSerifBengali = Noto_Serif_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["500", "600", "700"],
  variable: "--font-noto-serif-bengali",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-playfair",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cormorant",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-dm-sans",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://bardhaman-parikrama-web.vercel.app"),
  title: {
    default: "বর্ধমান ওয়ান • পুজো পরিক্রমা ২০২৬ | BARDHAMAN ONE Digital Portal",
    template: "%s | বর্ধমান ওয়ান • BARDHAMAN ONE",
  },
  description:
    "বর্ধমান ওয়ান — ৩০টি নির্বাচিত দুর্গাপুজো, স্মার্ট রুট প্ল্যানার, লাইভ ম্যাপ, সীতাভোগ-মিহিদানা, ২৫০০ বছরের ইতিহাস, সারা বছরের মেলা, স্থানীয় ব্যবসা ও জরুরি নাগরিক সুরক্ষা।",
  openGraph: {
    title: "বর্ধমান ওয়ান • পুজো পরিক্রমা ২০২৬ | BARDHAMAN ONE",
    description: "এক জেলা, এক সংস্কৃতি, এক ডিজিটাল অভিজ্ঞতা — ৩০টি নির্বাচিত পুজো, ঐতিহ্য ও নাগরিক গাইড।",
    locale: "bn_IN",
    type: "website",
    url: "https://bardhaman-parikrama-web.vercel.app/",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristDestination",
    name: "Bardhaman Durga Puja Parikrama 2026",
    alternateName: "বর্ধমানের পুজো পরিক্রমা ২০২৬",
    description:
      "Curated Durga Puja discovery, live GIS navigation, heritage temples, and culinary guide for Bardhaman, Purba Bardhaman, West Bengal.",
    url: "https://bardhaman-parikrama-web.vercel.app/",
    touristType: ["Cultural Heritage", "Festival Pilgrimage", "Culinary Tourism"],
    geo: {
      "@type": "GeoCoordinates",
      latitude: 23.2499126,
      longitude: 87.8698352,
    },
  };

  return (
    <html
      lang="bn"
      className={`${hindSiliguri.variable} ${notoBengali.variable} ${notoSerifBengali.variable} ${playfair.variable} ${cormorant.variable} ${dmSans.variable} ${inter.variable}`}
    >
      <head>
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossOrigin="" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className="antialiased selection:bg-[#781525] selection:text-[#FFF7E8]">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
