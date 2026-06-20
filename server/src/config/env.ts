import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV:                  z.enum(['development', 'production', 'test']).default('development'),
  PORT:                      z.coerce.number().default(3000),
  DATABASE_URL:              z.string().min(1, 'DATABASE_URL is required'),
  DIRECT_URL:                z.string().min(1, 'DIRECT_URL is required'),
  SUPABASE_URL:              z.string().url('SUPABASE_URL must be a valid URL'),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1, 'SUPABASE_SERVICE_ROLE_KEY is required'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('\n[env] Invalid environment variables:');
  parsed.error.issues.forEach(i => console.error(`  ${i.path.join('.')}: ${i.message}`));
  console.error('');
  process.exit(1);
}

export const env = parsed.data;
