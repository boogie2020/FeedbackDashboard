/**
 * The review corpus.
 *
 * Real reviews only. The hand-authored mock corpus that backed the Milestone 1
 * prototype was removed once real data was available — a dashboard that mixes
 * invented reviews with genuine guest feedback can't be read safely, since
 * nothing on screen distinguishes the two.
 *
 * Everything here comes from `reviews-scraped.ts`: 36 reviews across the 6
 * properties, collected in a one-off manual pass. Ongoing ingestion runs through
 * the official Google APIs in `src/lib/ingest` (see docs/google-reviews-api.md);
 * once persistence lands, pulled reviews will extend this same array.
 */
import type { Review } from "./types";
import { SCRAPED_REVIEWS } from "./reviews-scraped";

export const REVIEWS: Review[] = SCRAPED_REVIEWS;
