/**
 * Manual local-queue-and-sync pattern for the driver app.
 *
 * WHY THIS FILE EXISTS: Firestore's React Native SDK queued offline writes
 * automatically and flushed them on reconnect -- zero extra code. Supabase's
 * client does not do this, so this file rebuilds that behaviour by hand:
 *
 *   1. Every write (GPS ping, checkpoint, hazard report) is appended to a
 *      local AsyncStorage array instead of being sent directly.
 *   2. A NetInfo listener watches for connectivity changes and calls
 *      flushQueue() the moment the device comes back online.
 *   3. flushQueue() also runs once on app start, in case writes were queued
 *      during a previous offline session that was closed before reconnecting.
 *   4. Each queue item is only removed after a confirmed successful insert.
 *      A failed item stays queued and is retried on the next flush.
 *
 * Covers PS feature #9 (offline reporting) end to end: a driver's report
 * "succeeds" immediately from their point of view (see HazardReportScreen.js)
 * the moment it's queued, exactly like the old Firestore-backed version --
 * the only difference is this file is now responsible for making that true.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { supabase } from './supabase';

const QUEUE_KEY = 'routeraksha_offline_queue_v1';

/**
 * Queue item shape:
 * {
 *   localId: string,        // uuid, generated client-side, used to de-dupe
 *   table: string,          // 'gps_pings' | 'checkpoints' | 'reports'
 *   row: object,             // the row to insert, minus any local-only fields
 *   photo: { uri, fileName } | null,  // queued photo, uploaded on flush
 *   queuedAt: number,
 * }
 */

async function readQueue() {
  const raw = await AsyncStorage.getItem(QUEUE_KEY);
  return raw ? JSON.parse(raw) : [];
}

async function writeQueue(items) {
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(items));
}

function makeLocalId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Called by gpsTracker.js and HazardReportScreen.js instead of a direct
 * supabase.from(table).insert(row) call. Always resolves -- queuing never
 * fails, since it's just a local write. */
export async function enqueueWrite(table, row, photo = null) {
  const queue = await readQueue();
  const item = { localId: makeLocalId(), table, row, photo, queuedAt: Date.now() };
  queue.push(item);
  await writeQueue(queue);
  // Try an immediate flush in case we're actually online -- this makes the
  // "online" case behave exactly like a direct write, with no artificial
  // delay, while still being safe if it fails.
  flushQueue();
  return item.localId;
}

let isFlushing = false;

/** Attempts to send every queued item. Safe to call repeatedly/concurrently
 * -- guarded by isFlushing so overlapping triggers (NetInfo event + app
 * start + a fresh enqueue) don't double-submit. */
export async function flushQueue() {
  if (isFlushing) return;
  isFlushing = true;
  try {
    const queue = await readQueue();
    if (queue.length === 0) return;

    const remaining = [];
    for (const item of queue) {
      const ok = await trySendItem(item);
      if (!ok) remaining.push(item);
    }
    await writeQueue(remaining);
  } finally {
    isFlushing = false;
  }
}

async function trySendItem(item) {
  try {
    let row = { ...item.row };

    if (item.photo) {
      const uploadedUrl = await uploadQueuedPhoto(item.photo);
      if (!uploadedUrl) return false; // photo upload failed -- retry whole item later
      row.photo_url = uploadedUrl;
    }

    const { error } = await supabase.from(item.table).insert(row);
    if (error) return false;
    return true;
  } catch {
    return false; // no network, or any other transient failure -- keep queued
  }
}

async function uploadQueuedPhoto(photo) {
  try {
    const response = await fetch(photo.uri);
    const blob = await response.blob();
    const path = `reports/${photo.fileName}`;
    const { error } = await supabase.storage.from('report-photos').upload(path, blob, {
      contentType: 'image/jpeg',
      upsert: true,
    });
    if (error) return null;
    const { data } = supabase.storage.from('report-photos').getPublicUrl(path);
    return data.publicUrl;
  } catch {
    return null;
  }
}

/** Call once near app startup (e.g. in App.js). Flushes anything left over
 * from a previous session and wires up the reconnect listener for the rest
 * of the app's lifetime. */
export function initOfflineQueue() {
  flushQueue(); // catch up on anything queued before this launch

  return NetInfo.addEventListener((state) => {
    if (state.isConnected && state.isInternetReachable !== false) {
      flushQueue();
    }
  });
}

/** Optional: for a "queued reports" indicator in the UI. */
export async function getPendingCount() {
  const queue = await readQueue();
  return queue.length;
}
