import crypto from "crypto";
import {
  GBP_STATE_TTL_SECONDS,
  GbpIntegrationError,
  acquireGbpReviewsRefreshLock,
  consumeOAuthStateIfNonceMatches,
  deleteEncryptedTokenBundle,
  isGbpEncryptionConfigured,
  isGbpRedisConfigured,
  loadCachedGbpReviews,
  loadEncryptedTokenBundle,
  logGbpEvent,
  redactSensitive,
  releaseGbpReviewsRefreshLock,
  saveCachedGbpReviews,
  saveEncryptedTokenBundle,
  saveOAuthState,
  sha256Hex,
  type GbpReviewsCacheRecord,
} from "./gbpStore";
import {
  HOMEPAGE_GOOGLE_REVIEWS_LIMIT,
  HYPERTUNE_GOOGLE_MAPS_URL,
  TESTIMONIALS_GOOGLE_REVIEWS_LIMIT,
  isExcludedFromHomepageReviews,
  selectDetailedGoogleReviews,
  selectRecentEligibleGoogleReviews,
  type PublicGoogleReview,
  type PublicGoogleReviewsResponse,
} from "../utils/googleReviewsSelection";

export const EXPECTED_GBP_REDIRECT_URI = "https://hypertunegarage.pk/api/google-reviews/oauth/callback";
export const GBP_OAUTH_SCOPE = "https://www.googleapis.com/auth/business.manage";
export const GBP_CALLBACK_COOKIE_PATH = "/api/google-reviews/oauth/callback";
export const GBP_STATE_COOKIE_NAME = "htg_gbp_oauth_nonce";

const GOOGLE_AUTH_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";
const GOOGLE_REVOKE_ENDPOINT = "https://oauth2.googleapis.com/revoke";
const GBP_ACCOUNTS_ENDPOINT = "https://mybusinessaccountmanagement.googleapis.com/v1/accounts";
export const GBP_LOCATIONS_ENDPOINT =
  "https://mybusinessbusinessinformation.googleapis.com/v1/accounts/-/locations";
export const GBP_LOCATIONS_READ_MASK =
  "name,title,storefrontAddress,websiteUri,phoneNumbers,categories,metadata,openInfo";
const GBP_LOCATIONS_PAGE_SIZE = 100;
export const GBP_REVIEWS_API_BASE = "https://businessprofilereviews.googleapis.com/v1alpha";
export const HYPERTUNE_TARGET_LOCATION_ID = "1599106850463624811";
export const HYPERTUNE_TARGET_LOCATION_NAME = `locations/${HYPERTUNE_TARGET_LOCATION_ID}`;
export const HYPERTUNE_EXPECTED_MAPS_CID = "17560337124718439273";
export const GBP_REVIEWS_PAGE_SIZE = 50;
export const GBP_REVIEWS_ORDER_BY = "updateTime desc";
export const MAX_REVIEW_PAGES = 100;
const GOOGLE_HTTP_TIMEOUT_MS = 10000;
const REVOKE_HTTP_TIMEOUT_MS = 5000;
const MAX_ACCOUNT_PAGES = 5;
export const MAX_LOCATION_PAGES = 10;
const GBP_LOCATION_NAME_REGEX =
  /^(?:accounts\/[A-Za-z0-9_-]{1,64}\/)?locations\/[A-Za-z0-9_-]{1,128}$/;
const GBP_REVIEW_NAME_REGEX = /^locations\/[A-Za-z0-9_-]{1,64}\/reviews\/[A-Za-z0-9_-]{1,256}$/;

function hasRequiredGbpScope(scope: string): boolean {
  if (typeof scope !== "string" || scope.trim().length === 0) {
    return false;
  }
  return scope.split(/\s+/).filter(Boolean).includes(GBP_OAUTH_SCOPE);
}

export interface GbpOAuthEnvConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

export interface GbpAccountSummary {
  name: string;
  accountName: string | null;
  type: string | null;
  role: string | null;
  verificationState: string | null;
  vettedState: string | null;
}

export interface GbpStorefrontAddress {
  regionCode?: string;
  languageCode?: string;
  postalCode?: string;
  sortingCode?: string;
  administrativeArea?: string;
  locality?: string;
  sublocality?: string;
  addressLines?: string[];
}

export interface GbpPhoneNumbers {
  primaryPhone?: string;
  additionalPhones?: string[];
}

export interface GbpCategorySummary {
  name?: string;
  displayName?: string;
}

export interface GbpCategories {
  primaryCategory?: GbpCategorySummary;
  additionalCategories?: GbpCategorySummary[];
}

export interface GbpLocationMetadata {
  canDelete?: boolean;
  canOperateHealthData?: boolean;
  canOperateLocalPost?: boolean;
  canOperateLodgingData?: boolean;
  duplicateLocation?: string;
  hasGoogleUpdated?: boolean;
  hasPendingEdits?: boolean;
  hasVoiceOfMerchant?: boolean;
  mapsUri?: string;
  newReviewUri?: string;
  placeId?: string;
}

export interface GbpOpeningDate {
  year?: number;
  month?: number;
  day?: number;
}

export interface GbpOpenInfo {
  status?: string;
  canReopen?: boolean;
  openingDate?: GbpOpeningDate;
}

export interface GbpLocationSummary {
  name: string;
  title?: string;
  storefrontAddress?: GbpStorefrontAddress;
  websiteUri?: string;
  phoneNumbers?: GbpPhoneNumbers;
  categories?: GbpCategories;
  metadata?: GbpLocationMetadata;
  openInfo?: GbpOpenInfo;
}

export interface GbpVerifiedLocationSummary {
  name: string;
  locationId: string;
  title: string;
  locality?: string;
  regionCode?: string;
  mapsCid: string;
}

export interface GbpReviewSummary {
  averageRating: number;
  reviewCount: number;
}

export interface GbpReviewerInfo {
  displayName?: string;
  profilePhotoUri?: string;
}

export interface GbpReviewReplyInfo {
  comment?: string;
  updateTime?: string;
  reviewReplyState?: string;
}

export interface GbpNormalizedReview {
  name: string;
  reviewId?: string;
  reviewer?: GbpReviewerInfo;
  starRating: number;
  comment?: string;
  createTime?: string;
  updateTime?: string;
  reviewReply?: GbpReviewReplyInfo;
  reviewReplyUrl?: string;
}

export interface GbpReviewsPayload {
  retrievedAt: string;
  location: GbpVerifiedLocationSummary;
  summary: GbpReviewSummary;
  totalSize: number | null;
  retrievedCount: number;
  complete: boolean;
  reviews: GbpNormalizedReview[];
}

export interface GbpReviewsCacheInfo {
  status: "fresh" | "stale_fallback" | "miss";
  cachedAt: string | null;
  stale: boolean;
  refreshErrorCode?: string;
  writeError?: string;
}

export interface GbpReviewsAdminResult extends GbpReviewsPayload {
  cache: GbpReviewsCacheInfo;
}

export interface GbpConfigReadiness {
  googleClientIdSet: boolean;
  googleClientSecretSet: boolean;
  googleRedirectUriSet: boolean;
  googleRedirectUriExactMatch: boolean;
  upstashRedisConfigured: boolean;
  encryptionKeyConfigured: boolean;
  adminTokenConfigured: boolean;
  readyForOAuth: boolean;
}

export function getGbpAdminToken(): string | null {
  const token = process.env.GBP_ADMIN_TOKEN?.trim();
  return token && token.length > 0 ? token : null;
}

export function getGbpConfigReadiness(): GbpConfigReadiness {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const redirectUri = process.env.GOOGLE_REDIRECT_URI?.trim();
  const upstashRedisConfigured = isGbpRedisConfigured();
  const encryptionKeyConfigured = isGbpEncryptionConfigured();
  const adminTokenConfigured = getGbpAdminToken() !== null;
  const googleRedirectUriExactMatch = redirectUri === EXPECTED_GBP_REDIRECT_URI;

  return {
    googleClientIdSet: Boolean(clientId),
    googleClientSecretSet: Boolean(clientSecret),
    googleRedirectUriSet: Boolean(redirectUri),
    googleRedirectUriExactMatch,
    upstashRedisConfigured,
    encryptionKeyConfigured,
    adminTokenConfigured,
    readyForOAuth:
      Boolean(clientId) &&
      Boolean(clientSecret) &&
      googleRedirectUriExactMatch &&
      upstashRedisConfigured &&
      encryptionKeyConfigured &&
      adminTokenConfigured,
  };
}

export function getGbpOAuthConfigOrThrow(): GbpOAuthEnvConfig {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const redirectUri = process.env.GOOGLE_REDIRECT_URI?.trim();

  if (!clientId || !clientSecret || !redirectUri) {
    throw new GbpIntegrationError(
      "Google OAuth environment variables are not fully configured.",
      503,
      "oauth_not_configured"
    );
  }

  if (redirectUri !== EXPECTED_GBP_REDIRECT_URI) {
    throw new GbpIntegrationError(
      "GOOGLE_REDIRECT_URI does not match the required callback URI.",
      503,
      "oauth_redirect_uri_mismatch"
    );
  }

  return {
    clientId,
    clientSecret,
    redirectUri,
  };
}

function createBase64UrlRandom(bytes: number = 32): string {
  return crypto.randomBytes(bytes).toString("base64url");
}

function createPkceChallenge(codeVerifier: string): string {
  return crypto.createHash("sha256").update(codeVerifier, "ascii").digest("base64url");
}

export function parseCookieHeader(cookieHeader: unknown): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (typeof cookieHeader !== "string" || cookieHeader.length === 0 || cookieHeader.length > 8192) {
    return cookies;
  }

  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const eqIndex = part.indexOf("=");
    if (eqIndex <= 0) continue;
    const rawName = part.slice(0, eqIndex).trim();
    const rawValue = part.slice(eqIndex + 1).trim();
    if (!rawName || rawName.length > 128) continue;
    // RFC 6265 §5.4: retain the first matching cookie (most specific path first)
    if (Object.prototype.hasOwnProperty.call(cookies, rawName)) continue;
    try {
      cookies[rawName] = decodeURIComponent(rawValue);
    } catch {
      cookies[rawName] = rawValue;
    }
  }
  return cookies;
}

export function buildStateCookieHeader(nonce: string): string {
  return `${GBP_STATE_COOKIE_NAME}=${encodeURIComponent(nonce)}; HttpOnly; Secure; SameSite=Lax; Path=${GBP_CALLBACK_COOKIE_PATH}; Max-Age=${GBP_STATE_TTL_SECONDS}`;
}

export function buildClearStateCookieHeader(): string {
  return `${GBP_STATE_COOKIE_NAME}=; HttpOnly; Secure; SameSite=Lax; Path=${GBP_CALLBACK_COOKIE_PATH}; Max-Age=0`;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function renderOAuthConnectHtml(options?: { errorMessage?: string }): string {
  const errorBlock = options?.errorMessage
    ? `<p class="error" role="alert">${escapeHtml(options.errorMessage)}</p>`
    : "";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Connect Google Business Profile | HyperTune Garage</title>
  <style>
    body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#05080e;color:#e2e8f0;font-family:system-ui,-apple-system,sans-serif;padding:24px;}
    main{max-width:460px;width:100%;background:#0b121e;border:1px solid #1e293b;border-radius:16px;padding:28px;}
    h1{font-size:21px;margin:0 0 10px;color:#ffffff;}
    p{font-size:14px;line-height:1.55;color:#cbd5e1;margin:0 0 16px;}
    label{display:block;font-size:13px;font-weight:600;color:#e2e8f0;margin-bottom:6px;}
    input[type="password"]{width:100%;box-sizing:border-box;background:#070c14;border:1px solid #334155;border-radius:10px;color:#f8fafc;padding:11px 12px;font-size:14px;margin-bottom:14px;}
    input[type="password"]:focus{outline:2px solid #22d3ee;outline-offset:1px;}
    button{width:100%;background:#22d3ee;color:#041018;border:0;border-radius:10px;padding:12px 16px;font-size:14px;font-weight:700;cursor:pointer;}
    button:hover{background:#67e8f9;}
    .error{font-size:13px;color:#fcd34d;background:#1c1406;border:1px solid #78350f;border-radius:10px;padding:10px 12px;margin-bottom:14px;}
    .note{font-size:12px;color:#94a3b8;margin-top:14px;margin-bottom:0;}
  </style>
</head>
<body>
  <main>
    <h1>Connect Google Business Profile</h1>
    <p>Enter your server admin token to start the OAuth authorization flow in this browser session.</p>
    ${errorBlock}
    <form method="POST" action="/api/google-reviews/oauth/start/" autocomplete="off">
      <label for="adminToken">Admin Token</label>
      <input id="adminToken" name="adminToken" type="password" autocomplete="off" required />
      <button type="submit">Continue to Google Authorization</button>
    </form>
    <p class="note">Your token is verified server-side only and is never stored in your browser or placed in a URL.</p>
  </main>
</body>
</html>`;
}

export function renderOAuthCallbackHtml(options: {
  ok: boolean;
  heading: string;
  message: string;
  detail?: string;
}): string {
  const accent = options.ok ? "#22d3ee" : "#f59e0b";
  const badge = options.ok ? "Authorized" : "Action Required";
  const detailBlock = options.detail
    ? `<p class="detail">${escapeHtml(options.detail)}</p>`
    : "";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>${escapeHtml(options.heading)} | HyperTune Garage</title>
  <style>
    body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#05080e;color:#e2e8f0;font-family:system-ui,-apple-system,sans-serif;padding:24px;}
    main{max-width:520px;width:100%;background:#0b121e;border:1px solid #1e293b;border-radius:16px;padding:28px;}
    .badge{display:inline-block;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:${accent};border:1px solid ${accent};border-radius:999px;padding:4px 10px;margin-bottom:14px;}
    h1{font-size:22px;margin:0 0 12px;color:#ffffff;}
    p{font-size:14px;line-height:1.6;color:#cbd5e1;margin:0 0 12px;}
    .detail{font-size:13px;color:#94a3b8;background:#070c14;border:1px solid #1e293b;border-radius:10px;padding:12px;}
    a{color:#22d3ee;font-size:13px;font-weight:600;text-decoration:none;}
  </style>
</head>
<body>
  <main>
    <span class="badge">${escapeHtml(badge)}</span>
    <h1>${escapeHtml(options.heading)}</h1>
    <p>${escapeHtml(options.message)}</p>
    ${detailBlock}
    <a href="/">Return to HyperTune Garage</a>
  </main>
</body>
</html>`;
}

export async function initiateGbpOAuthFlow(): Promise<{
  authorizationUrl: string;
  stateCookieHeader: string;
  expiresInSeconds: number;
  redirectUri: string;
  scope: string;
}> {
  const oauthConfig = getGbpOAuthConfigOrThrow();
  if (!isGbpRedisConfigured()) {
    throw new GbpIntegrationError(
      "Upstash Redis must be configured before starting OAuth.",
      503,
      "redis_not_configured"
    );
  }
  if (!isGbpEncryptionConfigured()) {
    throw new GbpIntegrationError(
      "GBP_TOKEN_ENCRYPTION_KEY must be configured before starting OAuth.",
      503,
      "encryption_key_missing"
    );
  }

  const state = createBase64UrlRandom(32);
  const nonce = createBase64UrlRandom(32);
  const codeVerifier = createBase64UrlRandom(32);
  const codeChallenge = createPkceChallenge(codeVerifier);
  const now = Date.now();

  await saveOAuthState(
    state,
    {
      nonceHash: sha256Hex(nonce),
      codeVerifier,
      createdAt: now,
      expiresAt: now + GBP_STATE_TTL_SECONDS * 1000,
    },
    GBP_STATE_TTL_SECONDS
  );

  const params = new URLSearchParams({
    client_id: oauthConfig.clientId,
    redirect_uri: oauthConfig.redirectUri,
    response_type: "code",
    scope: GBP_OAUTH_SCOPE,
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "false",
    state,
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
  });

  logGbpEvent("info", "oauth_start_issued", {
    expiresInSeconds: GBP_STATE_TTL_SECONDS,
  });

  return {
    authorizationUrl: `${GOOGLE_AUTH_ENDPOINT}?${params.toString()}`,
    stateCookieHeader: buildStateCookieHeader(nonce),
    expiresInSeconds: GBP_STATE_TTL_SECONDS,
    redirectUri: oauthConfig.redirectUri,
    scope: GBP_OAUTH_SCOPE,
  };
}

interface TokenExchangeResponse {
  accessToken: string;
  refreshToken?: string;
  scope: string;
  tokenType: string;
  expiresIn: number;
}

async function exchangeAuthorizationCode(
  code: string,
  codeVerifier: string,
  oauthConfig: GbpOAuthEnvConfig
): Promise<TokenExchangeResponse> {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    code_verifier: codeVerifier,
    client_id: oauthConfig.clientId,
    client_secret: oauthConfig.clientSecret,
    redirect_uri: oauthConfig.redirectUri,
  });

  let resp: Response;
  try {
    resp = await fetch(GOOGLE_TOKEN_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
      signal: AbortSignal.timeout(GOOGLE_HTTP_TIMEOUT_MS),
    });
  } catch (err) {
    logGbpEvent("error", "oauth_token_exchange_network_error", {
      errorType: err instanceof Error ? err.name : "UnknownError",
    });
    throw new GbpIntegrationError(
      "Unable to reach Google OAuth token endpoint.",
      502,
      "token_endpoint_unreachable"
    );
  }

  let data: Record<string, unknown>;
  try {
    data = (await resp.json()) as Record<string, unknown>;
  } catch {
    logGbpEvent("error", "oauth_token_exchange_bad_json", {
      upstreamStatus: resp.status,
    });
    throw new GbpIntegrationError(
      "Google OAuth token endpoint returned an invalid response.",
      502,
      "token_endpoint_invalid_json"
    );
  }

  if (!resp.ok || typeof data.access_token !== "string" || !data.access_token) {
    const errCode = typeof data.error === "string" ? data.error : "token_exchange_failed";
    logGbpEvent("warn", "oauth_token_exchange_rejected", {
      upstreamStatus: resp.status,
      errorCode: redactSensitive(errCode, [oauthConfig.clientSecret, code, codeVerifier]),
    });
    throw new GbpIntegrationError(
      "Google rejected the authorization code exchange.",
      400,
      "token_exchange_rejected"
    );
  }

  return {
    accessToken: data.access_token,
    refreshToken: typeof data.refresh_token === "string" && data.refresh_token.length > 0 ? data.refresh_token : undefined,
    scope: typeof data.scope === "string" ? data.scope : "",
    tokenType: typeof data.token_type === "string" ? data.token_type : "Bearer",
    expiresIn: typeof data.expires_in === "number" ? data.expires_in : 3600,
  };
}

async function refreshAccessToken(
  refreshToken: string,
  oauthConfig: GbpOAuthEnvConfig
): Promise<{ accessToken: string; expiresIn: number; scope: string }> {
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: refreshToken,
    client_id: oauthConfig.clientId,
    client_secret: oauthConfig.clientSecret,
  });

  let resp: Response;
  try {
    resp = await fetch(GOOGLE_TOKEN_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
      signal: AbortSignal.timeout(GOOGLE_HTTP_TIMEOUT_MS),
    });
  } catch (err) {
    logGbpEvent("error", "oauth_refresh_network_error", {
      errorType: err instanceof Error ? err.name : "UnknownError",
    });
    throw new GbpIntegrationError(
      "Unable to reach Google OAuth token endpoint.",
      502,
      "token_endpoint_unreachable"
    );
  }

  let data: Record<string, unknown>;
  try {
    data = (await resp.json()) as Record<string, unknown>;
  } catch {
    throw new GbpIntegrationError(
      "Google OAuth token endpoint returned an invalid response.",
      502,
      "token_endpoint_invalid_json"
    );
  }

  if (!resp.ok || typeof data.access_token !== "string" || !data.access_token) {
    const rawErr = typeof data.error === "string" ? data.error : "refresh_failed";
    logGbpEvent("warn", "oauth_refresh_rejected", {
      upstreamStatus: resp.status,
      errorCode: redactSensitive(rawErr, [oauthConfig.clientSecret, refreshToken]),
    });
    if (rawErr === "invalid_grant") {
      throw new GbpIntegrationError(
        "Stored Google authorization is expired or revoked. Re-run OAuth authorization.",
        401,
        "oauth_invalid_grant"
      );
    }
    throw new GbpIntegrationError(
      "Unable to refresh Google OAuth access token.",
      502,
      "oauth_refresh_failed"
    );
  }

  return {
    accessToken: data.access_token,
    expiresIn: typeof data.expires_in === "number" ? data.expires_in : 3600,
    scope: typeof data.scope === "string" ? data.scope : GBP_OAUTH_SCOPE,
  };
}

export async function listAuthorizedGbpAccounts(accessToken: string): Promise<GbpAccountSummary[]> {
  const accounts: GbpAccountSummary[] = [];
  let pageToken: string | undefined;

  for (let page = 0; page < MAX_ACCOUNT_PAGES; page++) {
    const url = new URL(GBP_ACCOUNTS_ENDPOINT);
    url.searchParams.set("pageSize", "20");
    if (pageToken) {
      url.searchParams.set("pageToken", pageToken);
    }

    let resp: Response;
    try {
      resp = await fetch(url.toString(), {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        signal: AbortSignal.timeout(GOOGLE_HTTP_TIMEOUT_MS),
      });
    } catch (err) {
      logGbpEvent("error", "gbp_accounts_network_error", {
        errorType: err instanceof Error ? err.name : "UnknownError",
      });
      throw new GbpIntegrationError(
        "Unable to reach Google Business Profile Account Management API.",
        502,
        "gbp_accounts_unreachable"
      );
    }

    let data: Record<string, unknown>;
    try {
      data = (await resp.json()) as Record<string, unknown>;
    } catch {
      throw new GbpIntegrationError(
        "Google Business Profile API returned invalid JSON.",
        502,
        "gbp_accounts_invalid_json"
      );
    }

    if (!resp.ok) {
      const apiErrObj =
        typeof data.error === "object" && data.error !== null
          ? (data.error as { status?: unknown })
          : null;
      const rawErrStatus = typeof apiErrObj?.status === "string" ? apiErrObj.status : "API_ERROR";
      const errStatus =
        redactSensitive(rawErrStatus, [accessToken])
          .slice(0, 64)
          .replace(/[^A-Z0-9_]/gi, "") || "API_ERROR";

      logGbpEvent("warn", "gbp_accounts_api_error", {
        upstreamStatus: resp.status,
        errorStatus: errStatus,
      });

      if (resp.status === 401) {
        throw new GbpIntegrationError(
          "Google rejected the access token for the Account Management API.",
          401,
          "gbp_accounts_unauthorized"
        );
      }
      if (resp.status === 403) {
        throw new GbpIntegrationError(
          "Google Business Profile Account Management API access was denied. Confirm the API is enabled and quota is allocated.",
          403,
          "gbp_accounts_forbidden"
        );
      }
      if (resp.status === 429) {
        throw new GbpIntegrationError(
          "Google Business Profile Account Management API quota or rate limit exceeded.",
          429,
          "gbp_accounts_rate_limited"
        );
      }

      throw new GbpIntegrationError(
        "Google Business Profile Account Management API request failed.",
        502,
        "gbp_accounts_failed"
      );
    }

    const rawAccounts = Array.isArray(data.accounts) ? data.accounts : [];
    for (const item of rawAccounts) {
      if (typeof item !== "object" || item === null) continue;
      const a = item as Record<string, unknown>;
      if (typeof a.name !== "string" || !/^accounts\/[A-Za-z0-9_-]{1,64}$/.test(a.name)) {
        continue;
      }
      accounts.push({
        name: a.name,
        accountName: typeof a.accountName === "string" ? a.accountName : null,
        type: typeof a.type === "string" ? a.type : null,
        role: typeof a.role === "string" ? a.role : null,
        verificationState: typeof a.verificationState === "string" ? a.verificationState : null,
        vettedState: typeof a.vettedState === "string" ? a.vettedState : null,
      });
    }

    const nextPageToken = typeof data.nextPageToken === "string" ? data.nextPageToken : "";
    if (!nextPageToken) {
      break;
    }
    pageToken = nextPageToken;
  }

  return accounts;
}

export async function handleGbpOAuthCallback(options: {
  query: Record<string, unknown>;
  cookieHeader: unknown;
}): Promise<{ status: number; html: string; clearCookieHeader: string }> {
  const clearCookieHeader = buildClearStateCookieHeader();
  const cookies = parseCookieHeader(options.cookieHeader);
  const nonceCookie = cookies[GBP_STATE_COOKIE_NAME];

  const rawError = options.query.error;
  const rawState = options.query.state;
  const rawCode = options.query.code;

  if (typeof rawError === "string" && rawError.length > 0) {
    if (
      typeof rawState === "string" &&
      /^[A-Za-z0-9_-]{20,256}$/.test(rawState) &&
      typeof nonceCookie === "string" &&
      /^[A-Za-z0-9_-]{20,256}$/.test(nonceCookie)
    ) {
      await consumeOAuthStateIfNonceMatches(rawState, nonceCookie).catch(() => null);
    }
    logGbpEvent("warn", "oauth_callback_denied", {
      errorCode: rawError.slice(0, 64).replace(/[^A-Za-z0-9_.-]/g, ""),
    });
    return {
      status: 400,
      clearCookieHeader,
      html: renderOAuthCallbackHtml({
        ok: false,
        heading: "Authorization Cancelled or Denied",
        message: "Google did not complete authorization for HyperTune Garage.",
        detail: "No credentials were stored. You can restart the OAuth flow when ready.",
      }),
    };
  }

  if (
    typeof rawState !== "string" ||
    !/^[A-Za-z0-9_-]{20,256}$/.test(rawState) ||
    typeof rawCode !== "string" ||
    rawCode.length === 0 ||
    rawCode.length > 2048
  ) {
    return {
      status: 400,
      clearCookieHeader,
      html: renderOAuthCallbackHtml({
        ok: false,
        heading: "Invalid Authorization Callback",
        message: "Required OAuth callback parameters were missing or malformed.",
        detail: "Please restart the OAuth authorization flow from the admin launcher.",
      }),
    };
  }

  if (!nonceCookie || !/^[A-Za-z0-9_-]{20,256}$/.test(nonceCookie)) {
    return {
      status: 400,
      clearCookieHeader,
      html: renderOAuthCallbackHtml({
        ok: false,
        heading: "Authorization Session Missing",
        message: "The browser verification cookie was missing or expired.",
        detail: "Restart the OAuth authorization flow in the same browser session.",
      }),
    };
  }

  let oauthConfig: GbpOAuthEnvConfig;
  try {
    oauthConfig = getGbpOAuthConfigOrThrow();
  } catch (err) {
    const status = err instanceof GbpIntegrationError ? err.status : 503;
    return {
      status,
      clearCookieHeader,
      html: renderOAuthCallbackHtml({
        ok: false,
        heading: "Integration Not Configured",
        message: "Server-side Google OAuth configuration is incomplete.",
      }),
    };
  }

  // Validate browser nonce binding BEFORE atomic state deletion (single-use; fail closed if Redis unavailable)
  let consumeResult;
  try {
    consumeResult = await consumeOAuthStateIfNonceMatches(rawState, nonceCookie);
  } catch {
    return {
      status: 503,
      clearCookieHeader,
      html: renderOAuthCallbackHtml({
        ok: false,
        heading: "Temporary Storage Unavailable",
        message: "The authorization state store could not be reached.",
        detail: "No credentials were exchanged or stored. Retry once Upstash Redis is available.",
      }),
    };
  }

  if (consumeResult.status === "mismatch") {
    logGbpEvent("warn", "oauth_callback_nonce_mismatch");
    return {
      status: 403,
      clearCookieHeader,
      html: renderOAuthCallbackHtml({
        ok: false,
        heading: "Authorization Verification Failed",
        message: "Browser binding verification failed for this OAuth callback.",
        detail: "Please restart the OAuth authorization flow in the original browser session.",
      }),
    };
  }

  if (consumeResult.status !== "ok" || Date.now() > consumeResult.record.expiresAt) {
    return {
      status: 400,
      clearCookieHeader,
      html: renderOAuthCallbackHtml({
        ok: false,
        heading: "Authorization State Expired or Invalid",
        message: "This authorization state is invalid, expired, or has already been used.",
        detail: "Please initiate a new OAuth authorization request.",
      }),
    };
  }

  const storedState = consumeResult.record;

  let exchanged: TokenExchangeResponse;
  try {
    exchanged = await exchangeAuthorizationCode(rawCode, storedState.codeVerifier, oauthConfig);
  } catch (err) {
    const status = err instanceof GbpIntegrationError ? err.status : 502;
    return {
      status,
      clearCookieHeader,
      html: renderOAuthCallbackHtml({
        ok: false,
        heading: "Token Exchange Failed",
        message: "HyperTune Garage could not exchange the authorization code with Google.",
        detail: "Please retry authorization and verify Google OAuth credentials and redirect URI.",
      }),
    };
  }

  if (!hasRequiredGbpScope(exchanged.scope)) {
    logGbpEvent("warn", "oauth_callback_missing_scope", {
      scopeProvided: exchanged.scope.trim().length > 0,
    });
    return {
      status: 400,
      clearCookieHeader,
      html: renderOAuthCallbackHtml({
        ok: false,
        heading: "Required Permission Missing",
        message: "Google did not grant the required Business Profile management permission.",
        detail: "No credentials were stored. Restart authorization and approve the requested Business Profile access.",
      }),
    };
  }

  // Persist encrypted refresh token (fail closed if Redis or encryption key is unavailable)
  const nowIso = new Date().toISOString();
  let storedTokenSaved = false;
  let reusedExistingRefreshToken = false;
  try {
    if (exchanged.refreshToken) {
      let existingConnectedAt: string | undefined;
      try {
        const existing = await loadEncryptedTokenBundle();
        existingConnectedAt = existing?.connectedAt;
      } catch (err) {
        if (err instanceof GbpIntegrationError && err.code.startsWith("redis_")) {
          throw err;
        }
        logGbpEvent("warn", "oauth_existing_bundle_unreadable", {
          code: err instanceof GbpIntegrationError ? err.code : "unknown",
        });
      }
      await saveEncryptedTokenBundle({
        refreshToken: exchanged.refreshToken,
        scope: exchanged.scope,
        tokenType: exchanged.tokenType,
        connectedAt: existingConnectedAt || nowIso,
        updatedAt: nowIso,
        keyVersion: 1,
      });
      storedTokenSaved = true;
    } else {
      const existing = await loadEncryptedTokenBundle();
      if (!existing) {
        return {
          status: 400,
          clearCookieHeader,
          html: renderOAuthCallbackHtml({
            ok: false,
            heading: "Offline Refresh Token Missing",
            message: "Google did not return a refresh token for persistent server access.",
            detail: "Revoke prior app consent in Google Account Permissions and authorize again.",
          }),
        };
      }
      if (!hasRequiredGbpScope(existing.scope)) {
        return {
          status: 400,
          clearCookieHeader,
          html: renderOAuthCallbackHtml({
            ok: false,
            heading: "Stored Permission Incomplete",
            message: "Google did not return a new refresh token, and the existing stored authorization is missing the required scope.",
            detail: "Revoke prior app consent in Google Account Permissions and authorize again.",
          }),
        };
      }
      await saveEncryptedTokenBundle({
        ...existing,
        updatedAt: nowIso,
        keyVersion: 1,
      });
      reusedExistingRefreshToken = true;
      storedTokenSaved = true;
    }
  } catch (err) {
    const status = err instanceof GbpIntegrationError ? err.status : 503;
    logGbpEvent("error", "oauth_token_persist_failed", {
      code: err instanceof GbpIntegrationError ? err.code : "unknown",
    });
    return {
      status,
      clearCookieHeader,
      html: renderOAuthCallbackHtml({
        ok: false,
        heading: "Secure Storage Failed",
        message: "Google authorized access, but encrypted credentials could not be stored in Redis.",
        detail: "Check UPSTASH_REDIS_REST_* and GBP_TOKEN_ENCRYPTION_KEY settings, then retry.",
      }),
    };
  }

  const reauthWarning = reusedExistingRefreshToken
    ? " Note: Google did not return a new refresh token during re-authorization; your existing encrypted refresh token was retained. If offline access stops working, revoke app consent in Google Account Permissions and reconnect."
    : "";

  // Initial read-only Google Business Profile Account Management API access test
  try {
    const accounts = await listAuthorizedGbpAccounts(exchanged.accessToken);
    logGbpEvent("info", "oauth_callback_verified", {
      storedTokenSaved,
      reusedExistingRefreshToken,
      accountCount: accounts.length,
    });
    return {
      status: 200,
      clearCookieHeader,
      html: renderOAuthCallbackHtml({
        ok: true,
        heading: "Google Business Profile Connected",
        message: "Authorization succeeded and encrypted credentials are stored securely on the server.",
        detail: `Initial read-only Accounts API test passed (${accounts.length} authorized account${accounts.length === 1 ? "" : "s"} found). Use the admin accounts endpoint to inspect details.${reauthWarning}`,
      }),
    };
  } catch (err) {
    const errCode = err instanceof GbpIntegrationError ? err.code : "gbp_accounts_failed";
    logGbpEvent("warn", "oauth_callback_accounts_test_failed", {
      storedTokenSaved,
      reusedExistingRefreshToken,
      code: errCode,
    });
    return {
      status: 200,
      clearCookieHeader,
      html: renderOAuthCallbackHtml({
        ok: false,
        heading: "Connected — Accounts API Test Needs Attention",
        message: "OAuth succeeded and encrypted credentials were stored securely, but the initial read-only GBP accounts test failed.",
        detail: `Check code: ${errCode}. Confirm mybusinessaccountmanagement.googleapis.com is enabled with quota, then re-test via the admin accounts endpoint.${reauthWarning}`,
      }),
    };
  }
}

async function revokeGoogleTokenBestEffort(token: string): Promise<boolean> {
  try {
    const body = new URLSearchParams({ token });
    const resp = await fetch(GOOGLE_REVOKE_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
      signal: AbortSignal.timeout(REVOKE_HTTP_TIMEOUT_MS),
    });
    logGbpEvent(resp.ok ? "info" : "warn", "oauth_token_revoke_attempt", {
      upstreamRevoked: resp.ok,
      upstreamStatus: resp.status,
    });
    return resp.ok;
  } catch (err) {
    logGbpEvent("warn", "oauth_token_revoke_failed", {
      errorType: err instanceof Error ? err.name : "UnknownError",
    });
    return false;
  }
}

export async function disconnectGbpConnection(): Promise<{
  tokenRemoved: boolean;
  upstreamRevoked: boolean;
}> {
  let upstreamRevoked = false;
  try {
    const bundle = await loadEncryptedTokenBundle();
    if (bundle?.refreshToken) {
      upstreamRevoked = await revokeGoogleTokenBestEffort(bundle.refreshToken);
    }
  } catch (err) {
    logGbpEvent("warn", "disconnect_token_load_skipped", {
      code: err instanceof GbpIntegrationError ? err.code : "unknown",
    });
  }

  const tokenRemoved = await deleteEncryptedTokenBundle();
  return { tokenRemoved, upstreamRevoked };
}

function asPlainRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asNonEmptyString(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function asStringArray(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const cleaned = value
    .map((entry) => asNonEmptyString(entry))
    .filter((entry): entry is string => entry !== undefined);
  return cleaned.length > 0 ? cleaned : undefined;
}

function sanitizeStorefrontAddress(raw: unknown): GbpStorefrontAddress | undefined {
  const obj = asPlainRecord(raw);
  if (!obj) return undefined;

  const address: GbpStorefrontAddress = {};
  const regionCode = asNonEmptyString(obj.regionCode);
  const languageCode = asNonEmptyString(obj.languageCode);
  const postalCode = asNonEmptyString(obj.postalCode);
  const sortingCode = asNonEmptyString(obj.sortingCode);
  const administrativeArea = asNonEmptyString(obj.administrativeArea);
  const locality = asNonEmptyString(obj.locality);
  const sublocality = asNonEmptyString(obj.sublocality);
  const addressLines = asStringArray(obj.addressLines);

  if (regionCode !== undefined) address.regionCode = regionCode;
  if (languageCode !== undefined) address.languageCode = languageCode;
  if (postalCode !== undefined) address.postalCode = postalCode;
  if (sortingCode !== undefined) address.sortingCode = sortingCode;
  if (administrativeArea !== undefined) address.administrativeArea = administrativeArea;
  if (locality !== undefined) address.locality = locality;
  if (sublocality !== undefined) address.sublocality = sublocality;
  if (addressLines !== undefined) address.addressLines = addressLines;

  return Object.keys(address).length > 0 ? address : undefined;
}

function sanitizePhoneNumbers(raw: unknown): GbpPhoneNumbers | undefined {
  const obj = asPlainRecord(raw);
  if (!obj) return undefined;

  const phones: GbpPhoneNumbers = {};
  const primaryPhone = asNonEmptyString(obj.primaryPhone);
  const additionalPhones = asStringArray(obj.additionalPhones);

  if (primaryPhone !== undefined) phones.primaryPhone = primaryPhone;
  if (additionalPhones !== undefined) phones.additionalPhones = additionalPhones;

  return Object.keys(phones).length > 0 ? phones : undefined;
}

function sanitizeCategory(raw: unknown): GbpCategorySummary | undefined {
  const obj = asPlainRecord(raw);
  if (!obj) return undefined;

  const cat: GbpCategorySummary = {};
  const name = asNonEmptyString(obj.name);
  const displayName = asNonEmptyString(obj.displayName);

  if (name !== undefined) cat.name = name;
  if (displayName !== undefined) cat.displayName = displayName;

  return Object.keys(cat).length > 0 ? cat : undefined;
}

function sanitizeCategories(raw: unknown): GbpCategories | undefined {
  const obj = asPlainRecord(raw);
  if (!obj) return undefined;

  const categories: GbpCategories = {};
  const primaryCategory = sanitizeCategory(obj.primaryCategory);
  if (primaryCategory !== undefined) categories.primaryCategory = primaryCategory;

  if (Array.isArray(obj.additionalCategories)) {
    const additional = obj.additionalCategories
      .map((entry) => sanitizeCategory(entry))
      .filter((entry): entry is GbpCategorySummary => entry !== undefined);
    if (additional.length > 0) categories.additionalCategories = additional;
  }

  return Object.keys(categories).length > 0 ? categories : undefined;
}

function sanitizeLocationMetadata(raw: unknown): GbpLocationMetadata | undefined {
  const obj = asPlainRecord(raw);
  if (!obj) return undefined;

  const metadata: GbpLocationMetadata = {};
  if (typeof obj.canDelete === "boolean") metadata.canDelete = obj.canDelete;
  if (typeof obj.canOperateHealthData === "boolean") {
    metadata.canOperateHealthData = obj.canOperateHealthData;
  }
  if (typeof obj.canOperateLocalPost === "boolean") {
    metadata.canOperateLocalPost = obj.canOperateLocalPost;
  }
  if (typeof obj.canOperateLodgingData === "boolean") {
    metadata.canOperateLodgingData = obj.canOperateLodgingData;
  }
  const duplicateLocation = asNonEmptyString(obj.duplicateLocation);
  if (duplicateLocation !== undefined) metadata.duplicateLocation = duplicateLocation;
  if (typeof obj.hasGoogleUpdated === "boolean") metadata.hasGoogleUpdated = obj.hasGoogleUpdated;
  if (typeof obj.hasPendingEdits === "boolean") metadata.hasPendingEdits = obj.hasPendingEdits;
  if (typeof obj.hasVoiceOfMerchant === "boolean") {
    metadata.hasVoiceOfMerchant = obj.hasVoiceOfMerchant;
  }
  const mapsUri = asNonEmptyString(obj.mapsUri);
  if (mapsUri !== undefined) metadata.mapsUri = mapsUri;
  const newReviewUri = asNonEmptyString(obj.newReviewUri);
  if (newReviewUri !== undefined) metadata.newReviewUri = newReviewUri;
  const placeId = asNonEmptyString(obj.placeId);
  if (placeId !== undefined) metadata.placeId = placeId;

  return Object.keys(metadata).length > 0 ? metadata : undefined;
}

function sanitizeOpenInfo(raw: unknown): GbpOpenInfo | undefined {
  const obj = asPlainRecord(raw);
  if (!obj) return undefined;

  const openInfo: GbpOpenInfo = {};
  const status = asNonEmptyString(obj.status);
  if (status !== undefined) openInfo.status = status;
  if (typeof obj.canReopen === "boolean") openInfo.canReopen = obj.canReopen;

  const rawDate = asPlainRecord(obj.openingDate);
  if (rawDate) {
    const openingDate: GbpOpeningDate = {};
    if (typeof rawDate.year === "number" && Number.isFinite(rawDate.year)) {
      openingDate.year = rawDate.year;
    }
    if (typeof rawDate.month === "number" && Number.isFinite(rawDate.month)) {
      openingDate.month = rawDate.month;
    }
    if (typeof rawDate.day === "number" && Number.isFinite(rawDate.day)) {
      openingDate.day = rawDate.day;
    }
    if (Object.keys(openingDate).length > 0) {
      openInfo.openingDate = openingDate;
    }
  }

  return Object.keys(openInfo).length > 0 ? openInfo : undefined;
}

function sanitizeGbpLocation(raw: unknown): GbpLocationSummary | null {
  const obj = asPlainRecord(raw);
  if (!obj) return null;

  const name = asNonEmptyString(obj.name);
  if (!name || !GBP_LOCATION_NAME_REGEX.test(name)) return null;

  const location: GbpLocationSummary = { name };
  const title = asNonEmptyString(obj.title);
  if (title !== undefined) location.title = title;

  const storefrontAddress = sanitizeStorefrontAddress(obj.storefrontAddress);
  if (storefrontAddress !== undefined) location.storefrontAddress = storefrontAddress;

  const websiteUri = asNonEmptyString(obj.websiteUri);
  if (websiteUri !== undefined) location.websiteUri = websiteUri;

  const phoneNumbers = sanitizePhoneNumbers(obj.phoneNumbers);
  if (phoneNumbers !== undefined) location.phoneNumbers = phoneNumbers;

  const categories = sanitizeCategories(obj.categories);
  if (categories !== undefined) location.categories = categories;

  const metadata = sanitizeLocationMetadata(obj.metadata);
  if (metadata !== undefined) location.metadata = metadata;

  const openInfo = sanitizeOpenInfo(obj.openInfo);
  if (openInfo !== undefined) location.openInfo = openInfo;

  return location;
}

function isTimeoutError(err: unknown): boolean {
  return err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError");
}

export async function listAccessibleGbpLocations(
  accessToken: string
): Promise<GbpLocationSummary[]> {
  const locations: GbpLocationSummary[] = [];
  const seenPageTokens = new Set<string>();
  let pageToken: string | undefined;

  for (let page = 0; page < MAX_LOCATION_PAGES; page++) {
    const pageNumber = page + 1;
    const isFollowUpPage = page > 0;
    const url = new URL(GBP_LOCATIONS_ENDPOINT);
    url.searchParams.set("pageSize", String(GBP_LOCATIONS_PAGE_SIZE));
    url.searchParams.set("readMask", GBP_LOCATIONS_READ_MASK);
    if (pageToken) {
      url.searchParams.set("pageToken", pageToken);
    }

    const signal = AbortSignal.timeout(GOOGLE_HTTP_TIMEOUT_MS);
    let resp: Response;
    try {
      resp = await fetch(url.toString(), {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        signal,
      });
    } catch (err) {
      const timedOut = isTimeoutError(err) || signal.aborted;
      logGbpEvent("error", "gbp_locations_network_error", {
        page: pageNumber,
        timedOut,
        errorType: err instanceof Error ? err.name : "UnknownError",
      });
      if (timedOut) {
        throw new GbpIntegrationError(
          isFollowUpPage
            ? "Google Business Profile Business Information API timed out during pagination."
            : "Google Business Profile Business Information API request timed out.",
          504,
          "gbp_locations_timeout"
        );
      }
      throw new GbpIntegrationError(
        isFollowUpPage
          ? "Unable to reach Google Business Profile Business Information API during pagination."
          : "Unable to reach Google Business Profile Business Information API.",
        502,
        "gbp_locations_unreachable"
      );
    }

    let rawJson: unknown;
    try {
      rawJson = await resp.json();
    } catch (err) {
      const timedOut = isTimeoutError(err) || signal.aborted;
      logGbpEvent("error", "gbp_locations_invalid_json", {
        page: pageNumber,
        upstreamStatus: resp.status,
        timedOut,
      });
      if (timedOut) {
        throw new GbpIntegrationError(
          isFollowUpPage
            ? "Google Business Profile Business Information API timed out during pagination."
            : "Google Business Profile Business Information API request timed out.",
          504,
          "gbp_locations_timeout"
        );
      }
      throw new GbpIntegrationError(
        isFollowUpPage
          ? "Google Business Profile Business Information API returned invalid JSON during pagination."
          : "Google Business Profile Business Information API returned invalid JSON.",
        502,
        "gbp_locations_invalid_json"
      );
    }

    const data = asPlainRecord(rawJson);
    if (!data) {
      logGbpEvent("error", "gbp_locations_invalid_json", {
        page: pageNumber,
        upstreamStatus: resp.status,
      });
      throw new GbpIntegrationError(
        isFollowUpPage
          ? "Google Business Profile Business Information API returned an unexpected payload during pagination."
          : "Google Business Profile Business Information API returned an unexpected payload.",
        502,
        "gbp_locations_invalid_json"
      );
    }

    if (!resp.ok) {
      const apiErrObj = asPlainRecord(data.error);
      const rawErrStatus = typeof apiErrObj?.status === "string" ? apiErrObj.status : "API_ERROR";
      const errStatus =
        redactSensitive(rawErrStatus, [accessToken])
          .slice(0, 64)
          .replace(/[^A-Z0-9_]/gi, "") || "API_ERROR";

      logGbpEvent("warn", "gbp_locations_api_error", {
        page: pageNumber,
        upstreamStatus: resp.status,
        errorStatus: errStatus,
      });

      if (resp.status === 401) {
        throw new GbpIntegrationError(
          "Google rejected the access token for the Business Information API.",
          401,
          "gbp_locations_unauthorized"
        );
      }
      if (resp.status === 403) {
        throw new GbpIntegrationError(
          "Google Business Profile Business Information API access was denied. Confirm the API is enabled and quota is allocated.",
          403,
          "gbp_locations_forbidden"
        );
      }
      if (resp.status === 429) {
        throw new GbpIntegrationError(
          "Google Business Profile Business Information API quota or rate limit exceeded.",
          429,
          "gbp_locations_rate_limited"
        );
      }

      throw new GbpIntegrationError(
        isFollowUpPage
          ? "Google Business Profile Business Information API returned an error during pagination."
          : "Google Business Profile Business Information API returned an error.",
        502,
        "gbp_locations_failed"
      );
    }

    if (data.locations !== undefined && !Array.isArray(data.locations)) {
      logGbpEvent("error", "gbp_locations_invalid_payload", {
        page: pageNumber,
      });
      throw new GbpIntegrationError(
        "Google Business Profile Business Information API returned an invalid locations list.",
        502,
        "gbp_locations_invalid_json"
      );
    }

    const rawLocations = Array.isArray(data.locations) ? data.locations : [];
    for (const item of rawLocations) {
      const sanitized = sanitizeGbpLocation(item);
      if (sanitized) {
        locations.push(sanitized);
      }
    }

    if (data.nextPageToken === undefined || data.nextPageToken === null) {
      return locations;
    }

    if (typeof data.nextPageToken !== "string") {
      logGbpEvent("error", "gbp_locations_pagination_error", {
        page: pageNumber,
        reason: "invalid_page_token",
      });
      throw new GbpIntegrationError(
        "Google Business Profile Business Information API returned an invalid pagination token.",
        502,
        "gbp_locations_pagination_error"
      );
    }

    const nextToken = data.nextPageToken.trim();
    if (nextToken.length === 0) {
      return locations;
    }

    if (seenPageTokens.has(nextToken)) {
      logGbpEvent("error", "gbp_locations_pagination_error", {
        page: pageNumber,
        reason: "repeated_page_token",
      });
      throw new GbpIntegrationError(
        "Location pagination stopped because Google returned a repeated page token.",
        502,
        "gbp_locations_pagination_error"
      );
    }

    if (page === MAX_LOCATION_PAGES - 1) {
      logGbpEvent("warn", "gbp_locations_page_limit_exceeded", {
        maxPages: MAX_LOCATION_PAGES,
        retrievedCount: locations.length,
      });
      throw new GbpIntegrationError(
        "Location pagination exceeded the maximum safety limit.",
        502,
        "gbp_locations_page_limit_exceeded"
      );
    }

    seenPageTokens.add(nextToken);
    pageToken = nextToken;
  }

  return locations;
}

export async function fetchAuthorizedAccountsForAdmin(): Promise<{
  connectedAt: string;
  updatedAt: string;
  scope: string;
  accounts: GbpAccountSummary[];
}> {
  const oauthConfig = getGbpOAuthConfigOrThrow();
  const bundle = await loadEncryptedTokenBundle();
  if (!bundle) {
    throw new GbpIntegrationError(
      "Google Business Profile is not connected yet.",
      404,
      "gbp_not_connected"
    );
  }

  const refreshed = await refreshAccessToken(bundle.refreshToken, oauthConfig);
  const accounts = await listAuthorizedGbpAccounts(refreshed.accessToken);

  return {
    connectedAt: bundle.connectedAt,
    updatedAt: bundle.updatedAt,
    scope: bundle.scope,
    accounts,
  };
}

export async function fetchAuthorizedLocationsForAdmin(): Promise<{
  retrievedAt: string;
  locationCount: number;
  locations: GbpLocationSummary[];
}> {
  const oauthConfig = getGbpOAuthConfigOrThrow();
  const bundle = await loadEncryptedTokenBundle();
  if (!bundle) {
    throw new GbpIntegrationError(
      "Google Business Profile is not connected yet.",
      404,
      "gbp_not_connected"
    );
  }

  const refreshed = await refreshAccessToken(bundle.refreshToken, oauthConfig);
  const locations = await listAccessibleGbpLocations(refreshed.accessToken);

  return {
    retrievedAt: new Date().toISOString(),
    locationCount: locations.length,
    locations,
  };
}

function sanitizeSafeHttpsUrl(value: unknown): string | undefined {
  const raw = asNonEmptyString(value);
  if (!raw) return undefined;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" ? raw : undefined;
  } catch {
    return undefined;
  }
}

function extractGoogleMapsCid(mapsUri: string | undefined): string | null {
  if (!mapsUri) return null;
  try {
    const parsed = new URL(mapsUri);
    if (parsed.protocol !== "https:") return null;
    const host = parsed.hostname.toLowerCase();
    const isGoogleMapsHost =
      host === "maps.google.com" ||
      host === "www.google.com" ||
      host === "google.com" ||
      host.startsWith("maps.google.") ||
      host.startsWith("www.google.");
    if (!isGoogleMapsHost) return null;
    const cid = parsed.searchParams.get("cid")?.trim();
    return cid && /^\d+$/.test(cid) ? cid : null;
  } catch {
    return null;
  }
}

function matchesHyperTuneIslamabadAddress(address: GbpStorefrontAddress | undefined): boolean {
  if (!address) return false;
  if (address.regionCode && address.regionCode.trim().toUpperCase() !== "PK") {
    return false;
  }
  const combined = [
    address.locality || "",
    address.administrativeArea || "",
    address.sublocality || "",
    ...(address.addressLines || []),
  ]
    .join(" ")
    .toLowerCase();
  return combined.includes("islamabad");
}

export async function resolveAndVerifyHyperTuneLocation(
  accessToken: string
): Promise<GbpVerifiedLocationSummary> {
  const locations = await listAccessibleGbpLocations(accessToken);
  const target = locations.find(
    (loc) =>
      loc.name === HYPERTUNE_TARGET_LOCATION_NAME ||
      loc.name.endsWith(`/${HYPERTUNE_TARGET_LOCATION_NAME}`)
  );

  if (!target) {
    logGbpEvent("warn", "gbp_target_location_not_found", {
      locationId: HYPERTUNE_TARGET_LOCATION_ID,
      accessibleCount: locations.length,
    });
    throw new GbpIntegrationError(
      "The verified HyperTune Garage location was not found among authorized locations.",
      404,
      "gbp_target_location_not_found"
    );
  }

  const title = target.title?.trim() || "";
  const titleValid = title.toLowerCase().includes("hypertune garage");
  const addressValid = matchesHyperTuneIslamabadAddress(target.storefrontAddress);
  const mapsCid = extractGoogleMapsCid(target.metadata?.mapsUri);
  const cidValid = mapsCid === HYPERTUNE_EXPECTED_MAPS_CID;

  if (!titleValid || !addressValid || !cidValid) {
    logGbpEvent("warn", "gbp_location_verification_failed", {
      locationId: HYPERTUNE_TARGET_LOCATION_ID,
      titleValid,
      addressValid,
      cidValid,
    });
    throw new GbpIntegrationError(
      "Authorized location failed HyperTune Garage identity verification.",
      409,
      "gbp_location_verification_failed"
    );
  }

  const verified: GbpVerifiedLocationSummary = {
    name: HYPERTUNE_TARGET_LOCATION_NAME,
    locationId: HYPERTUNE_TARGET_LOCATION_ID,
    title,
    mapsCid: HYPERTUNE_EXPECTED_MAPS_CID,
  };
  if (target.storefrontAddress?.locality) {
    verified.locality = target.storefrontAddress.locality;
  }
  if (target.storefrontAddress?.regionCode) {
    verified.regionCode = target.storefrontAddress.regionCode;
  }
  return verified;
}

function mapReviewsApiErrorStatus(
  status: number,
  resource: "summary" | "reviews",
  isFollowUpPage: boolean
): GbpIntegrationError {
  if (status === 401) {
    return new GbpIntegrationError(
      "Google rejected the access token for the Business Profile Reviews API.",
      401,
      "gbp_reviews_unauthorized"
    );
  }
  if (status === 403) {
    return new GbpIntegrationError(
      "Google Business Profile Reviews API access was denied. Confirm API access and permissions.",
      403,
      "gbp_reviews_forbidden"
    );
  }
  if (status === 429) {
    return new GbpIntegrationError(
      "Google Business Profile Reviews API quota or rate limit exceeded.",
      429,
      "gbp_reviews_rate_limited"
    );
  }
  if (status >= 500) {
    return new GbpIntegrationError(
      isFollowUpPage
        ? "Google Business Profile Reviews API is temporarily unavailable during pagination."
        : "Google Business Profile Reviews API is temporarily unavailable.",
      502,
      "gbp_reviews_unavailable"
    );
  }
  return new GbpIntegrationError(
    resource === "summary"
      ? "Google Business Profile Reviews API returned an error while fetching the review summary."
      : isFollowUpPage
        ? "Google Business Profile Reviews API returned an error during pagination."
        : "Google Business Profile Reviews API returned an error while listing reviews.",
    502,
    "gbp_reviews_failed"
  );
}

async function fetchReviewsApiJson(
  url: string,
  accessToken: string,
  resource: "summary" | "reviews",
  pageNumber: number
): Promise<Record<string, unknown>> {
  const isFollowUpPage = resource === "reviews" && pageNumber > 1;
  const signal = AbortSignal.timeout(GOOGLE_HTTP_TIMEOUT_MS);

  let resp: Response;
  try {
    resp = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      signal,
    });
  } catch (err) {
    const timedOut = isTimeoutError(err) || signal.aborted;
    logGbpEvent("error", "gbp_reviews_network_error", {
      resource,
      page: pageNumber,
      timedOut,
      errorType: err instanceof Error ? err.name : "UnknownError",
    });
    if (timedOut) {
      throw new GbpIntegrationError(
        isFollowUpPage
          ? "Google Business Profile Reviews API timed out during pagination."
          : "Google Business Profile Reviews API request timed out.",
        504,
        "gbp_reviews_timeout"
      );
    }
    throw new GbpIntegrationError(
      isFollowUpPage
        ? "Unable to reach Google Business Profile Reviews API during pagination."
        : "Unable to reach Google Business Profile Reviews API.",
      502,
      "gbp_reviews_unavailable"
    );
  }

  let rawJson: unknown;
  try {
    rawJson = await resp.json();
  } catch (err) {
    const timedOut = isTimeoutError(err) || signal.aborted;
    logGbpEvent("error", "gbp_reviews_invalid_json", {
      resource,
      page: pageNumber,
      upstreamStatus: resp.status,
      timedOut,
    });
    if (timedOut) {
      throw new GbpIntegrationError(
        isFollowUpPage
          ? "Google Business Profile Reviews API timed out during pagination."
          : "Google Business Profile Reviews API request timed out.",
        504,
        "gbp_reviews_timeout"
      );
    }
    if (!resp.ok) {
      logGbpEvent("warn", "gbp_reviews_api_error", {
        resource,
        page: pageNumber,
        upstreamStatus: resp.status,
        errorStatus: "NON_JSON_ERROR",
      });
      throw mapReviewsApiErrorStatus(resp.status, resource, isFollowUpPage);
    }
    throw new GbpIntegrationError(
      isFollowUpPage
        ? "Google Business Profile Reviews API returned invalid JSON during pagination."
        : "Google Business Profile Reviews API returned invalid JSON.",
      502,
      "gbp_reviews_invalid_json"
    );
  }

  const data = asPlainRecord(rawJson);
  if (!data) {
    logGbpEvent("error", "gbp_reviews_invalid_json", {
      resource,
      page: pageNumber,
      upstreamStatus: resp.status,
    });
    throw new GbpIntegrationError(
      "Google Business Profile Reviews API returned an unexpected payload.",
      502,
      "gbp_reviews_invalid_json"
    );
  }

  if (!resp.ok) {
    const apiErrObj = asPlainRecord(data.error);
    const rawErrStatus = typeof apiErrObj?.status === "string" ? apiErrObj.status : "API_ERROR";
    const errStatus =
      redactSensitive(rawErrStatus, [accessToken])
        .slice(0, 64)
        .replace(/[^A-Z0-9_]/gi, "") || "API_ERROR";

    logGbpEvent("warn", "gbp_reviews_api_error", {
      resource,
      page: pageNumber,
      upstreamStatus: resp.status,
      errorStatus: errStatus,
    });
    throw mapReviewsApiErrorStatus(resp.status, resource, isFollowUpPage);
  }

  return data;
}

export async function fetchGbpReviewSummary(
  accessToken: string,
  locationId: string
): Promise<GbpReviewSummary> {
  const url = `${GBP_REVIEWS_API_BASE}/locations/${encodeURIComponent(locationId)}/reviewSummary`;
  const data = await fetchReviewsApiJson(url, accessToken, "summary", 1);

  const rawAvg = data.averageRating;
  const rawCount = data.reviewCount;

  const averageRating = rawAvg === undefined ? 0 : rawAvg;
  const reviewCount = rawCount === undefined ? 0 : rawCount;

  if (
    typeof averageRating !== "number" ||
    !Number.isFinite(averageRating) ||
    averageRating < 0 ||
    averageRating > 5
  ) {
    logGbpEvent("error", "gbp_review_summary_invalid_payload", {
      field: "averageRating",
    });
    throw new GbpIntegrationError(
      "Google Business Profile Reviews API returned an invalid average rating.",
      502,
      "gbp_reviews_invalid_json"
    );
  }

  if (typeof reviewCount !== "number" || !Number.isInteger(reviewCount) || reviewCount < 0) {
    logGbpEvent("error", "gbp_review_summary_invalid_payload", {
      field: "reviewCount",
    });
    throw new GbpIntegrationError(
      "Google Business Profile Reviews API returned an invalid review count.",
      502,
      "gbp_reviews_invalid_json"
    );
  }

  return {
    averageRating,
    reviewCount,
  };
}

function sanitizeGbpReview(raw: unknown): GbpNormalizedReview | null {
  const obj = asPlainRecord(raw);
  if (!obj) return null;

  const name = asNonEmptyString(obj.name);
  if (!name || !GBP_REVIEW_NAME_REGEX.test(name)) return null;

  if (
    typeof obj.starRating !== "number" ||
    !Number.isInteger(obj.starRating) ||
    obj.starRating < 1 ||
    obj.starRating > 5
  ) {
    return null;
  }

  const review: GbpNormalizedReview = {
    name,
    starRating: obj.starRating,
  };

  const reviewId = asNonEmptyString(obj.reviewId);
  if (reviewId !== undefined) review.reviewId = reviewId;

  const rawReviewer = asPlainRecord(obj.reviewer);
  if (rawReviewer) {
    const reviewer: GbpReviewerInfo = {};
    const displayName = asNonEmptyString(rawReviewer.displayName);
    const profilePhotoUri = sanitizeSafeHttpsUrl(rawReviewer.profilePhotoUri);
    if (displayName !== undefined) reviewer.displayName = displayName;
    if (profilePhotoUri !== undefined) reviewer.profilePhotoUri = profilePhotoUri;
    if (Object.keys(reviewer).length > 0) review.reviewer = reviewer;
  }

  // Preserve original review text verbatim without trimming or modifying sentiment.
  if (typeof obj.comment === "string" && obj.comment.length > 0) {
    review.comment = obj.comment;
  }

  const createTime = asNonEmptyString(obj.createTime);
  if (createTime !== undefined) review.createTime = createTime;

  const updateTime = asNonEmptyString(obj.updateTime);
  if (updateTime !== undefined) review.updateTime = updateTime;

  const rawReply = asPlainRecord(obj.reviewReply);
  if (rawReply) {
    const reply: GbpReviewReplyInfo = {};
    if (typeof rawReply.comment === "string" && rawReply.comment.length > 0) {
      reply.comment = rawReply.comment;
    }
    const replyUpdateTime = asNonEmptyString(rawReply.updateTime);
    if (replyUpdateTime !== undefined) reply.updateTime = replyUpdateTime;
    const replyState = asNonEmptyString(rawReply.reviewReplyState);
    if (replyState !== undefined) reply.reviewReplyState = replyState;
    if (Object.keys(reply).length > 0) review.reviewReply = reply;
  }

  const reviewReplyUrl = sanitizeSafeHttpsUrl(obj.reviewReplyUrl);
  if (reviewReplyUrl !== undefined) review.reviewReplyUrl = reviewReplyUrl;

  return review;
}

export async function listGbpLocationReviews(
  accessToken: string,
  locationId: string
): Promise<{
  reviews: GbpNormalizedReview[];
  totalSize: number | null;
  retrievedCount: number;
  complete: boolean;
}> {
  const reviews: GbpNormalizedReview[] = [];
  const seenPageTokens = new Set<string>();
  let pageToken: string | undefined;
  let totalSize: number | null = null;
  let skippedCount = 0;

  for (let page = 0; page < MAX_REVIEW_PAGES; page++) {
    const pageNumber = page + 1;
    const url = new URL(
      `${GBP_REVIEWS_API_BASE}/locations/${encodeURIComponent(locationId)}/reviews`
    );
    url.searchParams.set("pageSize", String(GBP_REVIEWS_PAGE_SIZE));
    url.searchParams.set("orderBy", GBP_REVIEWS_ORDER_BY);
    if (pageToken) {
      url.searchParams.set("pageToken", pageToken);
    }
    const requestUrl = url.toString().replace("orderBy=updateTime+desc", "orderBy=updateTime%20desc");

    const data = await fetchReviewsApiJson(requestUrl, accessToken, "reviews", pageNumber);

    if (data.totalSize !== undefined && data.totalSize !== null) {
      if (
        typeof data.totalSize !== "number" ||
        !Number.isInteger(data.totalSize) ||
        data.totalSize < 0
      ) {
        logGbpEvent("error", "gbp_reviews_invalid_payload", {
          page: pageNumber,
          field: "totalSize",
        });
        throw new GbpIntegrationError(
          "Google Business Profile Reviews API returned an invalid total review count.",
          502,
          "gbp_reviews_invalid_json"
        );
      }
      totalSize = data.totalSize;
    }

    if (data.reviews !== undefined && !Array.isArray(data.reviews)) {
      logGbpEvent("error", "gbp_reviews_invalid_payload", {
        page: pageNumber,
        field: "reviews",
      });
      throw new GbpIntegrationError(
        "Google Business Profile Reviews API returned an invalid reviews collection.",
        502,
        "gbp_reviews_invalid_json"
      );
    }

    const rawReviews = Array.isArray(data.reviews) ? data.reviews : [];
    for (const entry of rawReviews) {
      const sanitized = sanitizeGbpReview(entry);
      if (sanitized) {
        reviews.push(sanitized);
      } else {
        skippedCount++;
      }
    }

    if (data.nextPageToken === undefined || data.nextPageToken === null) {
      if (skippedCount > 0) {
        logGbpEvent("warn", "gbp_reviews_entries_skipped", {
          skippedCount,
          retrievedCount: reviews.length,
        });
      }
      if (totalSize === null && reviews.length === 0) {
        totalSize = 0;
      }
      if (totalSize !== null && totalSize !== reviews.length) {
        logGbpEvent("warn", "gbp_reviews_count_mismatch", {
          totalSize,
          retrievedCount: reviews.length,
        });
      }
      return {
        reviews,
        totalSize,
        retrievedCount: reviews.length,
        complete: skippedCount === 0,
      };
    }

    if (typeof data.nextPageToken !== "string") {
      logGbpEvent("error", "gbp_reviews_pagination_error", {
        page: pageNumber,
        reason: "invalid_page_token",
      });
      throw new GbpIntegrationError(
        "Google Business Profile Reviews API returned an invalid pagination token.",
        502,
        "gbp_reviews_pagination_error"
      );
    }

    const nextToken = data.nextPageToken.trim();
    if (nextToken.length === 0) {
      if (skippedCount > 0) {
        logGbpEvent("warn", "gbp_reviews_entries_skipped", {
          skippedCount,
          retrievedCount: reviews.length,
        });
      }
      if (totalSize === null && reviews.length === 0) {
        totalSize = 0;
      }
      return {
        reviews,
        totalSize,
        retrievedCount: reviews.length,
        complete: skippedCount === 0,
      };
    }

    if (seenPageTokens.has(nextToken)) {
      logGbpEvent("error", "gbp_reviews_pagination_error", {
        page: pageNumber,
        reason: "repeated_page_token",
      });
      throw new GbpIntegrationError(
        "Review pagination stopped because Google returned a repeated page token.",
        502,
        "gbp_reviews_pagination_error"
      );
    }

    if (page === MAX_REVIEW_PAGES - 1) {
      logGbpEvent("warn", "gbp_reviews_page_limit_exceeded", {
        maxPages: MAX_REVIEW_PAGES,
        retrievedCount: reviews.length,
      });
      throw new GbpIntegrationError(
        "Review pagination exceeded the maximum safety limit of 100 pages; collection is incomplete.",
        502,
        "gbp_reviews_page_limit_exceeded"
      );
    }

    seenPageTokens.add(nextToken);
    pageToken = nextToken;
  }

  throw new GbpIntegrationError(
    "Review pagination exceeded the maximum safety limit of 100 pages; collection is incomplete.",
    502,
    "gbp_reviews_page_limit_exceeded"
  );
}

function shouldCacheReviewsPayload(payload: GbpReviewsPayload): boolean {
  if (!payload.complete) return false;
  // Never overwrite good cached reviews with an unexpectedly empty collection
  // when Google reports reviews exist.
  if (
    payload.retrievedCount === 0 &&
    (payload.summary.reviewCount > 0 || (payload.totalSize !== null && payload.totalSize > 0))
  ) {
    return false;
  }
  return true;
}

export interface FetchAuthorizedReviewsOptions {
  forceRefresh?: boolean;
}

export interface ScheduledReviewsRefreshResult {
  success: boolean;
  refreshed: boolean;
  skipped: boolean;
  reason?: string;
  preservedPreviousCache: boolean;
  retrievedCount: number | null;
  totalSize: number | null;
  complete: boolean | null;
  cacheStatus: GbpReviewsAdminResult["cache"]["status"] | null;
  cachedAt: string | null;
}

export function getCronSecret(): string | null {
  const raw = process.env.CRON_SECRET?.trim();
  return raw && raw.length > 0 ? raw : null;
}

export async function fetchAuthorizedReviewsForAdmin(
  nowMs: number = Date.now(),
  options: FetchAuthorizedReviewsOptions = {}
): Promise<GbpReviewsAdminResult> {
  let staleEntry: GbpReviewsCacheRecord<GbpReviewsPayload> | null = null;

  try {
    const cached = await loadCachedGbpReviews<GbpReviewsPayload>(
      HYPERTUNE_TARGET_LOCATION_ID,
      nowMs
    );
    if (cached.status === "fresh") {
      if (!options.forceRefresh) {
        logGbpEvent("info", "admin_reviews_cache_hit", {
          locationId: HYPERTUNE_TARGET_LOCATION_ID,
          retrievedCount: cached.entry.data.retrievedCount,
        });
        return {
          ...cached.entry.data,
          cache: {
            status: "fresh",
            cachedAt: cached.entry.cachedAt,
            stale: false,
          },
        };
      }
      // Scheduled refresh preserves the last valid cached reviews as fallback
      // if the live upstream fetch or cache write fails.
      staleEntry = cached.entry;
    }
    if (cached.status === "stale") {
      staleEntry = cached.entry;
    }
  } catch (err) {
    const code = err instanceof GbpIntegrationError ? err.code : "reviews_cache_error";
    logGbpEvent("warn", "admin_reviews_cache_read_failed", {
      locationId: HYPERTUNE_TARGET_LOCATION_ID,
      code,
    });
    if (code !== "reviews_cache_invalid") {
      throw err;
    }
  }

  let payload: GbpReviewsPayload;
  try {
    const oauthConfig = getGbpOAuthConfigOrThrow();
    const bundle = await loadEncryptedTokenBundle();
    if (!bundle) {
      throw new GbpIntegrationError(
        "Google Business Profile is not connected yet.",
        404,
        "gbp_not_connected"
      );
    }

    const refreshed = await refreshAccessToken(bundle.refreshToken, oauthConfig);
    const verifiedLocation = await resolveAndVerifyHyperTuneLocation(refreshed.accessToken);
    const [summary, reviewsResult] = await Promise.all([
      fetchGbpReviewSummary(refreshed.accessToken, verifiedLocation.locationId),
      listGbpLocationReviews(refreshed.accessToken, verifiedLocation.locationId),
    ]);

    payload = {
      retrievedAt: new Date(nowMs).toISOString(),
      location: verifiedLocation,
      summary,
      totalSize: reviewsResult.totalSize,
      retrievedCount: reviewsResult.retrievedCount,
      complete: reviewsResult.complete,
      reviews: reviewsResult.reviews,
    };
  } catch (err) {
    const errCode = err instanceof GbpIntegrationError ? err.code : "gbp_reviews_failed";
    if (staleEntry && errCode !== "gbp_not_connected") {
      logGbpEvent("warn", "admin_reviews_stale_fallback", {
        locationId: HYPERTUNE_TARGET_LOCATION_ID,
        refreshErrorCode: errCode,
        retrievedCount: staleEntry.data.retrievedCount,
      });
      return {
        ...staleEntry.data,
        cache: {
          status: "stale_fallback",
          cachedAt: staleEntry.cachedAt,
          stale: true,
          refreshErrorCode: errCode,
        },
      };
    }
    throw err;
  }

  if (shouldCacheReviewsPayload(payload)) {
    try {
      const saved = await saveCachedGbpReviews(HYPERTUNE_TARGET_LOCATION_ID, payload, nowMs);
      return {
        ...payload,
        cache: {
          status: "miss",
          cachedAt: saved.cachedAt,
          stale: false,
        },
      };
    } catch (err) {
      const writeError =
        err instanceof GbpIntegrationError ? err.code : "reviews_cache_write_failed";
      logGbpEvent("warn", "admin_reviews_cache_write_failed", {
        locationId: HYPERTUNE_TARGET_LOCATION_ID,
        code: writeError,
      });
      return {
        ...payload,
        cache: {
          status: "miss",
          cachedAt: staleEntry ? staleEntry.cachedAt : null,
          stale: false,
          writeError,
        },
      };
    }
  }

  logGbpEvent("warn", "admin_reviews_cache_write_skipped", {
    locationId: HYPERTUNE_TARGET_LOCATION_ID,
    complete: payload.complete,
    reviewCount: payload.summary.reviewCount,
    totalSize: payload.totalSize,
    retrievedCount: payload.retrievedCount,
  });

  if (staleEntry) {
    return {
      ...staleEntry.data,
      cache: {
        status: "stale_fallback",
        cachedAt: staleEntry.cachedAt,
        stale: true,
        refreshErrorCode: "gbp_reviews_incomplete_or_empty",
      },
    };
  }

  return {
    ...payload,
    cache: {
      status: "miss",
      cachedAt: null,
      stale: false,
    },
  };
}

/**
 * Coordinates a locked, force-refreshed Google Business Profile reviews sync
 * using the existing admin refresh pipeline and Redis cache key.
 */
export async function runScheduledReviewsRefresh(
  nowMs: number = Date.now()
): Promise<ScheduledReviewsRefreshResult> {
  const lockToken = await acquireGbpReviewsRefreshLock(120);
  if (!lockToken) {
    logGbpEvent("info", "cron_reviews_refresh_skipped", {
      locationId: HYPERTUNE_TARGET_LOCATION_ID,
      reason: "refresh_in_progress",
    });
    return {
      success: true,
      refreshed: false,
      skipped: true,
      reason: "refresh_in_progress",
      preservedPreviousCache: true,
      retrievedCount: null,
      totalSize: null,
      complete: null,
      cacheStatus: null,
      cachedAt: null,
    };
  }

  try {
    const result = await fetchAuthorizedReviewsForAdmin(nowMs, { forceRefresh: true });
    const fellBackToPrevious = result.cache.status === "stale_fallback";
    const writeError = result.cache.writeError;
    const refreshPersisted =
      !fellBackToPrevious && !writeError && Boolean(result.cache.cachedAt) && result.complete;
    const failureReason = fellBackToPrevious
      ? result.cache.refreshErrorCode || "refresh_failed_preserved_cache"
      : writeError || (!refreshPersisted ? "gbp_reviews_not_persisted" : undefined);

    logGbpEvent(refreshPersisted ? "info" : "warn", "cron_reviews_refresh_completed", {
      locationId: HYPERTUNE_TARGET_LOCATION_ID,
      refreshed: refreshPersisted,
      retrievedCount: result.retrievedCount,
      totalSize: result.totalSize,
      complete: result.complete,
      cacheStatus: result.cache.status,
      ...(failureReason ? { reason: failureReason } : {}),
    });

    return {
      success: refreshPersisted,
      refreshed: refreshPersisted,
      skipped: false,
      ...(failureReason ? { reason: failureReason } : {}),
      preservedPreviousCache: fellBackToPrevious || Boolean(result.cache.cachedAt),
      retrievedCount: result.retrievedCount,
      totalSize: result.totalSize,
      complete: result.complete,
      cacheStatus: result.cache.status,
      cachedAt: result.cache.cachedAt,
    };
  } finally {
    await releaseGbpReviewsRefreshLock(lockToken);
  }
}

function toPublicGoogleReview(raw: GbpNormalizedReview): PublicGoogleReview | null {
  if (!raw || typeof raw.name !== "string" || !GBP_REVIEW_NAME_REGEX.test(raw.name)) {
    return null;
  }
  if (
    typeof raw.starRating !== "number" ||
    !Number.isInteger(raw.starRating) ||
    raw.starRating < 1 ||
    raw.starRating > 5
  ) {
    return null;
  }

  const fallbackId = raw.name.split("/reviews/")[1] || raw.name;
  const id = asNonEmptyString(raw.reviewId) || fallbackId;
  if (!id) return null;

  const publicReview: PublicGoogleReview = {
    id,
    rating: raw.starRating,
  };

  const authorName = asNonEmptyString(raw.reviewer?.displayName);
  if (authorName !== undefined) {
    publicReview.authorName = authorName;
  }

  const authorPhotoUrl = sanitizeSafeHttpsUrl(raw.reviewer?.profilePhotoUri);
  if (authorPhotoUrl !== undefined) {
    publicReview.authorPhotoUrl = authorPhotoUrl;
  }

  // Preserve original Google review text verbatim.
  if (typeof raw.comment === "string" && raw.comment.length > 0) {
    publicReview.text = raw.comment;
  }

  const createTime = asNonEmptyString(raw.createTime);
  if (createTime !== undefined) {
    publicReview.createTime = createTime;
  }

  const updateTime = asNonEmptyString(raw.updateTime);
  if (updateTime !== undefined) {
    publicReview.updateTime = updateTime;
  }

  // HyperTune Garage owner/business responses are intentionally excluded from
  // all public review payloads and displays.
  return publicReview;
}

function buildUnavailablePublicReviewsResponse(
  cacheStatus: "miss" | "expired",
  cachedAt: string | null,
  message: string
): PublicGoogleReviewsResponse {
  return {
    success: true,
    available: false,
    status: cacheStatus === "expired" ? "cache_expired" : "cache_miss",
    source: "google_business_profile",
    retrievedAt: null,
    location: {
      title: "HyperTune Garage",
      locality: "Islamabad",
      regionCode: "PK",
      googleMapsUrl: HYPERTUNE_GOOGLE_MAPS_URL,
    },
    summary: null,
    totalSize: null,
    retrievedCount: 0,
    complete: false,
    reviews: [],
    homepageReviews: [],
    cache: {
      status: cacheStatus,
      stale: false,
      cachedAt,
    },
    message,
  };
}

/**
 * Strictly cache-backed public Google Reviews reader.
 * Never performs upstream Google API requests or reads OAuth credentials on public traffic.
 */
export async function getPublicGoogleReviews(
  nowMs: number = Date.now()
): Promise<PublicGoogleReviewsResponse> {
  const cached = await loadCachedGbpReviews<GbpReviewsPayload>(
    HYPERTUNE_TARGET_LOCATION_ID,
    nowMs
  );

  if (cached.status === "miss") {
    return buildUnavailablePublicReviewsResponse(
      "miss",
      null,
      "Google reviews cache has not been populated yet. Please view our reviews directly on Google."
    );
  }

  if (cached.status === "expired") {
    return buildUnavailablePublicReviewsResponse(
      "expired",
      cached.cachedAt,
      "Cached Google reviews have expired and are awaiting refresh. Please view our reviews directly on Google."
    );
  }

  const data = cached.entry.data;
  const rawList = Array.isArray(data.reviews) ? data.reviews : [];
  const normalizedPublicReviews: PublicGoogleReview[] = [];
  for (const item of rawList) {
    const converted = toPublicGoogleReview(item);
    if (converted) {
      normalizedPublicReviews.push(converted);
    }
  }

  const referenceMs = Date.parse(data.retrievedAt || cached.entry.cachedAt) || nowMs;
  const ranked = selectDetailedGoogleReviews(normalizedPublicReviews, referenceMs);
  const publicReviews = selectRecentEligibleGoogleReviews(
    normalizedPublicReviews,
    TESTIMONIALS_GOOGLE_REVIEWS_LIMIT
  );
  const homepageReviews = ranked
    .filter((review) => !isExcludedFromHomepageReviews(review.authorName))
    .slice(0, HOMEPAGE_GOOGLE_REVIEWS_LIMIT);

  const avg = data.summary?.averageRating;
  const count = data.summary?.reviewCount;
  const validSummary =
    typeof avg === "number" &&
    Number.isFinite(avg) &&
    avg >= 0 &&
    avg <= 5 &&
    typeof count === "number" &&
    Number.isInteger(count) &&
    count >= 0
      ? { averageRating: avg, reviewCount: count }
      : null;

  const isStale = cached.status === "stale";
  const mapsCid = data.location?.mapsCid;
  const googleMapsUrl =
    typeof mapsCid === "string" && /^\d+$/.test(mapsCid)
      ? `https://maps.google.com/?cid=${mapsCid}`
      : HYPERTUNE_GOOGLE_MAPS_URL;

  return {
    success: true,
    available: true,
    status: "ok",
    source: "google_business_profile",
    retrievedAt: typeof data.retrievedAt === "string" ? data.retrievedAt : cached.entry.cachedAt,
    location: {
      title: asNonEmptyString(data.location?.title) || "HyperTune Garage",
      ...(asNonEmptyString(data.location?.locality)
        ? { locality: asNonEmptyString(data.location?.locality) }
        : {}),
      ...(asNonEmptyString(data.location?.regionCode)
        ? { regionCode: asNonEmptyString(data.location?.regionCode) }
        : {}),
      googleMapsUrl,
    },
    summary: validSummary,
    totalSize:
      typeof data.totalSize === "number" && Number.isInteger(data.totalSize) && data.totalSize >= 0
        ? data.totalSize
        : null,
    retrievedCount: normalizedPublicReviews.length,
    complete: Boolean(data.complete),
    reviews: publicReviews,
    homepageReviews,
    cache: {
      status: isStale ? "stale" : "fresh",
      stale: isStale,
      cachedAt: cached.entry.cachedAt,
    },
  };
}
