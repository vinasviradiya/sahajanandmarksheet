import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const envUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const envAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const validUrl =
  envUrl &&
  envUrl.startsWith('https://') &&
  !envUrl.includes('your-project-ref');

const validKey =
  envAnonKey &&
  envAnonKey.length > 20 &&
  !envAnonKey.includes('your-supabase-anon-key');

export const isSupabaseConfigured = Boolean(validUrl && validKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(envUrl!, envAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
