import { createBrowserClient } from '@supabase/ssr'
import { Database } from '@/types/database'
import { getSupabaseConfig } from '@/lib/supabase/config'

export function createClient() {
  const { supabaseUrl, supabaseAnonKey } = getSupabaseConfig()

  return createBrowserClient<Database>(
    supabaseUrl,
    supabaseAnonKey
  )
}
