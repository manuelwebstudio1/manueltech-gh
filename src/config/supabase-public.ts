/**
 * Public Supabase values. The anon key is safe to ship in the browser
 * (row-level security still applies). Server-only keys stay in env vars.
 */
export const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "https://pgjiaosjlvqklzrxexcu.supabase.co";

export const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBnamlhb3NqbHZxa2x6cnhleGN1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgyMTEwODUsImV4cCI6MjExMzc4NzA4NX0.z8i1XP10uvFy-1HHdD7WsHK6GBJCU4tqtsKk6fGRu4k";
