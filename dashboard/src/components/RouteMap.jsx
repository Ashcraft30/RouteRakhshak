import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Polyline, Popup, CircleMarker, ZoomControl, useMap } from 'react-leaflet';
import { supabase } from '../services/supabase';
import L from 'leaflet';

// Status colors matching the design system
const STATUS_COLORS = { 
  open: '#2E8B57', // Green
  risk: '#C97A1B', // Amber
  blocked: '#B23A48' // Red
};

// Cities coordinates for dynamic routing fallback
const CITIES = {
  guwahati: { lat: 26.1158, lng: 91.7086 },
  tawang: { lat: 27.586, lng: 91.869 },
  bomdila: { lat: 27.2645, lng: 92.4158 },
  itanagar: { lat: 27.0844, lng: 93.6053 },
  shillong: { lat: 25.5788, lng: 91.8933 },
  aizawl: { lat: 23.7307, lng: 92.7173 },
  kohima: { lat: 25.6586, lng: 94.1053 },
  imphal: { lat: 24.8170, lng: 93.9368 },
  agartala: { lat: 23.8315, lng: 91.2868 },
  gangtok: { lat: 27.3314, lng: 88.6138 },
  silchar: { lat: 24.8333, lng: 92.7789 },
  tezpur: { lat: 26.6338, lng: 92.8009 },
};

// Formatting helpers
const formatTimeAgo = (dateString) => {
  if (!dateString) return 'Unknown';
  const diff = Math.floor((new Date() - new Date(dateString)) / 60000);
  if (diff < 1) return 'Just now';
  if (diff < 60) return `${diff} min ago`;
  const hours = Math.floor(diff / 60);
  if (hours < 24) return `${hours} hr ago`;
  return `${Math.floor(hours / 24)} days ago`;
};

// Component to handle auto-zooming when a planned route is provided
function MapEffect({ plannedRoute }) {
  const map = useMap();
  
  useEffect(() => {
    if (plannedRoute && plannedRoute.coordinates && plannedRoute.coordinates.length > 0) {
      // Leaflet expects [lat, lng] for bounds
      const bounds = L.latLngBounds(plannedRoute.coordinates.map(([lng, lat]) => [lat, lng]));
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 12 });
      }
    }
  }, [plannedRoute, map]);
  
  return null;
}

export default function RouteMap({ height = 480, plannedRoute = null, vehicleMarker = null, riskMarker = null }) {
  const [segments, setSegments] = useState([]);
  const [dynamicPaths, setDynamicPaths] = useState({});

  useEffect(() => {
    let isMounted = true;

    async function loadInitial() {
      // Fetch from the view that includes path_geojson
      const { data, error } = await supabase.from('route_segments_geojson').select('*');
      if (!error && isMounted && data) {
        setSegments(data);
        
        // Fallback: If path_geojson is null, try to fetch it dynamically from OSRM using city names in the ID
        data.forEach(async (seg) => {
          if (!seg.path_geojson && seg.id.includes('-')) {
            const parts = seg.id.toLowerCase().split('-');
            const fromCity = CITIES[parts[0]];
            const toCity = CITIES[parts[1]];
            
            if (fromCity && toCity) {
              try {
                const res = await fetch(`https://router.project-osrm.org/route/v1/driving/${fromCity.lng},${fromCity.lat};${toCity.lng},${toCity.lat}?geometries=geojson&overview=full`);
                const routeData = await res.json();
                if (routeData.code === 'Ok' && routeData.routes && isMounted) {
                  setDynamicPaths(prev => ({
                    ...prev,
                    [seg.id]: routeData.routes[0].geometry
                  }));
                }
              } catch (e) {
                console.error("Failed to fetch dynamic path for", seg.id);
              }
            }
          }
        });
      }
    }
    loadInitial();

    // Subscribe to changes on the underlying table
    const channel = supabase
      .channel('route_segments_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'route_segments' },
        (payload) => {
          setSegments((prev) => {
            if (payload.eventType === 'DELETE') {
              return prev.filter((s) => s.id !== payload.old.id);
            }
            
            let found = false;
            const next = prev.map(s => {
              if (s.id === payload.new.id) {
                found = true;
                return { ...s, ...payload.new };
              }
              return s;
            });
            
            if (!found) {
               return [...next, payload.new];
            }
            return next;
          });
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <MapContainer 
      center={[26.2006, 92.9376]} // Centered roughly on Northeast India
      zoom={6} 
      zoomControl={false}
      style={{ height: `${height}px`, width: '100%', borderRadius: 14, zIndex: 0 }}
    >
      <MapEffect plannedRoute={plannedRoute} />
      <ZoomControl position="bottomright" />
      
      <TileLayer 
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      
      {/* Render the underlying live road segments */}
      {segments.map((seg) => {
        // Use database path if exists, otherwise fallback to our dynamic OSRM path
        const geojson = seg.path_geojson || dynamicPaths[seg.id];
        const hasPath = geojson && geojson.coordinates && geojson.coordinates.length > 0;
        const color = STATUS_COLORS[seg.status] || '#888';
        
        // Visual hierarchy based on status
        let weight = 4;
        let opacity = 0.7;

        if (seg.status === 'blocked') {
          weight = 7;
          opacity = 1;
        } else if (seg.status === 'risk') {
          weight = 6;
          opacity = 0.9;
        }

        const popupContent = (
          <div style={{ fontFamily: 'Inter, sans-serif', minWidth: 200, padding: '2px 0' }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: '#123B34', marginBottom: 6, borderBottom: '1px solid #eee', paddingBottom: 6 }}>
              {seg.name || seg.id}
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              <span style={{ 
                width: 10, height: 10, borderRadius: '50%', backgroundColor: color, display: 'inline-block' 
              }} />
              <span style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: color }}>
                {seg.status}
              </span>
            </div>

            <div style={{ fontSize: 12, color: '#4A5568', lineHeight: 1.6 }}>
              {seg.blocked_reason && <div><strong style={{ color: '#2D3748' }}>Reason:</strong> {seg.blocked_reason}</div>}
              {seg.risk_confidence > 0 && <div><strong style={{ color: '#2D3748' }}>Risk:</strong> {Math.round(seg.risk_confidence * 100)}%</div>}
              {typeof seg.last_rainfall_mm === 'number' && <div><strong style={{ color: '#2D3748' }}>Rainfall:</strong> {seg.last_rainfall_mm} mm</div>}
              <div style={{ marginTop: 6, fontSize: 11, color: '#A0AEC0' }}>
                Updated: {formatTimeAgo(seg.last_updated)}
              </div>
            </div>
          </div>
        );
        
        return hasPath ? (
          <Polyline
            key={seg.id}
            // GeoJSON coordinates are [lng, lat], Leaflet expects [lat, lng]
            positions={geojson.coordinates.map(([lng, lat]) => [lat, lng])}
            pathOptions={{ color, weight, opacity, lineCap: 'round', lineJoin: 'round' }}
          >
            <Popup>{popupContent}</Popup>
          </Polyline>
        ) : (
          seg.lat && seg.lng ? (
            <CircleMarker 
              key={seg.id} 
              center={[seg.lat, seg.lng]} 
              radius={seg.status === 'blocked' ? 10 : (seg.status === 'risk' ? 8 : 6)} 
              pathOptions={{ 
                color: '#fff', 
                weight: 2,
                fillColor: color, 
                fillOpacity: opacity 
              }}
            >
              <Popup>{popupContent}</Popup>
            </CircleMarker>
          ) : null
        );
      })}

      {/* Render the planned route on top if it exists */}
      {plannedRoute && plannedRoute.coordinates && (
        <Polyline 
          positions={plannedRoute.coordinates.map(([lng, lat]) => [lat, lng])}
          pathOptions={{ color: '#3182ce', weight: 6, opacity: 0.9, lineCap: 'round', lineJoin: 'round' }}
        >
           <Popup>
             <strong>Planned Route</strong>
           </Popup>
        </Polyline>
      )}
      {/* Vehicle current-location marker */}
      {vehicleMarker && vehicleMarker.lat && vehicleMarker.lng && (
        <CircleMarker
          center={[vehicleMarker.lat, vehicleMarker.lng]}
          radius={10}
          pathOptions={{ color: '#fff', weight: 3, fillColor: '#2565B0', fillOpacity: 1 }}
        >
          <Popup><strong>{vehicleMarker.label || 'Vehicle'}</strong></Popup>
        </CircleMarker>
      )}

      {/* Risk-zone marker */}
      {riskMarker && riskMarker.lat && riskMarker.lng && (
        <CircleMarker
          center={[riskMarker.lat, riskMarker.lng]}
          radius={14}
          pathOptions={{ color: '#C23B32', weight: 2, fillColor: '#C23B32', fillOpacity: 0.25 }}
        >
          <Popup><strong style={{ color: '#C23B32' }}>⚠ {riskMarker.label || 'High Risk Zone'}</strong></Popup>
        </CircleMarker>
      )}
    </MapContainer>
  );
}
