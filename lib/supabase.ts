import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://osjhmsmtbdifpobuugmy.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9zamhtc210YmRpZnBvYnV1Z215Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE2NzE4NDAsImV4cCI6MjA3NzI0Nzg0MH0.2I4uWdmm2MbBw2d085k0uwY5w9LngvuOo7V8g3njdus';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
