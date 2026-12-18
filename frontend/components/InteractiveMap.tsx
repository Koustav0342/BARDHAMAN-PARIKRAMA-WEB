"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Crosshair, ExternalLink, MapPin, Navigation } from "lucide-react";
import { useAppState } from "@/lib/i18n";
import type { PandalSummary, Restaurant, TouristPlace } from "@/types";

declare global {
  interface Window {
    google?: {
      maps: {
        Map: new (el: HTMLElement, opts: Record<string, unknown>) => {
          addListener: (ev: string, cb: (e: { latLng?: { lat: () => number; lng: () => number } }) => void) => void;
          fitBounds: (b: unknown) => void;
        };
        Marker: new (opts: Record<string, unknown>) => {
          addListener: (ev: string, cb: () => void) => void;
          setMap: (m: unknown) => void;
        };
        Polyline: new (opts: Record<string, unknown>) => { setMap: (m: unknown) => void };
        LatLngBounds: new () => { extend: (p: { lat: number; lng: number }) => void };
        SymbolPath: { CIRCLE: number };
      };
    };
  }
}

const STATION_COORDS = { lat: 23.2499126, lng: 87.8698352 };

export function InteractiveMap({
  pandals,
  restaurants = [],
  touristPlaces = [],
  polyline = [],
  selectedSlug,
  onSelectPandal,
  onSelectPlace,
  originPoint,
  pickOriginMode = false,
  onPickOrigin,
  heightClass = "h-[520px]",
  showUserLocationBtn = true,
}: {
  pandals: PandalSummary[];
  restaurants?: Restaurant[];
  touristPlaces?: TouristPlace[];
  polyline?: [number, number][];
  selectedSlug?: string | null;
  onSelectPandal?: (p: PandalSummary) => void;
  onSelectPlace?: (tp: TouristPlace) => void;
  originPoint?: { lat: number; lng: number; name_bn?: string; name_en?: string } | null;
  pickOriginMode?: boolean;
  onPickOrigin?: (lat: number, lng: number) => void;
  heightClass?: string;
  showUserLocationBtn?: boolean;
}) {
  const { t } = useAppState();
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const googleKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";

  const [engineMode, setEngineMode] = useState<"google" | "leaflet">(googleKey ? "google" : "leaflet");
  const [mapError, setMapError] = useState<string>("");
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null);
  const [geoStatus, setGeoStatus] = useState<string>("");

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus(t("আপনার ব্রাউজারে জিপিএস সমর্থিত নয়।", "Geolocation is not supported in this browser."));
      return;
    }
    setGeoStatus(t("GPS অবস্থান নেওয়া হচ্ছে...", "Requesting GPS location..."));
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserPos(coords);
        onPickOrigin?.(coords.lat, coords.lng);
        setGeoStatus(
          t(
            `আপনার GPS অবস্থান (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}) থেকে কাছের প্যান্ডেল ও ভ্রমণ স্থান খোঁজা হয়েছে।`,
            `GPS origin set (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}).`
          )
        );
      },
      () => {
        setGeoStatus(
          t(
            "অবস্থানের অনুমতি পাওয়া যায়নি। ম্যাপে ক্লিক করে শুরুর জায়গা নির্বাচন করুন।",
            "Location permission denied. Click on the map to pick a starting location."
          )
        );
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Google Maps JS engine when key is configured
  useEffect(() => {
    if (!googleKey || engineMode !== "google" || !mapContainerRef.current) return;

    let cancelled = false;
    const initGoogleMap = () => {
      if (cancelled || !mapContainerRef.current || !window.google?.maps) return;
      try {
        const gmaps = window.google.maps;
        const map = new gmaps.Map(mapContainerRef.current, {
          center: originPoint ? { lat: originPoint.lat, lng: originPoint.lng } : STATION_COORDS,
          zoom: 14,
          mapTypeControl: false,
          streetViewControl: false,
        });

        if (pickOriginMode && onPickOrigin) {
          map.addListener("click", (e) => {
            if (e.latLng) onPickOrigin(e.latLng.lat(), e.latLng.lng());
          });
        }

        const bounds = new gmaps.LatLngBounds();

        if (originPoint) {
          bounds.extend({ lat: originPoint.lat, lng: originPoint.lng });
          new gmaps.Marker({
            position: { lat: originPoint.lat, lng: originPoint.lng },
            map,
            title: originPoint.name_bn || "Start",
            icon: {
              path: gmaps.SymbolPath.CIRCLE,
              scale: 9,
              fillColor: "#1D4ED8",
              fillOpacity: 1,
              strokeColor: "#FFF7E8",
              strokeWeight: 2,
            },
          });
        }

        // Station origin marker
        bounds.extend(STATION_COORDS);
        new gmaps.Marker({
          position: STATION_COORDS,
          map,
          title: "Burdwan Railway Station",
          label: { text: "BWN", color: "#FFF7E8", fontWeight: "bold", fontSize: "10px" },
        });

        pandals.forEach((p, idx) => {
          bounds.extend({ lat: p.latitude, lng: p.longitude });
          const isSelected = selectedSlug === p.slug;
          const marker = new gmaps.Marker({
            position: { lat: p.latitude, lng: p.longitude },
            map,
            title: t(p.name_bn, p.name_en),
            icon: {
              path: gmaps.SymbolPath.CIRCLE,
              scale: isSelected ? 13 : 11,
              fillColor: isSelected ? "#C8102E" : "#781525",
              fillOpacity: 1,
              strokeColor: "#E9C878",
              strokeWeight: 2,
            },
            label: {
              text: String(idx + 1),
              color: "#FFF7E8",
              fontWeight: "bold",
              fontSize: "11px",
            },
          });
          marker.addListener("click", () => {
            onSelectPandal?.(p);
          });
        });

        touristPlaces.forEach((tp) => {
          bounds.extend({ lat: tp.latitude, lng: tp.longitude });
          const m = new gmaps.Marker({
            position: { lat: tp.latitude, lng: tp.longitude },
            map,
            title: `${t(tp.name_bn, tp.name_en)} (${t(tp.category_bn, tp.category_en)})`,
            icon: {
              path: gmaps.SymbolPath.CIRCLE,
              scale: 9,
              fillColor: "#0F766E",
              fillOpacity: 1,
              strokeColor: "#FFF7E8",
              strokeWeight: 2,
            },
          });
          m.addListener("click", () => {
            onSelectPlace?.(tp);
          });
        });

        restaurants.forEach((r) => {
          new gmaps.Marker({
            position: { lat: r.latitude, lng: r.longitude },
            map,
            title: `${t(r.name_bn, r.name_en)} (${t(r.category_bn, r.category_en)})`,
            icon: {
              path: gmaps.SymbolPath.CIRCLE,
              scale: 7,
              fillColor: "#D7A441",
              fillOpacity: 1,
              strokeColor: "#420A15",
              strokeWeight: 1.5,
            },
          });
        });

        if (userPos) {
          bounds.extend(userPos);
          new gmaps.Marker({
            position: userPos,
            map,
            title: "Your Location",
          });
        }

        if (polyline.length > 1) {
          new gmaps.Polyline({
            path: polyline.map(([lat, lng]) => ({ lat, lng })),
            geodesic: true,
            strokeColor: "#C8102E",
            strokeOpacity: 0.9,
            strokeWeight: 4,
            map,
          });
        }

        if (pandals.length > 0 || touristPlaces.length > 0) {
          map.fitBounds(bounds);
        }
      } catch {
        setMapError(
          t(
            "Google Maps লোড করতে সমস্যা হয়েছে; OpenStreetMap মোড চালু করা হলো।",
            "Google Maps failed to initialize; falling back to OpenStreetMap."
          )
        );
        setEngineMode("leaflet");
      }
    };

    if (window.google?.maps) {
      initGoogleMap();
      return () => {
        cancelled = true;
      };
    }

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(googleKey)}`;
    script.async = true;
    script.onload = initGoogleMap;
    script.onerror = () => {
      if (!cancelled) {
        setMapError(
          t(
            "Google Maps API key অবৈধ বা নেটওয়ার্ক সমস্যা; OpenStreetMap GIS ব্যবহার হচ্ছে।",
            "Google Maps failed to load (check API key); using OpenStreetMap GIS."
          )
        );
        setEngineMode("leaflet");
      }
    };
    document.head.appendChild(script);
    return () => {
      cancelled = true;
    };
  }, [googleKey, engineMode, pandals, restaurants, touristPlaces, polyline, selectedSlug, userPos, originPoint, pickOriginMode, onPickOrigin, onSelectPandal, onSelectPlace, t]);

  // OpenStreetMap + Leaflet Interactive GIS engine
  useEffect(() => {
    if (engineMode !== "leaflet" || !mapContainerRef.current) return;
    let mapInstance: import("leaflet").Map | null = null;
    let mounted = true;

    (async () => {
      const L = (await import("leaflet")).default;
      if (!mounted || !mapContainerRef.current) return;

      // Clear container safely
      mapContainerRef.current.innerHTML = "";
      mapInstance = L.map(mapContainerRef.current, {
        center: originPoint ? [originPoint.lat, originPoint.lng] : [23.239, 87.864],
        zoom: originPoint ? 14 : 13.5,
        scrollWheelZoom: true,
        zoomAnimation: false,
        markerZoomAnimation: false,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(mapInstance);

      if (pickOriginMode && onPickOrigin) {
        mapInstance.on("click", (ev: { latlng: { lat: number; lng: number } }) => {
          onPickOrigin(ev.latlng.lat, ev.latlng.lng);
        });
      }

      // Station marker
      const stationIcon = L.divIcon({
        className: "",
        html: `<div style="background:#420A15;color:#E9C878;border:2px solid #D7A441;border-radius:999px;padding:3px 8px;font-size:11px;font-weight:700;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,0.35);">🚉 BWN</div>`,
        iconSize: [64, 26],
        iconAnchor: [32, 13],
      });
      L.marker([STATION_COORDS.lat, STATION_COORDS.lng], { icon: stationIcon })
        .addTo(mapInstance)
        .bindPopup(`<b>বর্ধমান জংশন স্টেশন</b><br/>Burdwan Railway Station`);

      const bounds: [number, number][] = [[STATION_COORDS.lat, STATION_COORDS.lng]];

      if (originPoint) {
        const originIcon = L.divIcon({
          className: "",
          html: `<div style="background:#1D4ED8;color:#FFFFFF;border:2.5px solid #FFF7E8;border-radius:999px;padding:4px 10px;font-size:11px;font-weight:800;white-space:nowrap;box-shadow:0 4px 14px rgba(29,78,216,0.5);">📍 ${t("শুরুর স্থান", "START")}</div>`,
          iconSize: [94, 28],
          iconAnchor: [47, 14],
        });
        L.marker([originPoint.lat, originPoint.lng], { icon: originIcon })
          .addTo(mapInstance)
          .bindPopup(
            `<b>${originPoint.name_bn || t("আপনার বাছাই করা শুরুর স্থান", "Selected Start Point")}</b><br/><span style="font-size:11px;">${originPoint.lat.toFixed(5)}, ${originPoint.lng.toFixed(5)}</span>`
          );
        bounds.push([originPoint.lat, originPoint.lng]);
      }

      pandals.forEach((p, idx) => {
        const isSelected = selectedSlug === p.slug;
        const markerIcon = L.divIcon({
          className: "",
          html: `<div style="width:${isSelected ? 34 : 28}px;height:${
            isSelected ? 34 : 28
          }px;border-radius:999px;background:${isSelected ? "#C8102E" : "#781525"};color:#FFF7E8;border:2px solid ${
            isSelected ? "#FFF7E8" : "#D7A441"
          };display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;box-shadow:0 4px 10px rgba(66,10,21,0.45);cursor:pointer;">${
            idx + 1
          }</div>`,
          iconSize: [isSelected ? 34 : 28, isSelected ? 34 : 28],
          iconAnchor: [isSelected ? 17 : 14, isSelected ? 17 : 14],
        });

        const marker = L.marker([p.latitude, p.longitude], { icon: markerIcon }).addTo(mapInstance!);
        marker.bindPopup(
          `<div style="min-width:170px;font-family:sans-serif;">
            <strong style="color:#781525;font-size:13px;">${p.name_bn}</strong><br/>
            <span style="font-size:11px;color:#555;">${p.locality_bn}</span><br/>
            <span style="font-size:11px;color:#C8102E;">${
              p.theme_2026_bn ? p.theme_2026_bn : "২০২৬ থিম তথ্য যাচাইকৃত নয়"
            }</span>
          </div>`
        );
        marker.on("click", () => {
          onSelectPandal?.(p);
        });
        bounds.push([p.latitude, p.longitude]);
      });

      if (userPos) {
        const userIcon = L.divIcon({
          className: "",
          html: `<div style="width:16px;height:16px;border-radius:999px;background:#2563eb;border:3px solid white;box-shadow:0 0 0 4px rgba(37,99,235,0.28);"></div>`,
          iconSize: [16, 16],
          iconAnchor: [8, 8],
        });
        L.marker([userPos.lat, userPos.lng], { icon: userIcon })
          .addTo(mapInstance)
          .bindPopup(t("আপনার বর্তমান অবস্থান", "Your Current Location"));
        bounds.push([userPos.lat, userPos.lng]);
      }

      restaurants.forEach((r) => {
        const foodIcon = L.divIcon({
          className: "",
          html: `<div style="width:24px;height:24px;border-radius:999px;background:#D7A441;color:#420A15;border:2px solid #420A15;display:flex;align-items:center;justify-content:center;font-size:12px;box-shadow:0 3px 8px rgba(0,0,0,0.3);">🍽</div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });
        L.marker([r.latitude, r.longitude], { icon: foodIcon })
          .addTo(mapInstance!)
          .bindPopup(
            `<div style="min-width:160px;font-family:sans-serif;">
              <strong style="color:#781525;font-size:13px;">${r.name_bn}</strong><br/>
              <span style="font-size:11px;color:#555;">${r.category_bn} • ${r.locality_bn}</span><br/>
              <span style="font-size:11px;color:#9B5B20;">${r.cuisine_bn}</span>
            </div>`
          );
      });

      touristPlaces.forEach((tp) => {
        const isTPSelected = selectedSlug === tp.slug;
        const placeIcon = L.divIcon({
          className: "",
          html: `<div style="width:${isTPSelected ? 30 : 25}px;height:${
            isTPSelected ? 30 : 25
          }px;border-radius:999px;background:#0F766E;color:#FFF7E8;border:2px solid ${
            isTPSelected ? "#FFFFFF" : "#E9C878"
          };display:flex;align-items:center;justify-content:center;font-size:12px;box-shadow:0 3px 8px rgba(0,0,0,0.3);cursor:pointer;">🏛</div>`,
          iconSize: [isTPSelected ? 30 : 25, isTPSelected ? 30 : 25],
          iconAnchor: [isTPSelected ? 15 : 12, isTPSelected ? 15 : 12],
        });
        const placeMarker = L.marker([tp.latitude, tp.longitude], { icon: placeIcon }).addTo(mapInstance!);
        placeMarker.bindPopup(
          `<div style="min-width:170px;font-family:sans-serif;">
            <strong style="color:#0F766E;font-size:13px;">${tp.name_bn}</strong><br/>
            <span style="font-size:11px;color:#555;">${tp.category_bn} • ${tp.locality_bn}</span><br/>
            <span style="font-size:11px;color:#30201C;">${tp.established_bn}</span>
          </div>`
        );
        placeMarker.on("click", () => {
          onSelectPlace?.(tp);
        });
        bounds.push([tp.latitude, tp.longitude]);
      });

      if (polyline.length > 1) {
        L.polyline(polyline, {
          color: "#C8102E",
          weight: 4,
          opacity: 0.88,
        }).addTo(mapInstance);
      }

      if (selectedSlug) {
        const sel = pandals.find((p) => p.slug === selectedSlug) || touristPlaces.find((tp) => tp.slug === selectedSlug);
        if (sel) mapInstance.setView([sel.latitude, sel.longitude], 15);
      } else if (bounds.length > 1) {
        mapInstance.fitBounds(bounds, { padding: [36, 36] });
      }
    })();

    return () => {
      mounted = false;
      if (mapInstance) {
        mapInstance.remove();
      }
    };
  }, [engineMode, pandals, restaurants, touristPlaces, polyline, selectedSlug, userPos, originPoint, pickOriginMode, onPickOrigin, onSelectPandal, onSelectPlace, t]);

  return (
    <div className="space-y-2.5">
      {/* Transparent API Config Status Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-2xl bg-[#FFF1D9] border border-[#D7A441]/50 text-xs text-[#30201C]">
        <div className="flex items-center gap-2">
          {googleKey && engineMode === "google" ? (
            <>
              <MapPin className="w-3.5 h-3.5 text-[#781525]" />
              <span>{t("Google Maps JavaScript API সক্রিয় রয়েছে।", "Google Maps JavaScript API active.")}</span>
            </>
          ) : (
            <>
              <MapPin className="w-3.5 h-3.5 text-[#781525] shrink-0" />
              <span>
                {mapError ||
                  t(
                    "OpenStreetMap ও OSRM ইন্টার‍্যাক্টিভ GIS মানচিত্র সক্রিয়। Google Maps JavaScript API চালু করতে frontend/.env.local-এ আপনার NEXT_PUBLIC_GOOGLE_MAPS_API_KEY দিন।",
                    "Interactive OpenStreetMap & OSRM GIS active. Add your NEXT_PUBLIC_GOOGLE_MAPS_API_KEY in frontend/.env.local to enable Google Maps JS API."
                  )}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          {showUserLocationBtn && (
            <button
              type="button"
              onClick={requestLocation}
              className="px-2.5 py-1 rounded-full bg-[#781525] text-[#FFF7E8] hover:bg-[#420A15] text-[11px] font-semibold inline-flex items-center gap-1 transition-colors"
            >
              <Crosshair className="w-3 h-3" />
              <span>{t("আমার অবস্থান", "My Location")}</span>
            </button>
          )}
          <a
            href="https://maps.google.com/?q=Bardhaman,West+Bengal"
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-1 rounded-full border border-[#781525]/30 text-[#781525] hover:bg-[#781525]/10 text-[11px] font-semibold inline-flex items-center gap-1"
          >
            <Navigation className="w-3 h-3" />
            <span>Google Maps</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </a>
        </div>
      </div>

      {geoStatus && <p className="text-xs text-[#781525] px-1">{geoStatus}</p>}

      <div
        ref={mapContainerRef}
        className={`w-full ${heightClass} rounded-3xl overflow-hidden border-2 ${
          pickOriginMode ? "border-[#1D4ED8] cursor-crosshair ring-4 ring-[#1D4ED8]/20" : "border-[#D7A441]/60"
        } shadow-lg bg-[#FFF1D9] z-10 relative`}
      />

      {pandals.length === 0 && (
        <div className="text-center text-sm text-[#30201C]/70 py-4">
          {t("ফিল্টারের সাথে মিলে যাওয়া কোনো মণ্ডপ নেই।", "No pandals match the active filter.")}
        </div>
      )}

      {/* Quick link fallback */}
      <div className="sr-only">
        <Link href="/pandals">All 30 Pandals</Link>
      </div>
    </div>
  );
}
