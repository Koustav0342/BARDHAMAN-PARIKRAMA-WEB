import type { Metadata } from "next";
import {
  Hind_Siliguri,
  Noto_Sans_Bengali,
  Noto_Serif_Bengali,
  Playfair_Display,
  DM_Sans,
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

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-dm-sans",
});

export const metadata: Metadata = {
  title: "বর্ধমানের পুজো পরিক্রমা ২০২৬ | Bardhaman Durga Puja Parikrama 2026",
  description:
    "বর্ধমান শহরের ৩০টি নির্বাচিত দুর্গাপুজো, বর্ধমান স্টেশন থেকে স্মার্ট রুট প্ল্যানার, লাইভ ম্যাপ, স্থানীয় খাবার (সীতাভোগ ও মিহিদানা), পুজোর সময়সূচি এবং সাংস্কৃতিক গল্প।",
  openGraph: {
    title: "বর্ধমানের পুজো পরিক্রমা ২০২৬",
    description:
      "এই শরতে ঘুরে দেখুন আমাদের প্রিয় বর্ধমান — ৩০টি দুর্গাপুজো, রুট প্ল্যানার ও মানচিত্র।",
    locale: "bn_IN",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="bn"
      className={`${hindSiliguri.variable} ${notoBengali.variable} ${notoSerifBengali.variable} ${playfair.variable} ${dmSans.variable}`}
    >
      <head>
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          crossOrigin=""
        />
      </head>
      <body className="antialiased selection:bg-[#781525] selection:text-[#FFF7E8]">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
