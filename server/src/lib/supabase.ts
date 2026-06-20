import { createClient } from '@supabase/supabase-js';
import { env } from '../config/env';

// Server-side Supabase client — uses the service role key.
// Only used in auth.middleware.ts to verify incoming Bearer tokens.
// Never expose this client or its key to the frontend.
export const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});
