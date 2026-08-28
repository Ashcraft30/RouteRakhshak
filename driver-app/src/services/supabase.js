/**
 * Supabase init for the driver app (React Native / Expo).
 *
 * Covers PS feature #9: Offline reporting.
 * IMPORTANT DIFFERENCE FROM FIREBASE: the Supabase client has no built-in
 * offline write queue -- a write made with no network simply fails. To get
 * the same "submit succeeds instantly, syncs when back online" behaviour
 * the PS requires, this project adds its own local queue: see
 * offlineQueue.js. gpsTracker.js and HazardReportScreen.js both write
 * through that queue instead of calling supabase directly.
 */

import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SUPABASE_URL = 'REPLACE_WITH_YOUR_SUPABASE_PROJECT_URL';
const SUPABASE_ANON_KEY = 'REPLACE_WITH_YOUR_SUPABASE_ANON_KEY';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
