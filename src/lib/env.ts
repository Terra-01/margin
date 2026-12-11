import "server-only";

/**
 * Which real services are configured. Anything missing falls back to a local
 * stand-in, but only outside production, so a deploy without keys fails loudly
 * instead of quietly running on a shared dev user.
 */
const has = (...keys: string[]) => keys.every((k) => !!process.env[k]?.trim());

export const env = {
  clerk: has("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "CLERK_SECRET_KEY"),
  openai: has("OPENAI_API_KEY"),
  r2: has("R2_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET"),
  devFallbacks: process.env.NODE_ENV !== "production",
  chatModel: process.env.OPENAI_MODEL || "gpt-6.1-terra",
  embeddingModel: process.env.OPENAI_EMBEDDING_MODEL || "text-embedding-3-small",
};

export function assertConfigured(service: "clerk" | "openai" | "r2") {
  if (env[service] || env.devFallbacks) return;
  throw new Error(`${service} is not configured. Set its environment variables (see .env.example).`);
}
