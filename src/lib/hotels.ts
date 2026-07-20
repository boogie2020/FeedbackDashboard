import type { Hotel, HotelId, ReviewSource } from "./types";

/**
 * The 6 properties in the portfolio: 4 hotels and 2 restaurants.
 * Source URLs below are the real Google targets provided in the
 * ReviewTarget_*.txt files at the repo root.
 */
export const HOTELS: Hotel[] = [
  {
    id: "gord-chiangmai",
    name: "Gord Chiangmai",
    entityType: "hotel",
    brandGroup: "Gord Collection",
    location: "Old City, Chiang Mai",
    active: true,
  },
  {
    id: "glyn-chiangmai",
    name: "Glyn Chiangmai",
    entityType: "hotel",
    brandGroup: "Glyn Collection",
    location: "Nimman, Chiang Mai",
    active: true,
  },
  {
    id: "minime-hub",
    name: "Minime Hub",
    entityType: "hotel",
    brandGroup: "Minime",
    location: "Santitham, Chiang Mai",
    active: true,
  },
  {
    id: "minime-home",
    name: "Minime Home",
    entityType: "hotel",
    brandGroup: "Minime",
    location: "Chang Khlan, Chiang Mai",
    active: true,
  },
  {
    id: "gord-kitchen",
    name: "Gord Kitchen",
    entityType: "restaurant",
    brandGroup: "Gord Collection",
    location: "Old City, Chiang Mai",
    active: true,
  },
  {
    id: "glyn-thai-cuisine",
    name: "Glyn Chiangmai Thai Cuisine",
    entityType: "restaurant",
    brandGroup: "Glyn Collection",
    location: "Nimman, Chiang Mai",
    active: true,
  },
];

export const HOTEL_BY_ID: Record<HotelId, Hotel> = Object.fromEntries(
  HOTELS.map((h) => [h.id, h]),
) as Record<HotelId, Hotel>;

export const HOTEL_PROPERTIES = HOTELS.filter((h) => h.entityType === "hotel");
export const RESTAURANT_PROPERTIES = HOTELS.filter(
  (h) => h.entityType === "restaurant",
);

export function hotelName(id: HotelId): string {
  return HOTEL_BY_ID[id]?.name ?? id;
}

export const REVIEW_SOURCES: ReviewSource[] = [
  // ── Gord Chiangmai (hotel) ──
  {
    id: "gord-google-travel",
    hotelId: "gord-chiangmai",
    name: "Gord Chiangmai — Google Travel",
    sourceType: "google_travel",
    url: "https://www.google.com/travel/search?q=Gord%20Chiangmai%20Hotel&g2lb=4965990%2C72471280%2C72560029%2C72573224%2C72647020%2C72686036%2C72803964%2C72882230%2C73064764&hl=th-TH&gl=th&ssta=1&ts=CAEaSQopEicyJTB4MzBkYTNiMGM4ODk2NzVlNToweDhhMzQ2MDVhYTAxNmY2OWYSHBIUCgcI6g8QBhgMEgcI6g8QBhgNGAEyBAgAEAAqBwoFOgNUSEI&qs=CAEyKENob0luLTNiZ0txTG1KcUtBUm9OTDJjdk1URnFlbTA1YlhZMU5CQUI4AkIJCZ_2FqBaYDSKQgkJn_YWoFpgNIo&ictx=111&ap=ugEHcmV2aWV3cw&ved=0CAAQ5JsGahcKEwiAy4Hp1_6UAxUAAAAAHQAAAAAQAw",
    enabled: true,
    lastScrapedAt: "2026-06-11T02:15:00.000Z",
    scrapeStatus: "success",
  },
  {
    id: "gord-google-business",
    hotelId: "gord-chiangmai",
    name: "Gord Chiangmai — Google Business",
    sourceType: "google_business",
    placeId: "ChIJ5XWWiAw72jARn_YWoFpgNIo",
    url: "https://www.google.com/search?q=Gord+Chiangmai",
    enabled: true,
    lastScrapedAt: "2026-06-11T02:15:00.000Z",
    scrapeStatus: "success",
  },

  // ── Glyn Chiangmai (hotel) ──
  {
    id: "glyn-google-travel",
    hotelId: "glyn-chiangmai",
    name: "Glyn Chiangmai — Google Travel",
    sourceType: "google_travel",
    url: "https://www.google.com/travel/search?q=glyn%20chiangmai&g2lb=4965990%2C72471280%2C72560029%2C72573224%2C72647020%2C72686036%2C72803964%2C72882230%2C73064764&hl=th-TH&gl=th&ssta=1&ts=CAEaRwopEicyJTB4MzBkYTNiMDA2ZmEzYjk4ZjoweGY5OGQzYzk3YmE1ZTc1N2YSGhIUCgcI6g8QBhgWEgcI6g8QBhgXGAEyAhAA&qs=CAEyFENnc0lfLXI1MHZ1U3o4YjVBUkFCOAJCCQl_dV66lzyN-UIJCX91XrqXPI35&ap=ugEHcmV2aWV3cw&ictx=111&ved=0CAAQ5JsGahcKEwiIlIKB2P6UAxUAAAAAHQAAAAAQAw",
    enabled: true,
    lastScrapedAt: "2026-06-11T02:20:00.000Z",
    scrapeStatus: "success",
  },
  {
    id: "glyn-google-business",
    hotelId: "glyn-chiangmai",
    name: "Glyn Chiangmai — Google Business",
    sourceType: "google_business",
    placeId: "ChIJj7mjbwA72jARf3Veupc8jfk",
    url: "https://www.google.com/search?q=glyn+chiangmai",
    enabled: true,
    lastScrapedAt: "2026-06-11T02:20:00.000Z",
    scrapeStatus: "success",
  },

  // ── Minime Hub (hotel) ──
  {
    id: "minimehub-google-business",
    hotelId: "minime-hub",
    name: "Minime Hub — Google Business",
    sourceType: "google_business",
    placeId: "ChIJS9kLkpo72jAR3X6sgjCkw80",
    url: "https://www.google.com/search?q=mini+me+hubs+chiang+mai&newwindow=1&hl=th&authuser=0#mpd=~400003501028149937/customers/reviews",
    enabled: true,
    lastScrapedAt: "2026-06-12T00:00:00.000Z",
    scrapeStatus: "success",
  },

  // ── Minime Home (hotel) ──
  {
    id: "minimehome-google-business",
    hotelId: "minime-home",
    name: "Minime Home — Google Business",
    sourceType: "google_business",
    placeId: "ChIJs4aOIAA72jARpEzgZ2UeY-0",
    url: "https://www.google.com/search?q=mini+me+home&newwindow=1&hl=th&authuser=0#mpd=~6106137595072343600/customers/reviews",
    enabled: true,
    lastScrapedAt: "2026-06-11T02:25:00.000Z",
    scrapeStatus: "success",
  },

  // ── Gord Kitchen (restaurant) ──
  {
    id: "gordkitchen-google-business",
    hotelId: "gord-kitchen",
    name: "Gord Kitchen — Google Business",
    sourceType: "google_business",
    placeId: "ChIJdZ73P6Y72jARoeYCF0n63DA",
    url: "https://www.google.com/search?sca_esv=4c68d80214e2d80a&rlz=1C1ZKTG_enTH951TH1036&cs=0&output=search&kgmid=/g/11rcv6d8r6&q=Gord+Chiangmai+Kitchen+%E0%B8%84%E0%B8%A3%E0%B8%B1%E0%B8%A7%E0%B8%81%E0%B8%AD%E0%B8%94%E0%B9%80%E0%B8%8A%E0%B8%B5%E0%B8%A2%E0%B8%87%E0%B9%83%E0%B8%AB%E0%B8%A1%E0%B9%88+-+Breakfast,+Brunch+%26+Lunch+in+the+garden&shem=rimspwouohc&shndl=30&source=sh/x/loc/uni/m1/1&kgs=bc26f2295cb1d6a9&utm_source=rimspwouohc,sh/x/loc/uni/m1/1#lrd=0x30da3ba63ff79e75:0x30dcfa491702e6a1,1",
    enabled: true,
    lastScrapedAt: "2026-06-12T00:00:00.000Z",
    scrapeStatus: "success",
  },

  // ── Glyn Chiangmai Thai Cuisine (restaurant) ──
  {
    id: "glynthai-google-business",
    hotelId: "glyn-thai-cuisine",
    name: "Glyn Chiangmai Thai Cuisine — Google Business",
    sourceType: "google_business",
    placeId: "ChIJa-Rb21U72jAR5o4fkgSYZTc",
    url: "https://www.google.com/search?q=glyn+chiangmai+thai+cuisine+%E0%B8%81%E0%B8%A5%E0%B8%B4%E0%B9%88%E0%B8%99%E0%B9%80%E0%B8%8A%E0%B8%B5%E0%B8%A2%E0%B8%87%E0%B9%83%E0%B8%AB%E0%B8%A1%E0%B9%88%E0%B9%84%E0%B8%97%E0%B8%A2%E0%B8%84%E0%B8%B9%E0%B8%8B%E0%B8%B5%E0%B8%99+%E2%80%93+breakfast%2C+brunch+%26+lunch+with+local+charm&newwindow=1&hl=th&authuser=0",
    enabled: true,
    lastScrapedAt: "2026-06-12T00:00:00.000Z",
    scrapeStatus: "success",
  },
];

export const SOURCE_BY_ID: Record<string, ReviewSource> = Object.fromEntries(
  REVIEW_SOURCES.map((s) => [s.id, s]),
);

export function sourceName(id: string): string {
  return SOURCE_BY_ID[id]?.name ?? id;
}
