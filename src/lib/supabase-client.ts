import { createClient, SupabaseClient } from '@supabase/supabase-js'

// Client-side Supabase client with Clerk integration
export function createClerkSupabaseClient(sessionToken: string | null): SupabaseClient {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: {
        headers: {
          Authorization: sessionToken ? `Bearer ${sessionToken}` : '',
        },
      },
    }
  )
}

// Legacy client for backward compatibility
export function createLegacyClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}