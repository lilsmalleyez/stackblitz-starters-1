import { createClient } from '@supabase/supabase-js';
const supabaseUrl = 'https://mnkfllbcxlydnngfjlsv.supabase.co';
const supabaseAnonKey = 'sb_publishable_KklpfCm2A8Rf3MldTX1f8g_enp6w3uA';
export const supabase = createClient(supabaseUrl, supabaseAnonKey);