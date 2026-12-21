/** Utilitaires Google Drive (serveur uniquement). */

const cache = new Map<string, { token: string; expires: number }>();

export async function getAccessToken(refreshToken: string): Promise<string> {
  const hit = cache.get(refreshToken);
  if (hit && hit.expires > Date.now()) return hit.token;

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID || "",
      client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });
  const data = (await res.json()) as {
    access_token?: string;
    expires_in?: number;
    error?: string;
    error_description?: string;
  };
  if (!res.ok || !data.access_token) {
    throw new Error(
      "Jeton Google refuse (" + (data.error_description || data.error || res.status) + "). Reconnectez ce compte dans Stockage."
    );
  }
  cache.set(refreshToken, {
    token: data.access_token,
    expires: Date.now() + Math.max(60, (data.expires_in || 3600) - 300) * 1000,
  });
  return data.access_token;
}
