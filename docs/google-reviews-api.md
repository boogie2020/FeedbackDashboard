# Google review ingestion — setup

The dashboard pulls reviews through Google's official APIs (`src/lib/ingest`),
not by scraping listing pages. Two providers implement the same interface and
the factory picks the best one available per source.

| | Places API (New) | Business Profile API |
|---|---|---|
| Reviews returned | **Max 5**, no pagination | **All**, paginated |
| Owner replies | Not exposed | Included, and repliable |
| Auth | API key | OAuth (`business.manage`) as the owner |
| Ownership needed | No | Yes |
| Extra approval | None | **Quota request, ~days** |
| Cost | Billed per Place Details call | Free |

Precedence per source: Business Profile → Places → mock data.

---

## 1. Places API (works today)

1. In [Google Cloud Console](https://console.cloud.google.com/) select project
   `reviewdashboard-8d31a`.
2. **APIs & Services → Library →** enable **Places API (New)**.
   (The legacy "Places API" is a different product and won't work.)
3. Confirm billing is enabled on the project — Place Details calls are billed.
4. **Credentials → Create credentials → API key.** Restrict it:
   - *Application restrictions*: **None** (this key is used server-side; an
     HTTP-referrer restriction would break it).
   - *API restrictions*: **Places API (New)** only.
5. Put it in `.env`:
   ```
   GOOGLE_PLACES_API_KEY="AIza..."
   ```

### Place IDs

Each source needs a `placeId` in `REVIEW_SOURCES` (`src/lib/hotels.ts`).
Glyn Chiangmai Thai Cuisine is already set to `ChIJa-Rb21U72jAR5o4fkgSYZTc`.

Once the key is in `.env`, resolve the remaining five in one shot:

```bash
npm run place-ids
```

The script searches for each property by name and verifies the hit against the
CID decoded from the original `ReviewTarget_*.txt` URLs — a CID match proves the
result is the same listing, not a similarly named one. Results are printed as
`VERIFIED` or `UNVERIFIED`; only paste the verified ones in without checking.

CIDs recovered from the supplied URLs, for reference:

| Property | CID | Source of the CID |
|---|---|---|
| Gord Chiangmai | `9958690618372191903` | `ts=` param (ftid `0x30da3b0c889675e5:0x8a34605aa016f69f`) |
| Glyn Chiangmai | `17982095509524739455` | `ts=` param (ftid `0x30da3b006fa3b98f:0xf98d3c97ba5e757f`) |
| Minime Hub | `400003501028149937` | `#mpd=~` fragment |
| Minime Home | `6106137595072343600` | `#mpd=~` fragment |
| Gord Kitchen | `3520964200522507937` | `#lrd=` fragment |
| Glyn Thai Cuisine | — | Place ID supplied directly |

The manual alternative is the
[Place ID finder](https://developers.google.com/maps/documentation/places/web-service/place-id).

Verify:

```bash
curl -s "https://places.googleapis.com/v1/places/ChIJa-Rb21U72jAR5o4fkgSYZTc" \
  -H "X-Goog-Api-Key: $GOOGLE_PLACES_API_KEY" \
  -H "X-Goog-FieldMask: id,displayName,rating,userRatingCount,reviews"
```

---

## 2. Business Profile API (the real target)

The APIs are enabled per-project but ship with a **default quota of zero** —
every call returns 429 until Google approves your access request.

**Order matters.** Do NOT apply first. Google's most common rejection reason is a
project mismatch: the project number on the form must be the same project where
the APIs are enabled *and* where the OAuth client already exists. So enable and
configure everything, then apply last.

Eligibility gate: the Business Profile must be **verified and active for 60+
days** and have an associated website.

### 2a. Enable the APIs

**APIs & Services → Library**, then search and enable each of these eight:

| API | Notes |
|---|---|
| Google My Business API | **The legacy v4 surface — reviews live here** |
| My Business Account Management API | Account discovery |
| My Business Business Information API | Location lookup by Place ID |
| My Business Lodging API | |
| My Business Place Actions API | |
| My Business Notifications API | |
| My Business Verifications API | |
| My Business Q&A API | |

Only the first three are used by this app, but the access request grants quota
across all eight, and applying with a partial set invites a rejection.

### 2b. Configure OAuth

1. **APIs & Services → OAuth consent screen.** Fill it in completely — an
   unconfigured consent screen is a documented rejection reason.
2. Add the scope `https://www.googleapis.com/auth/business.manage`.
3. **Credentials → Create credentials → OAuth client ID.** Choose *Web
   application* and register `https://developers.google.com/oauthplayground` as
   an authorized redirect URI if you plan to mint the token there. Note the
   client ID and secret.

### 2c. Apply for access

Submit the **GBP API contact form** linked from
[the prerequisites page](https://developers.google.com/my-business/content/prereqs),
selecting **"Application for Basic API Access"** from the dropdown. You need:

- Cloud project **number**: `631251430341`
- Submission from an email that is an **owner or manager** on the verified
  Business Profile

Google replies by email. To check status without waiting: **APIs & Services →
Google My Business API → Quotas.** `0 QPM` = not approved; `300 QPM` = approved.
If quota reads 0, do *not* file a quota-increase request — that is a different
process and will not grant access.

### 2d. Mint a refresh token

Once approved, sign in **as the business owner** at the
[OAuth Playground](https://developers.google.com/oauthplayground/): gear icon →
"Use your own OAuth credentials" → paste client ID/secret → authorize the
`business.manage` scope → exchange the code → copy the **refresh** token.

Then fill in `.env`:
   ```
   GOOGLE_GBP_CLIENT_ID="....apps.googleusercontent.com"
   GOOGLE_GBP_CLIENT_SECRET="..."
   GOOGLE_GBP_REFRESH_TOKEN="1//..."
   GOOGLE_GBP_ACCOUNT_ID=""   # optional; auto-discovered
   ```

Once set, sources switch to Business Profile automatically. The provider matches
each source's `placeId` against `metadata.placeId` on your GBP locations, so no
extra IDs are needed — set `googleLocationId` on a source only to skip that
lookup.

---

## 3. Deploying

Do **not** inline these into `apphosting.yaml`; the API key and refresh token are
real secrets. Use Secret Manager:

```bash
firebase apphosting:secrets:set GOOGLE_PLACES_API_KEY
firebase apphosting:secrets:set GOOGLE_GBP_CLIENT_SECRET
firebase apphosting:secrets:set GOOGLE_GBP_REFRESH_TOKEN
```

then reference them in `apphosting.yaml` (see the commented block there).

---

## Known limits

- **Places caps at 5 reviews.** No workaround exists; this is why Business
  Profile matters for a review dashboard.
- **Ingested reviews are not yet persisted.** `POST /api/sources/:id/scrape`
  returns the fetched reviews and reports duplicates against the committed
  corpus, but there is no database write — that lands with the Prisma milestone.
  Until then a refresh shows counts without changing dashboard totals.
- **GBP gives no language code.** Bilingual comments are split on Google's
  `(Translated by Google)` / `(Original)` markers; language is inferred
  downstream rather than reported by the API.
