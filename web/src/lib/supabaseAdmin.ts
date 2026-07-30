import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error('Missing Supabase environment variables.');
}

// Service-role client — server-only (API routes, getStaticProps). Never import this
// from a component; it bypasses Row Level Security entirely.
export const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);
