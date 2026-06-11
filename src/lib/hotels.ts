import type { Hotel, HotelId, ReviewSource } from "./types";

export const HOTELS: Hotel[] = [
  {
    id: "gord-chiangmai",
    name: "Gord Chiangmai",
    brandGroup: "Gord Collection",
    location: "Old City, Chiang Mai",
    active: true,
  },
  {
    id: "glyn-chiangmai",
    name: "Glyn Chiangmai",
    brandGroup: "Glyn Collection",
    location: "Nimman, Chiang Mai",
    active: true,
  },
  {
    id: "minime-hub",
    name: "Minime Hub",
    brandGroup: "Minime",
    location: "Santitham, Chiang Mai",
    active: true,
  },
  {
    id: "minime-home",
    name: "Minime Home",
    brandGroup: "Minime",
    location: "Chang Khlan, Chiang Mai",
    active: true,
  },
];

export const HOTEL_BY_ID: Record<HotelId, Hotel> = Object.fromEntries(
  HOTELS.map((h) => [h.id, h]),
) as Record<HotelId, Hotel>;

export function hotelName(id: HotelId): string {
  return HOTEL_BY_ID[id]?.name ?? id;
}

export const REVIEW_SOURCES: ReviewSource[] = [
  // Gord Chiangmai — hotel listing + Google Business + kitchen listing
  {
    id: "gord-google-travel",
    hotelId: "gord-chiangmai",
    name: "Gord Chiangmai — Google Travel",
    sourceType: "google_travel",
    url: "https://www.google.com/travel/search?q=Gord%20Chiangmai%20Hotel&ap=ugEHcmV2aWV3cw",
    enabled: true,
    lastScrapedAt: "2026-06-11T02:15:00.000Z",
    scrapeStatus: "success",
  },
  {
    id: "gord-google-business",
    hotelId: "gord-chiangmai",
    name: "Gord Chiangmai — Google Business",
    sourceType: "google_business",
    url: "https://www.google.com/search?q=Gord+Chiangmai#lrd=0x30da3ba63ff79e75:0x30dcfa491702e6a1,1",
    enabled: true,
    lastScrapedAt: "2026-06-11T02:15:00.000Z",
    scrapeStatus: "success",
  },
  {
    id: "gord-kitchen",
    hotelId: "gord-chiangmai",
    name: "Gord Chiangmai Kitchen — Google Business",
    sourceType: "google_business",
    url: "https://www.google.com/search?q=Gord+Chiangmai+Kitchen#lrd=0x30da3ba63ff79e75:0x30dcfa491702e6a1,1",
    enabled: true,
    lastScrapedAt: "2026-06-10T19:40:00.000Z",
    scrapeStatus: "partial",
    scrapeError: "12 of 18 review pages parsed before layout change detected.",
  },

  // Glyn Chiangmai — hotel listing + Google Business + Thai cuisine listing
  {
    id: "glyn-google-travel",
    hotelId: "glyn-chiangmai",
    name: "Glyn Chiangmai — Google Travel",
    sourceType: "google_travel",
    url: "https://www.google.com/travel/search?q=glyn%20chiangmai&ap=ugEHcmV2aWV3cw",
    enabled: true,
    lastScrapedAt: "2026-06-11T02:20:00.000Z",
    scrapeStatus: "success",
  },
  {
    id: "glyn-google-business",
    hotelId: "glyn-chiangmai",
    name: "Glyn Chiangmai — Google Business",
    sourceType: "google_business",
    url: "https://www.google.com/search?q=glyn+chiangmai",
    enabled: true,
    lastScrapedAt: "2026-06-11T02:20:00.000Z",
    scrapeStatus: "success",
  },
  {
    id: "glyn-thai-cuisine",
    hotelId: "glyn-chiangmai",
    name: "Glyn Chiangmai Thai Cuisine — Google Business",
    sourceType: "google_business",
    url: "https://www.google.com/search?q=glyn+chiangmai+thai+cuisine#mpd=~12360137413688472843/customers/reviews",
    enabled: false,
    lastScrapedAt: "2026-05-28T08:00:00.000Z",
    scrapeStatus: "idle",
  },

  // Minime Hub
  {
    id: "minimehub-google-business",
    hotelId: "minime-hub",
    name: "Minime Hub — Google Business",
    sourceType: "google_business",
    url: "https://www.google.com/search?q=mini+me+hubs+chiang+mai#mpd=~400003501028149937/customers/reviews",
    enabled: true,
    lastScrapedAt: "2026-06-09T03:10:00.000Z",
    scrapeStatus: "failed",
    scrapeError: "Request blocked (HTTP 429). Showing last successful snapshot.",
  },

  // Minime Home
  {
    id: "minimehome-google-business",
    hotelId: "minime-home",
    name: "Minime Home — Google Business",
    sourceType: "google_business",
    url: "https://www.google.com/search?q=mini+me+home#mpd=~6106137595072343600/customers/reviews",
    enabled: true,
    lastScrapedAt: "2026-06-11T02:25:00.000Z",
    scrapeStatus: "success",
  },
];

export const SOURCE_BY_ID: Record<string, ReviewSource> = Object.fromEntries(
  REVIEW_SOURCES.map((s) => [s.id, s]),
);

export function sourceName(id: string): string {
  return SOURCE_BY_ID[id]?.name ?? id;
}
