/**
 * Base URL of the VyBout backend API, including the /api/v1 prefix.
 * Set NEXT_PUBLIC_API_URL in .env.local (see .env.example).
 * Only read on the server (route handlers); the browser talks to /api/backend.
 */
export function getApiBaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_API_URL;
  if (!url) {
    throw new Error("NEXT_PUBLIC_API_URL is not set. Copy .env.example to .env.local.");
  }
  return url.replace(/\/+$/, "");
}
