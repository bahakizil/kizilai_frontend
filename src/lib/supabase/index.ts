// Supabase Client exports (safe for client components)
export { createClient, getSupabase } from './client'
export { AuthProvider, useAuth } from './auth-context'

// Note: Server exports (createServerClient, getUser, getSession) should be
// imported directly from './supabase/server' in server components only
