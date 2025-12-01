
import { createClient } from '@supabase/supabase-js';

// These are your specific project details
const SUPABASE_URL = 'https://rjlnqfrwvyztcbzmbixp.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJqbG5xZnJ3dnl6dGNiem1iaXhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU1MDU3NTAsImV4cCI6MjA3MTA4MTc1MH0.y38ITTG0Qz_ietHacxzoCRvwRSOOs1CUyYgKrnotFcA';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
