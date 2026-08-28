/**
 * Covers PS feature #6: Intelligent alerts (display side).
 * Live feed of the `alerts` table -- populated by both predict_risk.py
 * (model-driven) and on_report_create.py (field-report-driven).
 */

import React, { useEffect, useState } from 'react';
import { supabase } from '../services/supabase';

const LEVEL_COLOR = { info: '#065A82', warning: '#C97A1B', danger: '#B23A48' };

export default function AlertsFeed() {
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    let isMounted = true;

    async function loadInitial() {
      const { data, error } = await supabase
        .from('alerts')
        .select('*')
        .order('timestamp', { ascending: false })
        .limit(20);
      if (!error && isMounted) setAlerts(data || []);
    }
    loadInitial();

    const channel = supabase
      .channel('alerts_changes')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'alerts' },
        (payload) => {
          setAlerts((prev) => [payload.new, ...prev].slice(0, 20));
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div>
      <h3>Live alerts</h3>
      {alerts.map((a) => (
        <div key={a.id} style={{ borderLeft: `4px solid ${LEVEL_COLOR[a.level] || '#888'}`, padding: '6px 10px', marginBottom: 6 }}>
          <div>{a.text}</div>
          <small>{a.source === 'field_report' ? 'Field report' : 'Model prediction'}</small>
        </div>
      ))}
    </div>
  );
}
