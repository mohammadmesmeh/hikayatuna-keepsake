'use client';

import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseConfig } from './config';
import type { Database } from './types';

let browserClient: SupabaseClient<Database> | null = null;

/**
 * Returns a singleton Supabase Browser Client, or `null` if environment
 * variables are not configured yet.
 */
export function getSupabaseBrowserClient(): SupabaseClient<Database> | null {
  if (browserClient) {
    return browserClient;
  }

  const config = getSupabaseConfig();
  if (!config) {
    return null;
  }

  browserClient = createBrowserClient<Database>(config.url, config.anonKey);
  return browserClient;
}
