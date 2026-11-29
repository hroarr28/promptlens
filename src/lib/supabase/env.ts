export type SupabasePublicEnv = {
  url: string
  anonKey: string
}

/**
 * Read the public Supabase settings used by middleware and browser clients.
 * Returns null when they are missing or not a valid http(s) URL, so callers
 * can fall through instead of throwing.
 */
export function readSupabasePublicEnv(
  env: NodeJS.Dict<string> = process.env,
): SupabasePublicEnv | null {
  const url = env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()

  if (!url || !anonKey) {
    return null
  }

  try {
    const parsed = new URL(url)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null
    }
  } catch {
    return null
  }

  return { url, anonKey }
}
