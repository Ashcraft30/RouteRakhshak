/**
 * Covers PS feature #5: GPS vehicle tracking.
 *
 * Watches the device's location and queues a checkpoint/ping on an interval.
 * Unlike the Firestore version, this write is NOT sent directly -- it goes
 * through offlineQueue.js, which is what actually handles "queue if offline,
 * flush on reconnect" now that the Supabase SDK doesn't do it for us. This
 * file doesn't need to know or care whether the network is up; enqueueWrite
 * always succeeds locally and quietly attempts to send in the background.
 */

import * as Location from 'expo-location';
import { enqueueWrite } from './offlineQueue';

const PING_INTERVAL_MS = 15000;

export async function startGpsTracking(tripId) {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Location permission not granted');
  }

  return Location.watchPositionAsync(
    { accuracy: Location.Accuracy.High, timeInterval: PING_INTERVAL_MS, distanceInterval: 50 },
    (position) => {
      const { latitude, longitude } = position.coords;
      enqueueWrite('gps_pings', {
        trip_id: tripId,
        lat: latitude,
        lng: longitude,
        timestamp: new Date().toISOString(),
      });
    }
  );
}

export async function logCheckpoint(tripId, segmentId, coords) {
  return enqueueWrite('checkpoints', {
    trip_id: tripId,
    segment_id: segmentId,
    lat: coords.latitude,
    lng: coords.longitude,
    timestamp: new Date().toISOString(),
  });
}
