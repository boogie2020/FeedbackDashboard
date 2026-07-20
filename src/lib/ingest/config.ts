/**
 * Credentials + feature flags for the official Google review APIs.
 *
 * Nothing here throws at import time: an unconfigured deployment simply reports
 * `configured: false` and the ingestion factory falls back to the mock scraper,
 * so the dashboard keeps running exactly as it does today.
 */

export interface PlacesConfig {
  configured: boolean;
  apiKey: string;
  /** BCP-47 code asked of Google for translated review text. */
  languageCode: string;
}

export interface BusinessProfileConfig {
  configured: boolean;
  clientId: string;
  clientSecret: string;
  refreshToken: string;
  /** Optional pin to one GBP account; auto-discovered when unset. */
  accountId: string;
}

export function placesConfig(): PlacesConfig {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY ?? "";
  return {
    configured: apiKey.length > 0,
    apiKey,
    languageCode: process.env.GOOGLE_REVIEWS_LANGUAGE ?? "en",
  };
}

export function businessProfileConfig(): BusinessProfileConfig {
  const clientId = process.env.GOOGLE_GBP_CLIENT_ID ?? "";
  const clientSecret = process.env.GOOGLE_GBP_CLIENT_SECRET ?? "";
  const refreshToken = process.env.GOOGLE_GBP_REFRESH_TOKEN ?? "";
  return {
    configured: Boolean(clientId && clientSecret && refreshToken),
    clientId,
    clientSecret,
    refreshToken,
    accountId: process.env.GOOGLE_GBP_ACCOUNT_ID ?? "",
  };
}
