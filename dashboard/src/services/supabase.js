import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://dhbvxlmrktkfhyxlwlzn.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRoYnZ4bG1ya3RrZmh5eGx3bHpuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4NzkxNDI5OSwiZXhwIjoyMTAzNDkwMjk5fQ.dqlU9qBsXdL5XqJSyvQ5xymaTRx9tDu2mc0rktY6h2M";

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
);

export const supabaseAdmin = createClient(
  supabaseUrl,
  supabaseAnonKey,
  { 
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: `Bearer ${supabaseAnonKey}` } }
  }
);