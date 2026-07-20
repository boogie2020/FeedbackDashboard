/**
 * Resolve the Google Place ID for each property, with automatic verification.
 *
 *   node scripts/resolve-place-ids.mjs
 *
 * Needs GOOGLE_PLACES_API_KEY (loaded from .env, or already exported).
 *
 * Place IDs are opaque and cannot be computed offline, so this searches for each
 * property by name. To avoid guessing between similarly named results, every
 * candidate is checked against the CID recovered from the ReviewTarget_*.txt
 * URLs the owner originally supplied: the Places API returns a `googleMapsUri`
 * of the form `https://maps.google.com/?cid=<CID>`, so a CID match is proof the
 * result is the same listing rather than a lookalike.
 *
 * Output is marked VERIFIED (CID matched) or UNVERIFIED (search hit, no CID
 * confirmation — check it by hand before trusting it).
 */
import { readFileSync } from "node:fs";

const SEARCH_ENDPOINT = "https://places.googleapis.com/v1/places:searchText";

const FIELD_MASK = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.googleMapsUri",
  "places.rating",
  "places.userRatingCount",
].join(",");

/**
 * CIDs decoded from the `ts` / `#lrd` / `#mpd` parameters of the original
 * Google URLs in ReviewTarget_*.txt. `placeId` is filled in where already known.
 */
const PROPERTIES = [
  {
    hotelId: "gord-chiangmai",
    sourceId: "gord-google-business",
    query: "Gord Chiangmai Hotel, Chiang Mai, Thailand",
    cid: "9958690618372191903",
  },
  {
    hotelId: "glyn-chiangmai",
    sourceId: "glyn-google-business",
    query: "Glyn Chiangmai, Chiang Mai, Thailand",
    cid: "17982095509524739455",
  },
  // The Minime URLs carry a `#mpd=~<id>` fragment, which is a Business Profile
  // management ID — NOT a CID. Treating it as one produced false mismatches, so
  // there is no CID to verify against; both were confirmed by hand instead
  // (each name returns exactly one Chiang Mai result, on the same soi as Gord).
  {
    hotelId: "minime-hub",
    sourceId: "minimehub-google-business",
    query: "Mini Me Hub, Chiang Mai, Thailand",
    cid: null,
  },
  {
    hotelId: "minime-home",
    sourceId: "minimehome-google-business",
    query: "Mini Me Home, Chiang Mai, Thailand",
    cid: null,
  },
  {
    hotelId: "gord-kitchen",
    sourceId: "gordkitchen-google-business",
    query: "Gord Chiangmai Kitchen, Chiang Mai, Thailand",
    cid: "3520964200522507937",
  },
  {
    hotelId: "glyn-thai-cuisine",
    sourceId: "glynthai-google-business",
    query: "Glyn Chiangmai Thai Cuisine, Chiang Mai, Thailand",
    cid: null, // not present in the source URL
    placeId: "ChIJa-Rb21U72jAR5o4fkgSYZTc", // supplied by the owner
  },
];

/** Minimal .env reader — avoids adding a dependency just for this script. */
function loadEnv() {
  if (process.env.GOOGLE_PLACES_API_KEY) return process.env.GOOGLE_PLACES_API_KEY;
  try {
    for (const line of readFileSync(new URL("../.env", import.meta.url), "utf8").split("\n")) {
      const match = line.match(/^\s*GOOGLE_PLACES_API_KEY\s*=\s*(.*)\s*$/);
      if (match) return match[1].trim().replace(/^["']|["']$/g, "");
    }
  } catch {
    /* no .env — fall through */
  }
  return "";
}

function cidFromMapsUri(uri) {
  return uri?.match(/[?&]cid=(\d+)/)?.[1] ?? null;
}

async function searchPlaces(apiKey, textQuery) {
  const response = await fetch(SEARCH_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": FIELD_MASK,
    },
    body: JSON.stringify({ textQuery, languageCode: "en", maxResultCount: 5 }),
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(`Places API ${response.status}: ${payload.error?.message ?? response.statusText}`);
  }
  return payload.places ?? [];
}

const apiKey = loadEnv();
if (!apiKey) {
  console.error(
    "GOOGLE_PLACES_API_KEY is not set.\n" +
      "Add it to .env, then re-run. See docs/google-reviews-api.md §1.",
  );
  process.exit(1);
}

const resolved = [];

for (const property of PROPERTIES) {
  if (property.placeId) {
    console.log(`\n${property.hotelId}\n  KNOWN      ${property.placeId} (already configured)`);
    resolved.push({ ...property, verified: true });
    continue;
  }

  let candidates;
  try {
    candidates = await searchPlaces(apiKey, property.query);
  } catch (error) {
    console.log(`\n${property.hotelId}\n  ERROR      ${error.message}`);
    continue;
  }

  const match = candidates.find((c) => cidFromMapsUri(c.googleMapsUri) === property.cid);
  const pick = match ?? candidates[0];

  if (!pick) {
    console.log(`\n${property.hotelId}\n  NOT FOUND  no results for "${property.query}"`);
    continue;
  }

  console.log(
    `\n${property.hotelId}\n` +
      `  ${match ? "VERIFIED  " : "UNVERIFIED"} ${pick.id}\n` +
      `             ${pick.displayName?.text ?? "?"} — ${pick.formattedAddress ?? "?"}\n` +
      `             ${pick.rating ?? "?"}★ from ${pick.userRatingCount ?? 0} reviews`,
  );
  if (!match) {
    console.log(
      `             ⚠ CID mismatch (expected ${property.cid}, got ${cidFromMapsUri(pick.googleMapsUri) ?? "none"}).\n` +
        `               Confirm by hand before using this ID.`,
    );
  }
  resolved.push({ ...property, placeId: pick.id, verified: Boolean(match) });
}

console.log("\n\nPaste into REVIEW_SOURCES in src/lib/hotels.ts:\n");
for (const r of resolved) {
  console.log(`  // ${r.sourceId}${r.verified ? "" : "  ← UNVERIFIED, check first"}`);
  console.log(`  placeId: "${r.placeId}",`);
}
