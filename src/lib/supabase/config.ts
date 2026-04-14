const MOCK_SUPABASE_URL = "https://mock.supabase.co"
const MOCK_SUPABASE_ANON_KEY = "mock-anon-key"
const PLACEHOLDER_SUPABASE_URLS = new Set([
  "your_project_url_here",
  "your-project-url",
])
const PLACEHOLDER_SUPABASE_KEYS = new Set([
  "your_anon_key_here",
  "your-anon-key",
])

export function isMockModeEnabled() {
  return process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true"
}

function isValidHttpUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === "http:" || url.protocol === "https:"
  } catch {
    return false
  }
}

export function getSupabaseConfig() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()

  const hasSupabaseValues = Boolean(supabaseUrl && supabaseAnonKey)
  const hasPlaceholderValues = Boolean(
    (supabaseUrl && PLACEHOLDER_SUPABASE_URLS.has(supabaseUrl)) ||
      (supabaseAnonKey && PLACEHOLDER_SUPABASE_KEYS.has(supabaseAnonKey))
  )

  if (hasSupabaseValues && !hasPlaceholderValues) {
    if (!isValidHttpUrl(supabaseUrl!)) {
      throw new Error(
        "Invalid NEXT_PUBLIC_SUPABASE_URL. Use a full https://<project>.supabase.co URL, or remove the placeholder values from .env.local."
      )
    }

    return {
      supabaseUrl: supabaseUrl!,
      supabaseAnonKey: supabaseAnonKey!,
      isMockMode: false,
    }
  }

  if (isMockModeEnabled()) {
    return {
      supabaseUrl: MOCK_SUPABASE_URL,
      supabaseAnonKey: MOCK_SUPABASE_ANON_KEY,
      isMockMode: true,
    }
  }

  throw new Error(
    hasPlaceholderValues
      ? "Supabase is configured with placeholder values in .env.local. Replace them with real credentials, remove the placeholder lines so .env can be used, or enable NEXT_PUBLIC_USE_MOCK_DATA=true for local mock mode."
      : "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, or enable NEXT_PUBLIC_USE_MOCK_DATA=true for local mock mode."
  )
}
