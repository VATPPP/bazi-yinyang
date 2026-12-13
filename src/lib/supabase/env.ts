// Reads public Supabase credentials from Next.js environment variables.
// Supports the new Publishable key (sb_publishable_...) with legacy anon fallback.

export interface SupabaseEnv {
  url: string;
  publishableKey: string;
}

export function getSupabaseEnvOrNull(): SupabaseEnv | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )?.trim();

  if (!url || !publishableKey) {
    return null;
  }

  return { url, publishableKey };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseEnvOrNull() !== null;
}

export function getSupabaseEnv(): SupabaseEnv {
  const env = getSupabaseEnvOrNull();
  if (!env) {
    throw new Error(
      "Missing Supabase environment variables. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local.",
    );
  }
  return env;
}
