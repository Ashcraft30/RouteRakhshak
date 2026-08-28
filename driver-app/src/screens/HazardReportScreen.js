/**
 * Covers PS features #2 (road/incident monitoring), #7 (field reporting),
 * and #9 (offline reporting).
 *
 * Submitting this form while offline still "succeeds" from the driver's
 * point of view -- the report (and its photo) is written to the local
 * queue immediately via offlineQueue.js, which syncs it to Supabase the
 * moment the device reconnects. The on_report_create logic (see
 * functions/on_report_create.py, now a Postgres trigger + Edge Function)
 * only fires once that sync actually happens -- same timing as before,
 * just backed by our own queue instead of Firestore's.
 */

import React, { useState } from 'react';
import { View, Text, Button, TextInput } from 'react-native';
import * as Location from 'expo-location';
import { enqueueWrite } from '../services/offlineQueue';

const HAZARD_TYPES = ['Pothole', 'Landslide', 'Flood', 'Blocked'];

export default function HazardReportScreen({ tripId, segmentId, photoUri }) {
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function submit(hazardType) {
    setSubmitting(true);
    const { coords } = await Location.getCurrentPositionAsync({});

    const photo = photoUri ? { uri: photoUri, fileName: `${Date.now()}.jpg` } : null;

    await enqueueWrite(
      'reports',
      {
        trip_id: tripId,
        segment_id: segmentId,
        hazard_type: hazardType,
        note,
        lat: coords.latitude,
        lng: coords.longitude,
        timestamp: new Date().toISOString(),
      },
      photo
    );

    setSubmitting(false);
    setSubmitted(true);
  }

  if (submitted) {
    return <Text>Report saved -- will sync automatically when you're back online.</Text>;
  }

  return (
    <View>
      <Text>Report a hazard</Text>
      <TextInput placeholder="Optional note" value={note} onChangeText={setNote} />
      {HAZARD_TYPES.map((type) => (
        <Button key={type} title={type} disabled={submitting} onPress={() => submit(type)} />
      ))}
    </View>
  );
}
