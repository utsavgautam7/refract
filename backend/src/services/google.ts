import { config } from "../config.js";

export interface GoogleProfile {
  googleId: string;
  email: string;
  name: string;
  picture: string | null;
  emailVerified: boolean;
}

interface TokenInfo {
  aud: string;
  sub: string;
  email: string;
  email_verified: string | boolean;
  name?: string;
  given_name?: string;
  picture?: string;
  exp: string;
}

/**
 * Verify a Google ID token (JWT credential from Google Identity Services)
 * by calling Google's tokeninfo endpoint. Validates the audience against our
 * configured client ID and checks expiry. Returns a normalized profile.
 *
 * This avoids adding a heavy dependency; for very high traffic you would cache
 * Google's public keys and verify the JWT signature locally instead.
 */
export async function verifyGoogleToken(idToken: string): Promise<GoogleProfile> {
  if (!config.googleClientId) {
    throw new Error("Google login is not configured on the server.");
  }

  const res = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
  );
  if (!res.ok) {
    throw new Error("Invalid Google token.");
  }

  const info = (await res.json()) as TokenInfo;

  if (info.aud !== config.googleClientId) {
    throw new Error("Google token audience mismatch.");
  }
  if (Number(info.exp) * 1000 < Date.now()) {
    throw new Error("Google token has expired.");
  }

  const emailVerified = info.email_verified === true || info.email_verified === "true";

  return {
    googleId: info.sub,
    email: (info.email || "").toLowerCase(),
    name: info.name || info.given_name || (info.email || "").split("@")[0],
    picture: info.picture || null,
    emailVerified,
  };
}
