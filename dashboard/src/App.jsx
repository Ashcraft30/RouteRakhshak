import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  Shield, Menu, X, Home, Map as MapIcon, AlertTriangle, Brain,
  Truck, Camera, Bell, Package, BarChart3, Calendar, Boxes, TrendingUp,
  FileText, WifiOff, User, Settings as SettingsIcon, LogOut, Search,
  ChevronRight, CloudRain, Mountain, Navigation,
  CheckCircle2, Clock, Fuel, Gauge, RefreshCw, Languages, Phone,
  Lock, Mail, Eye, EyeOff, ArrowRight, Upload, MessageSquare,
  Building2, Route as RouteIcon, Zap, ChevronLeft,
  MoreHorizontal, Info, IndianRupee, PackageCheck, Radio,
  Signal, SignalZero, CloudOff, Check, Sparkles, Trash2
} from "lucide-react";
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip as RTooltip, ResponsiveContainer,
  RadialBarChart, RadialBar, Legend
} from "recharts";
import { supabase, supabaseAdmin } from "./services/supabase";
import RouteMap from "./components/RouteMap";
import "leaflet/dist/leaflet.css";

/* ============================================================
   DESIGN TOKENS
   ============================================================ */
const T = {
  bg: "#F3F5F3", bgAlt: "#ECEFEC", surface: "#FFFFFF",
  ink: "#101A17", inkSoft: "#4B5A55", inkFaint: "#8A9791", line: "#DEE4E0",
  spruce: "#0D4F45", spruceDeep: "#08332C", spruceSoft: "#E4EFEC",
  indigo: "#28345E", indigoSoft: "#E7E9F2",
  violet: "#6C4CB0", violetSoft: "#EFE8F9",
  green: "#1B8F5A", greenSoft: "#E4F5EC",
  amber: "#B9791A", amberSoft: "#FBF0DD",
  red: "#C23B32", redSoft: "#FBE7E4",
  blue: "#2565B0", blueSoft: "#E5EFF9",
  gray: "#5B6864", graySoft: "#EBEEEC",
};
const fd = { fontFamily: "'Sora','Space Grotesk',system-ui,sans-serif" };
const fb = { fontFamily: "'Inter',system-ui,sans-serif" };
const fm = { fontFamily: "'IBM Plex Mono','Courier New',monospace" };
const FONTS = "https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&display=swap";

/* ============================================================
   DATA
   ============================================================ */
const DISTRICTS = [
  { id: "d1", name: "Kamrup Metro", x: 190, y: 330 },
  { id: "d2", name: "West Kameng", x: 300, y: 210 },
  { id: "d3", name: "Tawang", x: 270, y: 130 },
  { id: "d4", name: "East Khasi Hills", x: 160, y: 400 },
  { id: "d5", name: "Cachar", x: 230, y: 460 },
  { id: "d6", name: "Kohima", x: 380, y: 400 },
  { id: "d7", name: "Imphal West", x: 400, y: 470 },
  { id: "d8", name: "Aizawl", x: 280, y: 540 },
  { id: "d9", name: "West Tripura", x: 130, y: 520 },
  { id: "d10", name: "East Sikkim", x: 40, y: 170 },
];
const CITIES = {
  Guwahati: { lat: 26.1158, lng: 91.7086 },
  Tawang: { lat: 27.586, lng: 91.869 },
  Bomdila: { lat: 27.2645, lng: 92.4158 },
  Itanagar: { lat: 27.0844, lng: 93.6053 },
  Shillong: { lat: 25.5788, lng: 91.8933 },
  Aizawl: { lat: 23.7307, lng: 92.7173 },
  Kohima: { lat: 25.6586, lng: 94.1053 },
  Imphal: { lat: 24.8170, lng: 93.9368 },
  Agartala: { lat: 23.8315, lng: 91.2868 },
  Gangtok: { lat: 27.3314, lng: 88.6138 },
  Silchar: { lat: 24.8333, lng: 92.7789 },
  Tezpur: { lat: 26.6338, lng: 92.8009 },
};
const ROADS = [
  { id: "r1", name: "NH-13", from: "Bomdila", to: "Tawang", status: "blocked", risk: "critical", cause: "Landslide", delay: "6-8h", lastUpdated: "12 min ago", nearbyIncidents: 3, alt: "NH-13A via Dirang" },
  { id: "r2", name: "NH-27", from: "Guwahati", to: "Silchar", status: "restricted", risk: "medium", cause: "Heavy rainfall", delay: "1-2h", lastUpdated: "28 min ago", nearbyIncidents: 1, alt: "SH-8 via Haflong" },
  { id: "r3", name: "NH-6", from: "Silchar", to: "Aizawl", status: "accessible", risk: "low", cause: "—", delay: "None", lastUpdated: "5 min ago", nearbyIncidents: 0, alt: "—" },
  { id: "r4", name: "NH-2", from: "Guwahati", to: "Shillong", status: "accessible", risk: "low", cause: "—", delay: "None", lastUpdated: "3 min ago", nearbyIncidents: 0, alt: "—" },
  { id: "r5", name: "NH-29", from: "Kohima", to: "Imphal", status: "restricted", risk: "medium", cause: "Road damage", delay: "45 min", lastUpdated: "1 hr ago", nearbyIncidents: 2, alt: "NH-2 via Dimapur" },
  { id: "r6", name: "NH-40", from: "Shillong", to: "Agartala", status: "accessible", risk: "low", cause: "—", delay: "None", lastUpdated: "18 min ago", nearbyIncidents: 0, alt: "—" },
  { id: "r7", name: "NH-717A", from: "Itanagar", to: "Bomdila", status: "high-risk", risk: "high", cause: "Landslide susceptibility", delay: "Possible closure", lastUpdated: "40 min ago", nearbyIncidents: 1, alt: "Via Doimukh" },
  { id: "r8", name: "NH-10", from: "Gangtok", to: "Guwahati", status: "restricted", risk: "medium", cause: "Flooding near Rangpo", delay: "2h", lastUpdated: "22 min ago", nearbyIncidents: 1, alt: "NH-10A" },
];
const SM = {
  accessible: { label: "Accessible", color: T.green, bg: T.greenSoft },
  restricted: { label: "Restricted", color: T.amber, bg: T.amberSoft },
  blocked: { label: "Blocked", color: T.red, bg: T.redSoft },
  "high-risk": { label: "High Risk", color: T.violet, bg: T.violetSoft },
};
const VEHICLES = [
  { id: "AS01AB1234", cargo: "Medicines", origin: "Guwahati", destination: "Tawang", speed: 42, fuel: 68, eta: "02:30 PM", risk: "medium", status: "In Transit", x: 250, y: 250 },
  { id: "AR07CD4410", cargo: "Food grains", origin: "Itanagar", destination: "Bomdila", speed: 0, fuel: 34, eta: "Delayed", risk: "high", status: "Delayed", x: 330, y: 235 },
  { id: "ML02EF7788", cargo: "Fuel", origin: "Silchar", destination: "Aizawl", speed: 51, fuel: 82, eta: "05:10 PM", risk: "low", status: "In Transit", x: 255, y: 500 },
  { id: "NL05GH9021", cargo: "Medical supplies", origin: "Kohima", destination: "Imphal", speed: 38, fuel: 55, eta: "04:15 PM", risk: "medium", status: "In Transit", x: 390, y: 435 },
  { id: "AS09IJ3345", cargo: "Construction material", origin: "Guwahati", destination: "Shillong", speed: 46, fuel: 71, eta: "01:05 PM", risk: "low", status: "In Transit", x: 175, y: 365 },
  { id: "TR03KL5567", cargo: "FMCG", origin: "Agartala", destination: "Shillong", speed: 0, fuel: 90, eta: "07:20 PM", risk: "low", status: "Delivered", x: 145, y: 460 },
];
const ALERTS = [
  { id: "a1", level: "Critical", title: "NH-13 corridor blocked near Bomdila", location: "Bomdila to Tawang", time: "12 min ago", cause: "Landslide", action: "Reroute all Tawang-bound cargo via NH-13A immediately." },
  { id: "a2", level: "Warning", title: "Heavy rainfall expected in Assam", location: "Kamrup, Cachar, Dima Hasao", time: "35 min ago", cause: "IMD forecast 78% probability", action: "Delay non-essential dispatches by 6 hours." },
  { id: "a3", level: "Info", title: "Alternate route available for Guwahati to Tawang", location: "NH-13A via Dirang", time: "40 min ago", cause: "Route optimization", action: "No action needed." },
  { id: "a4", level: "High", title: "Rising water levels near Rangpo Bridge", location: "NH-10, East Sikkim", time: "1 hr ago", cause: "River level +2.1m in 6 hrs", action: "Restrict heavy vehicle movement." },
  { id: "a5", level: "Medium", title: "Road damage slowing NH-29 traffic", location: "Kohima to Imphal", time: "2 hr ago", cause: "Pothole cluster", action: "Advise drivers to reduce speed." },
];
const ALM = {
  Critical: { color: T.red, bg: T.redSoft }, High: { color: T.red, bg: T.redSoft },
  Warning: { color: T.amber, bg: T.amberSoft }, Medium: { color: T.amber, bg: T.amberSoft },
  Info: { color: T.blue, bg: T.blueSoft },
};
const HRC = [
  { id: "c1", name: "NH-13 Bomdila to Tawang", score: 82, band: "HIGH RISK", rain: 78, landslide: "High", terrain: "High", historical: 14, traffic: "Medium", closure: 87, delay: "36-48 hrs", districts: ["West Kameng", "Tawang"], deliveries: 22 },
  { id: "c2", name: "NH-10 Rangpo to Gangtok", score: 64, band: "MEDIUM RISK", rain: 61, landslide: "Medium", terrain: "High", historical: 9, traffic: "Low", closure: 52, delay: "10-14 hrs", districts: ["East Sikkim"], deliveries: 11 },
  { id: "c3", name: "NH-27 Haflong stretch", score: 57, band: "MEDIUM RISK", rain: 66, landslide: "Medium", terrain: "Medium", historical: 7, traffic: "Medium", closure: 41, delay: "6-10 hrs", districts: ["Cachar", "Dima Hasao"], deliveries: 18 },
  { id: "c4", name: "NH-717A Itanagar to Bomdila", score: 71, band: "HIGH RISK", rain: 55, landslide: "High", terrain: "High", historical: 11, traffic: "Low", closure: 68, delay: "18-24 hrs", districts: ["Papum Pare", "West Kameng"], deliveries: 9 },
];
const RISK_TREND = [
  { day: "Mon", risk: 38 }, { day: "Tue", risk: 44 }, { day: "Wed", risk: 51 },
  { day: "Thu", risk: 47 }, { day: "Fri", risk: 63 }, { day: "Sat", risk: 74 }, { day: "Sun", risk: 82 },
];
const DOT = [
  { month: "Mar", predicted: 14, actual: 12 }, { month: "Apr", predicted: 18, actual: 20 },
  { month: "May", predicted: 26, actual: 24 }, { month: "Jun", predicted: 41, actual: 45 },
  { month: "Jul", predicted: 58, actual: 62 }, { month: "Aug", predicted: 49, actual: 51 },
];
const DI = [
  { name: "West Kameng", value: 34 }, { name: "Cachar", value: 27 },
  { name: "East Sikkim", value: 21 }, { name: "Kohima", value: 16 }, { name: "Tawang", value: 14 },
];
const ITP = [
  { name: "Landslide", value: 38, color: T.red }, { name: "Flooding", value: 27, color: T.blue },
  { name: "Road Damage", value: 21, color: T.amber }, { name: "Bridge Issue", value: 9, color: T.violet },
  { name: "Other", value: 5, color: T.gray },
];
const DP = [
  { week: "W1", onTime: 88, delayed: 12 }, { week: "W2", onTime: 84, delayed: 16 },
  { week: "W3", onTime: 79, delayed: 21 }, { week: "W4", onTime: 91, delayed: 9 },
];
const EI = { corridor: "NH-13 Bomdila to Tawang blockage", duration: "36 hours", logistics: 820000, agri: 1250000, medical: 310000, construction: 570000 };
const EH = [
  { month: "Apr", loss: 1200000 }, { month: "May", loss: 1850000 }, { month: "Jun", loss: 2600000 },
  { month: "Jul", loss: 3400000 }, { month: "Aug", loss: 2950000 },
];
const SP = {
  corridor: "NH-13 Bomdila to Tawang", closureProbability: 87, window: "3 to 5 days",
  medicine: 500, food: 2, fuel: 1.5,
  recommendation: "Pre-position essential medicine, food and fuel in Tawang and Dirang forward depots before the predicted closure window begins.",
};
const CR = (() => {
  const d = []; let s = 7;
  for (let i = 0; i < 35; i++) {
    s = (s * 9301 + 49297) % 233280;
    d.push({ day: i + 1, band: s / 233280 > 0.72 ? "high" : s / 233280 > 0.42 ? "medium" : "low" });
  }
  return d;
})();
const RPTS = [
  { id: "r1", type: "Landslide", location: "NH-13, Bomdila", date: "26 Aug", severity: "Critical", sync: "Synced" },
  { id: "r2", type: "Flooding", location: "NH-27, Haflong", date: "26 Aug", severity: "High", sync: "Synced" },
  { id: "r3", type: "Road Damage", location: "NH-29, Mao Gate", date: "25 Aug", severity: "Medium", sync: "Pending" },
  { id: "r4", type: "Bridge Issue", location: "Rangpo Bridge", date: "24 Aug", severity: "High", sync: "Synced" },
  { id: "r5", type: "Traffic", location: "NH-2, Byrnihat", date: "23 Aug", severity: "Low", sync: "Pending" },
];
const LANGS = [
  { code: "en", label: "English" }, { code: "hi", label: "Hindi" }, { code: "as", label: "Assamese" },
  { code: "bn", label: "Bengali" }, { code: "mni", label: "Meitei" }, { code: "mr", label: "Marathi" },
  { code: "ne", label: "Nepali" }, { code: "ur", label: "Urdu" },
];
const SMST = {
  en: "ALERT: High landslide risk on NH-13 near Bomdila. Expected disruption within 24-48 hours. Consider alternate route. NER Logistics",
  hi: "ALERT: NH-13 par Bomdila ke paas bhuskhalan ka uchch khatraa. 24-48 ghanton mein maarg badhit ho sakta hai. NER Logistics",
  as: "ALERT: NH-13-ot Bomdila-r kaaxhot bhumiskhalan-r uchch ashanka. 24-48 ghantar bhitarat badhagrastha hob pare. NER Logistics",
  bn: "ALERT: NH-13-e Bomdila-r kachhe bhumidhasar uchcha jhuki. 24-48 ghantay bighna ghote pare. NER Logistics",
  mni: "ALERT: NH-13-da Bomdila-gi nakphada landslide-gi risk leibi. 24-48 pungi disruption oiba ngammi. NER Logistics",
  mr: "ALERT: NH-13-var Bomdila-javhal bhuskhlanachi uchch dharoka. 24-48 tasan maarg viskhalit hou shakatao. NER Logistics",
  ne: "ALERT: NH-13-ma Bomdila najik pahiroko uchcha jokhim. 24-48 ghantaabhitar avarodha hunsakcha. NER Logistics",
  ur: "ALERT: NH-13 par Bomdila ke qarib land slide ka ziada khatra. 24-48 ghanton mein rukawat mutawaqqa hai. NER Logistics",
};

/* ============================================================
   NAV CONFIG
   ============================================================ */
const NAV = [
  { key: "dashboard", label: "Dashboard", icon: Home, group: "SEE" },
  { key: "map", label: "Live GIS Map", icon: MapIcon, group: "SEE" },
  { key: "disruptions", label: "Disruptions", icon: AlertTriangle, group: "SEE" },
  { key: "predictions", label: "AI Predictions", icon: Brain, group: "PREDICT" },
  { key: "routes", label: "Route Planner", icon: RouteIcon, group: "DECIDE" },
  { key: "stockpiling", label: "Predictive Stockpiling", icon: Boxes, group: "DECIDE" },
  { key: "tracking", label: "Vehicle Tracking", icon: Truck, group: "ACT" },
  { key: "incidents", label: "Incident Reporting", icon: Camera, group: "ACT" },
  { key: "logistics", label: "Essential Supplies", icon: Package, group: "ACT" },
  { key: "alerts", label: "Alerts", icon: Bell, group: "MONITOR" },
  { key: "analytics", label: "Analytics", icon: BarChart3, group: "MONITOR" },
  { key: "calendar", label: "Disruption Calendar", icon: Calendar, group: "MONITOR" },
  { key: "economic", label: "Economic Impact", icon: IndianRupee, group: "MONITOR" },
  { key: "reports", label: "My Reports", icon: FileText, group: "MONITOR" },
  { key: "offline", label: "Offline Sync", icon: WifiOff, group: "MONITOR" },
];
const MOBNAV = [
  { key: "dashboard", label: "Home", icon: Home },
  { key: "map", label: "Map", icon: MapIcon },
  { key: "incidents", label: "Report", icon: Camera },
  { key: "alerts", label: "Alerts", icon: Bell },
  { key: "more", label: "More", icon: MoreHorizontal },
];
const ROLE_ACCESS = {
  Administrator: null,
  "District Officer": ["dashboard","map","disruptions","predictions","routes","stockpiling","tracking","incidents","logistics","alerts","calendar","reports","offline","profile","settings"],
  "Field Officer": ["dashboard","map","disruptions","incidents","alerts","reports","offline","profile","settings"],
  Driver: ["dashboard","map","routes","tracking","alerts","offline","profile","settings"],
};
// Pages that are always accessible regardless of role
const ALWAYS_ALLOWED = ["profile", "settings", "more"];
const allowedKeys = (r) => {
  const a = ROLE_ACCESS[r];
  const base = a ? a : NAV.map((i) => i.key);
  return [...new Set([...base, ...ALWAYS_ALLOWED])];
};
const allowedNav = (r) => { const a = ROLE_ACCESS[r]; if (!a) return NAV; return NAV.filter((i) => a.includes(i.key)); };
const mobileNav = (r) => allowedKeys(r).includes("incidents") ? MOBNAV : [
  { key: "dashboard", label: "Home", icon: Home }, { key: "map", label: "Map", icon: MapIcon },
  { key: "routes", label: "Routes", icon: RouteIcon }, { key: "alerts", label: "Alerts", icon: Bell },
  { key: "more", label: "More", icon: MoreHorizontal },
];

/* ============================================================
   PRIMITIVES
   ============================================================ */
function Logo({ size = 28, dark = false }) {
  const s = dark ? "#FFFFFF" : T.spruce;
  return (
    <div className="flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
        <path d="M20 3 L35 10 V20 C35 29 28.5 35.5 20 37 C11.5 35.5 5 29 5 20 V10 Z" fill={dark ? "rgba(255,255,255,0.12)" : T.spruceSoft} stroke={s} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M11 24 L17 15 L22 20 L29 11" stroke={s} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx="29" cy="11" r="2.4" fill={s} />
      </svg>
      <div style={{ ...fd, fontWeight: 700, color: dark ? "#fff" : T.ink, fontSize: 16 }}>Route Rakshak</div>
    </div>
  );
}
function StatusBadge({ status }) {
  const m = SM[status] || SM.accessible;
  return (
    <span style={{ background: m.bg, color: m.color, padding: "2px 9px", borderRadius: 999, fontSize: 11.5, fontWeight: 600, ...fb, display: "inline-flex", alignItems: "center", gap: 5, whiteSpace: "nowrap" }}>
      <span style={{ width: 6, height: 6, borderRadius: 999, background: m.color, display: "inline-block" }} />{m.label}
    </span>
  );
}
function SevBadge({ level }) {
  const map = { Critical: { c: T.red, b: T.redSoft }, High: { c: T.red, b: T.redSoft }, Medium: { c: T.amber, b: T.amberSoft }, Warning: { c: T.amber, b: T.amberSoft }, Low: { c: T.blue, b: T.blueSoft }, Info: { c: T.blue, b: T.blueSoft } };
  const m = map[level] || map.Low;
  return <span style={{ background: m.b, color: m.c, padding: "2px 9px", borderRadius: 999, fontSize: 11.5, fontWeight: 700, ...fb }}>{level}</span>;
}
function Card({ children, className = "", style = {}, pad = 20 }) {
  return <div className={className} style={{ background: T.surface, border: `1px solid ${T.line}`, borderRadius: 16, padding: pad, boxShadow: "0 1px 2px rgba(16,26,23,0.04)", ...style }}>{children}</div>;
}
function SecHead({ eyebrow, title, subtitle, right }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
      <div>
        {eyebrow && <div style={{ ...fm, fontSize: 11.5, letterSpacing: "0.08em", color: T.spruce, fontWeight: 600, textTransform: "uppercase" }}>{eyebrow}</div>}
        <h2 style={{ ...fd, fontSize: 22, fontWeight: 700, color: T.ink, marginTop: 4 }}>{title}</h2>
        {subtitle && <p style={{ ...fb, fontSize: 13.5, color: T.inkSoft, marginTop: 4, maxWidth: 560 }}>{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}
function KPI({ icon: Icon, label, value, delta, deltaGood, accent = T.spruce, accentSoft = T.spruceSoft }) {
  return (
    <Card pad={18}>
      <div className="flex items-start justify-between">
        <div style={{ width: 36, height: 36, borderRadius: 10, background: accentSoft, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon size={18} color={accent} /></div>
        {delta && <span style={{ fontSize: 11.5, fontWeight: 700, color: deltaGood ? T.green : T.red, ...fb }}>{delta}</span>}
      </div>
      <div style={{ ...fd, fontSize: 26, fontWeight: 700, color: T.ink, marginTop: 12 }}>{value}</div>
      <div style={{ ...fb, fontSize: 12.5, color: T.inkSoft, marginTop: 2 }}>{label}</div>
    </Card>
  );
}
function Pill({ active, children, onClick, icon: Icon }) {
  return (
    <button onClick={onClick} style={{ padding: "7px 14px", borderRadius: 999, fontSize: 12.5, fontWeight: 600, ...fb, border: `1px solid ${active ? T.spruce : T.line}`, background: active ? T.spruce : T.surface, color: active ? "#fff" : T.inkSoft, display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
      {Icon && <Icon size={13} />}{children}
    </button>
  );
}
function CCard({ title, subtitle, children }) {
  return (
    <Card>
      <div style={{ ...fd, fontWeight: 700, fontSize: 14.5, color: T.ink }}>{title}</div>
      {subtitle && <div style={{ ...fb, fontSize: 11.5, color: T.inkFaint, marginTop: 2 }}>{subtitle}</div>}
      <div style={{ marginTop: 12 }}>{children}</div>
    </Card>
  );
}
function Modal({ open, onClose, title, children, width = 480 }) {
  if (!open) return null;
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(8,16,14,0.45)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={onClose}>
      <div style={{ background: T.surface, borderRadius: 18, width: "100%", maxWidth: width, maxHeight: "85vh", overflowY: "auto", boxShadow: "0 24px 60px rgba(0,0,0,0.25)" }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: `1px solid ${T.line}` }}>
          <div style={{ ...fd, fontWeight: 700, fontSize: 16, color: T.ink }}>{title}</div>
          <button onClick={onClose} style={{ color: T.inkFaint }}><X size={18} /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
function Toast({ message, show }) {
  if (!show) return null;
  return (
    <div style={{ position: "fixed", bottom: 90, left: "50%", transform: "translateX(-50%)", background: T.spruceDeep, color: "#fff", padding: "12px 20px", borderRadius: 12, fontSize: 13.5, fontWeight: 600, ...fb, zIndex: 200, display: "flex", alignItems: "center", gap: 8 }}>
      <CheckCircle2 size={16} /> {message}
    </div>
  );
}

/* ============================================================
   MAP COMPONENT
   ============================================================ */
function NERMap({ height = 420, showVehicles = false, showRisk = true, selectedRoad, onSelectRoad, filterStatus = "all", plannedRoute }) {
  return (
    <div style={{ position: "relative", width: "100%", height, borderRadius: 14, overflow: "hidden", border: `1px solid ${T.line}` }}>
      <RouteMap height={height} plannedRoute={plannedRoute} />
    </div>
  );
}

/* ============================================================
   SHELL COMPONENTS
   ============================================================ */
function Sidebar({ page, setPage, collapsed, setCollapsed, role, onLogout }) {
  return (
    <aside className="hidden md:flex flex-col" style={{ width: collapsed ? 76 : 250, background: T.spruceDeep, transition: "width .2s", flexShrink: 0, height: "100vh", position: "sticky", top: 0 }}>
      <div className="flex items-center justify-between px-4" style={{ height: 64, borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        {!collapsed && <Logo dark size={24} />}{collapsed && <Shield color="#fff" size={22} />}
        <button onClick={() => setCollapsed(!collapsed)} style={{ color: "rgba(255,255,255,0.6)" }}>{collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}</button>
      </div>
      <div className="flex-1 overflow-y-auto py-3">
        {["SEE", "PREDICT", "DECIDE", "ACT", "MONITOR"].map((g) => {
          const items = allowedNav(role).filter((i) => i.group === g); if (!items.length) return null;
          return (
            <div key={g} className="mb-1">
              {!collapsed && <div style={{ ...fm, fontSize: 10, letterSpacing: "0.12em", color: "rgba(255,255,255,0.35)", padding: "10px 20px 4px", fontWeight: 600 }}>{g}</div>}
              {items.map((it) => {
                const Icon = it.icon, active = page === it.key;
                return (
                  <button key={it.key} onClick={() => setPage(it.key)} title={collapsed ? it.label : undefined} className="flex items-center gap-3 w-full"
                    style={{ padding: collapsed ? "10px 0" : "9px 20px", justifyContent: collapsed ? "center" : "flex-start", background: active ? "rgba(255,255,255,0.12)" : "transparent", borderLeft: active ? "3px solid #fff" : "3px solid transparent", color: active ? "#fff" : "rgba(255,255,255,0.62)", fontSize: 13.5, fontWeight: 500, ...fb, cursor: "pointer" }}>
                    <Icon size={17} strokeWidth={2} />{!collapsed && <span>{it.label}</span>}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
      <div className="px-3 py-3" style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
        <button onClick={() => setPage("settings")} className="flex items-center gap-3 w-full" style={{ padding: "9px 12px", color: "rgba(255,255,255,0.62)", fontSize: 13.5, ...fb, justifyContent: collapsed ? "center" : "flex-start" }}><SettingsIcon size={17} />{!collapsed && "Settings"}</button>
        <button onClick={() => setPage("profile")} className="flex items-center gap-3 w-full mt-1" style={{ padding: "9px 12px", color: "rgba(255,255,255,0.62)", fontSize: 13.5, ...fb, justifyContent: collapsed ? "center" : "flex-start" }}><User size={17} />{!collapsed && role}</button>
        <button onClick={onLogout} className="flex items-center gap-3 w-full mt-1" style={{ padding: "9px 12px", color: "rgba(255,255,255,0.62)", fontSize: 13.5, ...fb, justifyContent: collapsed ? "center" : "flex-start" }}><LogOut size={17} />{!collapsed && "Logout"}</button>
      </div>
    </aside>
  );
}
function Topbar({ page, setPage, setMobileNavOpen, online, role, langLabel, setLangOpen }) {
  const cur = NAV.find((i) => i.key === page);
  return (
    <div className="flex items-center justify-between gap-3 px-4 md:px-7" style={{ height: 64, background: T.surface, borderBottom: `1px solid ${T.line}`, position: "sticky", top: 0, zIndex: 30 }}>
      <div className="flex items-center gap-3 min-w-0">
        <button className="md:hidden" onClick={() => setMobileNavOpen(true)} style={{ color: T.ink }}><Menu size={22} /></button>
        <div className="md:hidden"><Logo size={22} /></div>
        <div className="hidden md:block"><div style={{ ...fd, fontWeight: 700, fontSize: 17, color: T.ink }}>{cur ? cur.label : "Route Rakshak"}</div></div>
      </div>
      <div className="hidden md:flex items-center gap-2 flex-1 max-w-md">
        <div className="flex items-center gap-2 w-full" style={{ background: T.bgAlt, borderRadius: 10, padding: "8px 12px" }}>
          <Search size={15} color={T.inkFaint} />
          <input placeholder="Search route, corridor, vehicle, district" style={{ background: "transparent", border: "none", outline: "none", fontSize: 13, width: "100%", color: T.ink, ...fb }} />
        </div>
      </div>
      <div className="flex items-center gap-2 md:gap-3">
        <button onClick={() => setLangOpen(true)} className="hidden sm:flex items-center gap-1.5" style={{ fontSize: 12.5, color: T.inkSoft, ...fb, border: `1px solid ${T.line}`, padding: "7px 10px", borderRadius: 9 }}><Languages size={14} />{langLabel}</button>
        <div className="flex items-center gap-1.5" style={{ fontSize: 12, fontWeight: 600, color: online ? T.green : T.red, ...fb }}>
          {online ? <Signal size={15} /> : <SignalZero size={15} />}<span className="hidden sm:inline">{online ? "Online" : "Offline"}</span>
        </div>
        <button onClick={() => setPage("alerts")} style={{ position: "relative", color: T.ink }}>
          <Bell size={19} /><span style={{ position: "absolute", top: -3, right: -3, width: 8, height: 8, borderRadius: 999, background: T.red, border: "1.5px solid #fff" }} />
        </button>
        <button onClick={() => setPage("profile")} style={{ width: 34, height: 34, borderRadius: 999, background: T.spruceSoft, color: T.spruce, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13, ...fd }}>{role[0]}</button>
      </div>
    </div>
  );
}
function MobileSheet({ open, onClose, page, setPage, role, onLogout }) {
  if (!open) return null;
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(8,16,14,0.5)" }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ position: "absolute", top: 0, left: 0, bottom: 0, width: 280, background: T.spruceDeep, padding: "18px 0", overflowY: "auto" }}>
        <div className="flex items-center justify-between px-5 mb-4"><Logo dark size={22} /><button onClick={onClose} style={{ color: "#fff" }}><X size={20} /></button></div>
        {allowedNav(role).map((it) => {
          const Icon = it.icon, active = page === it.key;
          return <button key={it.key} onClick={() => { setPage(it.key); onClose(); }} className="flex items-center gap-3 w-full" style={{ padding: "11px 20px", background: active ? "rgba(255,255,255,0.12)" : "transparent", color: active ? "#fff" : "rgba(255,255,255,0.65)", fontSize: 14, ...fb }}><Icon size={18} />{it.label}</button>;
        })}
        <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)", marginTop: 10, paddingTop: 10 }}>
          <button onClick={() => { setPage("settings"); onClose(); }} className="flex items-center gap-3 w-full" style={{ padding: "11px 20px", color: "rgba(255,255,255,0.65)", fontSize: 14, ...fb }}><SettingsIcon size={18} />Settings</button>
          <button onClick={() => { onClose(); onLogout(); }} className="flex items-center gap-3 w-full" style={{ padding: "11px 20px", color: "rgba(255,255,255,0.65)", fontSize: 14, ...fb }}><LogOut size={18} />Logout</button>
        </div>
      </div>
    </div>
  );
}
function BottomNav({ page, setPage, onMore, role }) {
  return (
    <div className="md:hidden" style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: T.surface, borderTop: `1px solid ${T.line}`, display: "flex", zIndex: 40, paddingBottom: "env(safe-area-inset-bottom)" }}>
      {mobileNav(role).map((it) => {
        const Icon = it.icon, active = it.key !== "more" && page === it.key;
        return <button key={it.key} onClick={() => it.key === "more" ? onMore() : setPage(it.key)} className="flex-1 flex flex-col items-center gap-1" style={{ padding: "9px 0 8px", color: active ? T.spruce : T.inkFaint }}>
          <Icon size={20} strokeWidth={active ? 2.4 : 2} /><span style={{ fontSize: 10.5, fontWeight: active ? 700 : 500, ...fb }}>{it.label}</span>
        </button>;
      })}
    </div>
  );
}

/* ============================================================
   PAGES
   ============================================================ */

const formatTimeAgo = (dateString) => {
  if (!dateString) return 'Unknown';
  const diff = Math.floor((new Date() - new Date(dateString)) / 60000);
  if (diff < 1) return 'Just now';
  if (diff < 60) return `${diff} min ago`;
  const hours = Math.floor(diff / 60);
  if (hours < 24) return `${hours} hr ago`;
  return `${Math.floor(hours / 24)} days ago`;
};
function LoginPage({ onLogin }) {
  const [mode, setMode] = useState("password"), [showPw, setShowPw] = useState(false), [role, setRole] = useState("Administrator");
  const [email, setEmail] = useState(""), [password, setPassword] = useState(""), [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);

  const handleSupabaseAuth = async () => {
    if (!email || (!password && mode === "password")) {
      alert("Please enter both email and password.");
      return;
    }
    
    setLoading(true);
    let authRes;
    if (isSignUp) {
      authRes = await supabase.auth.signUp({ email, password });
    } else {
      authRes = await supabase.auth.signInWithPassword({ email, password });
    }
    const { data, error } = authRes;
    setLoading(false);
    
    if (error) {
      console.warn("Supabase Auth Error:", error.message);
      // For demo purposes (hackathon), we bypass strict auth gating if it fails
      // (e.g., if "Email Confirmations" are enabled in Supabase and blocking login).
      alert(`Supabase Auth Note: ${error.message}\n\nLetting you in for demo purposes!`);
      onLogin(role);
    } else {
      if (isSignUp) {
        alert("Account created successfully! Signing you in...");
      }
      onLogin(role);
    }
  };

  return (
    <div className="min-h-screen w-full flex" style={{ background: T.bg }}>
      <div className="hidden lg:flex flex-1 relative overflow-hidden" style={{ background: `linear-gradient(160deg,${T.spruceDeep} 0%,${T.spruce} 55%,#123B34 100%)` }}>
        <svg width="100%" height="100%" viewBox="0 0 500 700" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0, opacity: 0.5 }}>
          {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M -20 ${520 - i * 60} L 120 ${380 - i * 55} L 220 ${470 - i * 50} L 340 ${300 - i * 45} L 520 ${430 - i * 40}`} stroke="rgba(255,255,255,0.14)" strokeWidth="1.4" fill="none" />)}
        </svg>
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <Logo dark size={30} />
          <div>
            <div style={{ ...fm, color: "rgba(255,255,255,0.6)", fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>SEE - PREDICT - DECIDE - ACT - MONITOR</div>
            <h1 style={{ ...fd, color: "#fff", fontSize: 38, fontWeight: 700, lineHeight: 1.15, maxWidth: 420 }}>AI-Powered Logistics Intelligence for North East India</h1>
            <p style={{ ...fb, color: "rgba(255,255,255,0.7)", fontSize: 14.5, marginTop: 16, maxWidth: 400 }}>Real-time accessibility, disruption prediction and field intelligence for NER roads.</p>
          </div>
          <div className="flex items-center gap-6" style={{ color: "rgba(255,255,255,0.55)", fontSize: 12 }}><span>11 Districts monitored</span><span>-</span><span>420+ Corridors</span><span>-</span><span>24/7 AI Prediction</span></div>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center p-6">
        <div style={{ width: "100%", maxWidth: 400 }}>
          <div className="lg:hidden mb-8 flex justify-center"><Logo size={26} /></div>
          <h2 style={{ ...fd, fontSize: 24, fontWeight: 700, color: T.ink }}>{isSignUp ? "Create Account" : "Sign in"}</h2>
          <p style={{ ...fb, fontSize: 13, color: T.inkSoft, marginTop: 4 }}>{isSignUp ? "Register to access the control panel." : "Access your Route Rakshak control panel."}</p>
          <div className="flex gap-2 mt-6 mb-5">
            <Pill active={mode === "password"} onClick={() => setMode("password")}>Password</Pill>
            <Pill active={mode === "otp"} onClick={() => setMode("otp")}>OTP Login</Pill>
          </div>
          <div className="space-y-3.5">
            <div>
              <label style={{ ...fb, fontSize: 12.5, color: T.inkSoft, fontWeight: 600 }}>Email address</label>
              <div className="flex items-center gap-2 mt-1.5" style={{ border: `1px solid ${T.line}`, borderRadius: 10, padding: "10px 12px" }}>
                <Mail size={15} color={T.inkFaint} />
                <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="officer@nerlogistics.gov.in" style={{ border: "none", outline: "none", fontSize: 13.5, width: "100%", ...fb }} />
              </div>
            </div>
            {mode === "password" ? (
              <div>
                <label style={{ ...fb, fontSize: 12.5, color: T.inkSoft, fontWeight: 600 }}>Password</label>
                <div className="flex items-center gap-2 mt-1.5" style={{ border: `1px solid ${T.line}`, borderRadius: 10, padding: "10px 12px" }}>
                  <Lock size={15} color={T.inkFaint} />
                  <input value={password} onChange={(e) => setPassword(e.target.value)} type={showPw ? "text" : "password"} placeholder="Enter password" style={{ border: "none", outline: "none", fontSize: 13.5, width: "100%", ...fb }} />
                  <button onClick={() => setShowPw(!showPw)}>{showPw ? <EyeOff size={15} color={T.inkFaint} /> : <Eye size={15} color={T.inkFaint} />}</button>
                </div>
              </div>
            ) : (
              <div>
                <label style={{ ...fb, fontSize: 12.5, color: T.inkSoft, fontWeight: 600 }}>One-Time Password</label>
                <div className="flex items-center gap-2 mt-1.5" style={{ border: `1px solid ${T.line}`, borderRadius: 10, padding: "10px 12px" }}>
                  <Phone size={15} color={T.inkFaint} /><input placeholder="6-digit code" style={{ border: "none", outline: "none", fontSize: 13.5, width: "100%", ...fb }} />
                  <button style={{ fontSize: 11.5, fontWeight: 700, color: T.spruce, whiteSpace: "nowrap" }}>Send code</button>
                </div>
              </div>
            )}
            <div>
              <label style={{ ...fb, fontSize: 12.5, color: T.inkSoft, fontWeight: 600 }}>Role (For demo purposes)</label>
              <div className="grid grid-cols-2 gap-2 mt-1.5">
                {["Administrator", "District Officer", "Field Officer", "Driver"].map((r) => (
                  <button key={r} onClick={() => setRole(r)} style={{ padding: "9px 10px", borderRadius: 9, border: `1px solid ${role === r ? T.spruce : T.line}`, background: role === r ? T.spruceSoft : "#fff", color: role === r ? T.spruce : T.inkSoft, fontSize: 12, fontWeight: 600, ...fb, textAlign: "left" }}>{r}</button>
                ))}
              </div>
            </div>
            
            <button onClick={handleSupabaseAuth} disabled={loading} className="w-full flex items-center justify-center gap-2" style={{ background: T.spruce, color: "#fff", padding: "12px", borderRadius: 10, fontWeight: 700, fontSize: 14, ...fb, marginTop: 6 }}>
              {loading ? (isSignUp ? "Creating..." : "Signing in...") : (isSignUp ? "Create Account" : "Sign in")} <ArrowRight size={16} />
            </button>
            
            <div className="flex items-center justify-center pt-2" style={{ fontSize: 12.5, color: T.inkSoft }}>
              {isSignUp ? (
                <span>Already have an account? <button onClick={() => setIsSignUp(false)} style={{ color: T.spruce, fontWeight: 700 }}>Sign in</button></span>
              ) : (
                <span>Don't have an account? <button onClick={() => setIsSignUp(true)} style={{ color: T.spruce, fontWeight: 700 }}>Sign up</button></span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardPage({ setPage }) {
  const [alerts, setAlerts] = useState([]);
  const [stats, setStats] = useState({
    accessiblePct: "0%", accessibleCount: 0, totalRoutes: 0,
    restricted: 0,
    blocked: 0,
    incidents: 0,
    transit: 0,
    highRisk: 0
  });

  useEffect(() => {
    async function loadStats() {
      // 1. Fetch route segments for Accessible, Restricted, Blocked, and High-Risk
      const { data: segments } = await supabase.from('route_segments').select('status, risk_confidence');
      if (segments) {
        const total = segments.length;
        const open = segments.filter(s => s.status === 'open').length;
        const blocked = segments.filter(s => s.status === 'blocked').length;
        const risk = segments.filter(s => s.status === 'risk');
        const highRisk = risk.filter(s => s.risk_confidence > 0.6).length;
        const restricted = risk.length; // all risk are restricted
        
        const pct = total > 0 ? Math.round((open / total) * 100) : 0;
        
        setStats(prev => ({ ...prev, accessiblePct: `${pct}%`, accessibleCount: open, totalRoutes: total, restricted, blocked, highRisk }));
      }

      // 2. Fetch active incidents (total reports for now)
      const { count: reportCount } = await supabase.from('reports').select('*', { count: 'exact', head: true });
      if (reportCount !== null) {
        setStats(prev => ({ ...prev, incidents: reportCount }));
      }

      // 3. Fetch in-transit vehicles (trips table)
      const { count: transitCount } = await supabase.from('trips').select('*', { count: 'exact', head: true }).eq('status', 'in_transit');
      if (transitCount !== null) {
        setStats(prev => ({ ...prev, transit: transitCount }));
      }
    }

    async function loadAlerts() {
      const { data } = await supabase.from('alerts').select('*').order('timestamp', { ascending: false }).limit(3);
      if (data) {
        const mapped = data.map(a => {
          let levelStr = "Info";
          if (a.level === "error" || a.level === "critical") levelStr = "Critical";
          if (a.level === "warning") levelStr = "High";
          return {
            id: a.id,
            title: a.source === 'model_prediction' ? 'AI Risk Prediction' : 'System Alert',
            level: levelStr,
            time: formatTimeAgo(a.timestamp),
            location: a.segment_id || "Network Wide",
          };
        });
        setAlerts(mapped);
      }
    }
    
    loadStats();
    loadAlerts();

    // Setup real-time subscriptions to keep dashboard fresh
    const channel = supabase
      .channel('dashboard_stats')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'route_segments' }, loadStats)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, loadStats)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'trips' }, loadStats)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className="p-4 md:p-7 space-y-6">
      <SecHead eyebrow="Situation Overview" title="What's happening with NER logistics right now" subtitle="Live snapshot across 11 districts, monitored corridors and active field reports." />
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <KPI icon={CheckCircle2} label="Accessible Routes" value={stats.accessiblePct} delta="" deltaGood accent={T.green} accentSoft={T.greenSoft} />
        <KPI icon={AlertTriangle} label="Restricted Routes" value={stats.restricted.toString()} delta="" accent={T.amber} accentSoft={T.amberSoft} />
        <KPI icon={X} label="Blocked Routes" value={stats.blocked.toString()} delta="" accent={T.red} accentSoft={T.redSoft} />
        <KPI icon={Radio} label="Active Incidents" value={stats.incidents.toString()} delta="" accent={T.red} accentSoft={T.redSoft} />
        <KPI icon={Truck} label="In Transit" value={stats.transit.toString()} delta="" deltaGood accent={T.indigo} accentSoft={T.indigoSoft} />
        <KPI icon={Mountain} label="High-Risk Corridors" value={stats.highRisk.toString()} delta="" accent={T.violet} accentSoft={T.violetSoft} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <Card pad={16}>
            <div className="flex items-center justify-between mb-3 px-1">
              <div><div style={{ ...fd, fontWeight: 700, fontSize: 15, color: T.ink }}>Live Situation Map</div><div style={{ ...fb, fontSize: 11.5, color: T.inkFaint }}>Tap a road to inspect status and risk</div></div>
              <button onClick={() => setPage("map")} className="flex items-center gap-1" style={{ fontSize: 12, color: T.spruce, fontWeight: 700 }}>Full map <ChevronRight size={14} /></button>
            </div>
            <NERMap height={360} showVehicles />
          </Card>
        </div>
        <Card style={{ background: `linear-gradient(165deg,${T.violetSoft} 0%,#fff 60%)` }}>
          <div className="flex items-center gap-2 mb-1"><Brain size={17} color={T.violet} /><span style={{ ...fm, fontSize: 11, letterSpacing: "0.08em", color: T.violet, fontWeight: 700, textTransform: "uppercase" }}>AI Disruption Risk</span></div>
          <div className="grid grid-cols-2 gap-3 mt-3">
            {[["12", "High-risk corridors"], ["8", "Predicted in 24h"], ["19", "Predicted in 72h"], ["87%", "Top closure prob."]].map(([v, l]) => (
              <div key={l}><div style={{ ...fd, fontSize: 24, fontWeight: 700, color: T.ink }}>{v}</div><div style={{ fontSize: 11.5, color: T.inkSoft, ...fb }}>{l}</div></div>
            ))}
          </div>
          <div style={{ marginTop: 14, fontSize: 12, fontWeight: 600, color: T.inkSoft, ...fb }}>Main causes</div>
          <div className="flex flex-wrap gap-1.5 mt-1.5">
            {["Heavy rainfall", "Landslide probability", "Flooding", "Road damage"].map((c) => <span key={c} style={{ background: "#fff", border: `1px solid ${T.line}`, borderRadius: 999, padding: "4px 10px", fontSize: 11, color: T.inkSoft, ...fb }}>{c}</span>)}
          </div>
          <button onClick={() => setPage("predictions")} className="w-full mt-4 flex items-center justify-center gap-1.5" style={{ background: T.violet, color: "#fff", padding: "10px", borderRadius: 10, fontWeight: 700, fontSize: 12.5, ...fb }}>View AI Predictions <ChevronRight size={14} /></button>
        </Card>
      </div>
      <div>
        <div className="flex items-center justify-between mb-3">
          <div style={{ ...fd, fontWeight: 700, fontSize: 16, color: T.ink }}>Active Alerts</div>
          <button onClick={() => setPage("alerts")} className="flex items-center gap-1" style={{ fontSize: 12.5, color: T.spruce, fontWeight: 700 }}>View all <ChevronRight size={14} /></button>
        </div>
        <div className="grid md:grid-cols-3 gap-3">
          {alerts.map((a) => {
            const m = ALM[a.level] || ALM["Info"];
            return (
              <Card key={a.id} pad={16} style={{ borderLeft: `3px solid ${m.color}` }}>
                <div className="flex items-center justify-between mb-2"><SevBadge level={a.level} /><span style={{ fontSize: 11, color: T.inkFaint, ...fb }}>{a.time}</span></div>
                <div style={{ ...fb, fontWeight: 700, fontSize: 13.5, color: T.ink }}>{a.title}</div>
                <div style={{ ...fb, fontSize: 12, color: T.inkSoft, marginTop: 4 }}>{a.location}</div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function GISMapPage() {
  const [fs2, setFs2] = useState("all"), [q, setQ] = useState(""), [layers, setLayers] = useState({ vehicles: true, risk: true });
  const [roads, setRoads] = useState([]);
  
  useEffect(() => {
    async function loadRoads() {
      const { data } = await supabase.from('route_segments').select('*');
      if (data) {
        const mapped = data.map(r => {
          let mappedStatus = r.status;
          if (r.status === 'risk') mappedStatus = r.risk_confidence > 0.6 ? 'high-risk' : 'restricted';
          if (r.status === 'open') mappedStatus = 'accessible';
          
          return {
            id: r.id,
            name: r.name || r.id,
            from: r.id.split('-')[0] || 'Unknown',
            to: r.id.split('-')[1] || 'Unknown',
            status: mappedStatus
          };
        });
        setRoads(mapped);
      }
    }
    loadRoads();
  }, []);

  const visRoads = useMemo(() => {
    const lq = q.trim().toLowerCase();
    return roads.filter((r) => {
      if (fs2 !== "all" && r.status !== fs2) return false;
      if (!lq) return true;
      return r.name.toLowerCase().includes(lq) || r.from.toLowerCase().includes(lq) || r.to.toLowerCase().includes(lq);
    });
  }, [q, fs2, roads]);

  return (
    <div className="p-4 md:p-7 space-y-5">
      <SecHead eyebrow="GIS Accessibility Map" title="Live network view" subtitle="Search, filter and inspect road corridor accessibility." />
      <div className="flex flex-wrap gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-[220px]" style={{ background: "#fff", border: `1px solid ${T.line}`, borderRadius: 10, padding: "9px 12px" }}>
          <Search size={15} color={T.inkFaint} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search corridors" style={{ border: "none", outline: "none", fontSize: 13, width: "100%", ...fb }} />
        </div>
        {["all", "accessible", "restricted", "blocked", "high-risk"].map((s) => <Pill key={s} active={fs2 === s} onClick={() => setFs2(s)}>{s === "all" ? "All" : SM[s]?.label || s}</Pill>)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-3">
          <Card pad={14}><NERMap height={460} showVehicles={layers.vehicles} showRisk={layers.risk} filterStatus={fs2} /></Card>
          <div className="flex flex-wrap gap-2">
            <Pill active={layers.vehicles} onClick={() => setLayers((x) => ({ ...x, vehicles: !x.vehicles }))} icon={Truck}>Vehicles</Pill>
            <Pill active={layers.risk} onClick={() => setLayers((x) => ({ ...x, risk: !x.risk }))} icon={Brain}>Risk layer</Pill>
          </div>
        </div>
        <div className="space-y-3">
          <Card>
            <div style={{ ...fd, fontWeight: 700, fontSize: 13.5, color: T.ink, marginBottom: 8 }}>Corridors ({visRoads.length})</div>
            <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
              {visRoads.map((r) => (
                <div key={r.id} className="flex items-center justify-between w-full" style={{ padding: "8px 10px", borderRadius: 9, background: T.bgAlt, textAlign: "left" }}>
                  <div><div style={{ fontSize: 12.5, fontWeight: 700, color: T.ink, textTransform: 'capitalize', ...fb }}>{r.name}</div><div style={{ fontSize: 11, color: T.inkFaint, textTransform: 'capitalize', ...fb }}>{r.from} to {r.to}</div></div>
                  <StatusBadge status={r.status} />
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}


// Maps hazard type to a disruption-like status color
const HAZARD_STATUS = {
  Landslide: { color: T.red, label: 'Landslide' },
  Flood: { color: T.blue, label: 'Flooding' },
  Flooding: { color: T.blue, label: 'Flooding' },
  'Road Damage': { color: T.amber, label: 'Road Damage' },
  'Bridge Issue': { color: T.violet, label: 'Bridge Issue' },
  Traffic: { color: T.gray, label: 'Traffic' },
  Other: { color: T.gray, label: 'Other' },
};

function DisruptionsPage() {
  const [filter, setFilter] = useState("all");
  const [roads, setRoads] = useState([]);
  const [fieldReports, setFieldReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAll() {
      // Load route segments
      const { data: segData } = await supabase.from('route_segments').select('*');
      if (segData) {
        setRoads(segData.map(r => {
          let mappedStatus = r.status;
          if (r.status === 'risk') mappedStatus = r.risk_confidence > 0.6 ? 'high-risk' : 'restricted';
          if (r.status === 'open') mappedStatus = 'accessible';
          return {
            id: r.id, name: r.name || r.id,
            from: r.id.split('-')[0] || 'Unknown',
            to: r.id.split('-')[1] || 'Unknown',
            status: mappedStatus,
            cause: r.blocked_reason || 'Identified by AI model',
            delay: r.status === 'blocked' ? 'Route Closed' : 'Expect Delays',
            lastUpdated: formatTimeAgo(r.last_updated),
            alt: 'Check Route Planner'
          };
        }));
      }

      // Load field reports submitted via Incident Reporting
      const { data: rpData } = await supabase
        .from('reports')
        .select('*')
        .order('timestamp', { ascending: false });
      if (rpData) {
        setFieldReports(rpData.map(r => {
          // Resolve display type from note override or hazard_type
          let displayType = r.hazard_type;
          if (r.note && r.note.includes('[Type: ')) {
            displayType = r.note.split('[Type: ')[1].split(']')[0];
          }
          // Extract severity
          let sev = 'Medium';
          if (r.note && r.note.includes('Severity: High')) sev = 'High';
          if (r.note && r.note.includes('Severity: Critical')) sev = 'Critical';
          if (r.note && r.note.includes('Severity: Low')) sev = 'Low';
          // Clean note for display
          let desc = r.note || '';
          desc = desc.replace(/\[Type:[^\]]+\]/g, '').replace(/\[Severity:[^\]]+\]/g, '').trim();
          return {
            id: r.id,
            displayType,
            location: r.segment_id || 'Unknown segment',
            reported: formatTimeAgo(r.timestamp),
            sev,
            desc: desc || 'No additional details.',
          };
        }));
      }
      setLoading(false);
    }
    loadAll();

    // Realtime subscription for new reports
    const channel = supabase
      .channel('disruptions_reports_changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'reports' }, () => loadAll())
      .subscribe();
    return () => supabase.removeChannel(channel);
  }, []);

  const list = roads.filter((r) => r.status !== 'accessible' && (filter === 'all' || r.status === filter));

  return (
    <div className="p-4 md:p-7 space-y-6">
      <SecHead eyebrow="Disruptions" title="Corridors currently affected" subtitle="AI-monitored route segments and field-submitted incident reports." />

      {/* ── Route Segment Disruptions ── */}
      <div>
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <div style={{ ...fd, fontWeight: 700, fontSize: 15, color: T.ink }}>Route Segments</div>
          <div className="flex gap-2 flex-wrap">
            {['all', 'blocked', 'restricted', 'high-risk'].map((s) => (
              <Pill key={s} active={filter === s} onClick={() => setFilter(s)}>
                {s === 'all' ? `All (${roads.filter(r => r.status !== 'accessible').length})` : SM[s]?.label || s}
              </Pill>
            ))}
          </div>
        </div>
        {loading ? (
          <div style={{ ...fb, fontSize: 13, color: T.inkSoft }}>Loading disruptions from database...</div>
        ) : list.length === 0 ? (
          <div style={{ ...fb, fontSize: 13, color: T.inkSoft }}>No current disruptions match your filter.</div>
        ) : (
          <div className="grid md:grid-cols-2 gap-3">
            {list.map((r) => (
              <Card key={r.id} style={{ borderLeft: `3px solid ${SM[r.status]?.color || T.gray}` }}>
                <div className="flex items-center justify-between mb-2">
                  <div style={{ ...fd, fontWeight: 700, fontSize: 15, color: T.ink }}>{r.name}</div>
                  <StatusBadge status={r.status} />
                </div>
                <div style={{ fontSize: 12.5, color: T.inkSoft, ...fb, marginBottom: 10, textTransform: 'capitalize' }}>{r.from} → {r.to}</div>
                <div className="grid grid-cols-2 gap-2" style={{ fontSize: 12, ...fb }}>
                  <div><span style={{ color: T.inkFaint }}>Cause:</span> <span style={{ color: T.ink, fontWeight: 600 }}>{r.cause}</span></div>
                  <div><span style={{ color: T.inkFaint }}>Delay:</span> <span style={{ color: T.ink, fontWeight: 600 }}>{r.delay}</span></div>
                  <div><span style={{ color: T.inkFaint }}>Updated:</span> <span style={{ color: T.ink, fontWeight: 600 }}>{r.lastUpdated}</span></div>
                  <div><span style={{ color: T.inkFaint }}>Alt:</span> <span style={{ color: T.ink, fontWeight: 600 }}>{r.alt}</span></div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* ── Field Reports Section ── */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div style={{ ...fd, fontWeight: 700, fontSize: 15, color: T.ink }}>Field Reports</div>
          <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 9px', borderRadius: 999, background: T.redSoft, color: T.red, ...fb }}>LIVE</span>
          <span style={{ ...fb, fontSize: 12, color: T.inkFaint }}>{fieldReports.length} submitted</span>
        </div>
        {loading ? (
          <div style={{ ...fb, fontSize: 13, color: T.inkSoft }}>Loading field reports...</div>
        ) : fieldReports.length === 0 ? (
          <div style={{ ...fb, fontSize: 13, color: T.inkSoft }}>No field reports submitted yet.</div>
        ) : (
          <div className="grid md:grid-cols-2 gap-3">
            {fieldReports.map((r) => {
              const hs = HAZARD_STATUS[r.displayType] || HAZARD_STATUS.Other;
              const sevColor = r.sev === 'Critical' || r.sev === 'High' ? T.red : r.sev === 'Medium' ? T.amber : T.blue;
              const sevBg = r.sev === 'Critical' || r.sev === 'High' ? T.redSoft : r.sev === 'Medium' ? T.amberSoft : T.blueSoft;
              return (
                <Card key={r.id} style={{ borderLeft: `3px solid ${hs.color}` }}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 9px', borderRadius: 999, background: hs.color + '18', color: hs.color, ...fb }}>{hs.label}</span>
                      <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 9px', borderRadius: 999, background: sevBg, color: sevColor, ...fb }}>{r.sev}</span>
                    </div>
                    <span style={{ fontSize: 11, color: T.inkFaint, ...fb }}>{r.reported}</span>
                  </div>
                  <div style={{ ...fb, fontWeight: 700, fontSize: 13.5, color: T.ink, marginBottom: 4 }}>{r.location}</div>
                  {r.desc && r.desc !== 'No additional details.' && (
                    <div style={{ fontSize: 12, color: T.inkSoft, ...fb }}>{r.desc}</div>
                  )}
                  <div style={{ marginTop: 8, fontSize: 11, color: T.inkFaint, ...fb, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Camera size={11} /> Field officer report
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* Pure-SVG circular risk ring — no Recharts quirks */
function RiskRing({ score, band }) {
  const size = 180;
  const stroke = 16;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const filled = (score / 100) * circ;
  // Color based on score
  const ringColor = score >= 70 ? T.red : score >= 45 ? T.amber : T.green;
  const ringBg = score >= 70 ? T.redSoft : score >= 45 ? T.amberSoft : T.greenSoft;
  return (
    <svg
      width={size} height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{ display: 'block', margin: '0 auto', overflow: 'visible' }}
    >
      {/* Track */}
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={ringBg} strokeWidth={stroke} />
      {/* Progress arc — starts from top (rotate -90) */}
      <circle
        cx={size/2} cy={size/2} r={r}
        fill="none"
        stroke={ringColor}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={circ - filled}
        transform={`rotate(-90 ${size/2} ${size/2})`}
        style={{ transition: 'stroke-dashoffset 0.7s cubic-bezier(.4,0,.2,1)' }}
      />
      {/* Score */}
      <text
        x={size/2} y={size/2 - 10}
        textAnchor="middle" dominantBaseline="middle"
        fill={T.ink}
        style={{ fontSize: 34, fontWeight: 800, fontFamily: "'Sora','Space Grotesk',system-ui,sans-serif" }}
      >{score}%</text>
      {/* Band label */}
      <text
        x={size/2} y={size/2 + 16}
        textAnchor="middle" dominantBaseline="middle"
        fill={ringColor}
        style={{ fontSize: 10.5, fontWeight: 700, fontFamily: "'Inter',system-ui,sans-serif", letterSpacing: '0.06em' }}
      >{band}</text>
    </svg>
  );
}

function PredictionsPage() {
  const [active, setActive] = useState(HRC[0].id);
  const c = HRC.find((x) => x.id === active);
  return (
    <div className="p-4 md:p-7 space-y-5">
      <SecHead eyebrow="AI Disruption Prediction" title="Corridor risk intelligence" subtitle="Machine-learned risk scoring from rainfall, terrain, traffic and historical data."
        right={<div className="flex gap-1.5 flex-wrap">{HRC.map((h) => <Pill key={h.id} active={active === h.id} onClick={() => setActive(h.id)}>{h.name.split(" ")[0]}</Pill>)}</div>}
      />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card style={{ background: `linear-gradient(165deg,${T.violetSoft},#fff)` }}>
          <div className="flex items-center gap-2 mb-4">
            <Sparkles size={16} color={T.violet} />
            <span style={{ ...fm, fontSize: 11, color: T.violet, fontWeight: 700, letterSpacing: "0.06em" }}>CORRIDOR RISK SCORE</span>
          </div>
          {/* Pure SVG ring — always perfectly centred */}
          <div style={{ padding: '8px 0 12px' }}>
            <RiskRing score={c.score} band={c.band} />
          </div>
          <div style={{ background: "#fff", border: `1px solid ${T.line}`, borderRadius: 10, padding: 12, fontSize: 12.5, color: T.inkSoft, ...fb }}>
            High probability of disruption within 24 to 48 hours on {c.name}.
          </div>
        </Card>
        <Card>
          <div style={{ ...fd, fontWeight: 700, fontSize: 14, color: T.ink, marginBottom: 12 }}>Risk Factors</div>
          {[["Rainfall forecast", `${c.rain}%`], ["Landslide susceptibility", c.landslide], ["Terrain vulnerability", c.terrain], ["Historical incidents", c.historical], ["Traffic load", c.traffic]].map(([k, v]) => (
            <div key={k} className="mb-3">
              <div className="flex justify-between mb-1" style={{ fontSize: 12, ...fb }}><span style={{ color: T.inkSoft }}>{k}</span><span style={{ fontWeight: 700, color: T.ink }}>{v}</span></div>
              {typeof v === "string" && v.includes("%") && <div style={{ height: 6, borderRadius: 999, background: T.graySoft }}><div style={{ height: 6, borderRadius: 999, width: v, background: T.violet }} /></div>}
            </div>
          ))}
          <div style={{ marginTop: 10 }}>
            <div style={{ ...fd, fontWeight: 700, fontSize: 13, color: T.ink, marginBottom: 6 }}>7-day risk trend</div>
            <div style={{ width: "100%", height: 90 }}><ResponsiveContainer><AreaChart data={RISK_TREND}><defs><linearGradient id="rg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={T.violet} stopOpacity={0.35} /><stop offset="100%" stopColor={T.violet} stopOpacity={0} /></linearGradient></defs><XAxis dataKey="day" tick={{ fontSize: 10, fill: T.inkFaint }} axisLine={false} tickLine={false} /><RTooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} /><Area type="monotone" dataKey="risk" stroke={T.violet} strokeWidth={2} fill="url(#rg)" /></AreaChart></ResponsiveContainer></div>
          </div>
        </Card>
        <div className="space-y-5">
          <Card>
            <div style={{ ...fd, fontWeight: 700, fontSize: 14, color: T.ink, marginBottom: 10 }}>Expected Impact</div>
            {[["Closure probability", `${c.closure}%`], ["Estimated delay", c.delay], ["Affected districts", c.districts.join(", ")], ["Deliveries affected", c.deliveries]].map(([k, v]) => (
              <div key={k} className="flex justify-between py-1.5" style={{ borderTop: `1px solid ${T.line}`, fontSize: 12.5, ...fb }}>
                <span style={{ color: T.inkFaint }}>{k}</span><span style={{ fontWeight: 700, color: T.ink, textAlign: "right" }}>{v}</span>
              </div>
            ))}
          </Card>
          <Card style={{ background: T.spruceSoft, border: `1px solid ${T.spruce}22` }}>
            <div className="flex items-center gap-2 mb-2"><Zap size={16} color={T.spruce} /><span style={{ fontWeight: 700, fontSize: 13, color: T.spruce, ...fb }}>AI Recommendation</span></div>
            <div style={{ fontSize: 13, color: T.ink, ...fb, lineHeight: 1.5 }}>Pre-position medicines and essential supplies before the predicted closure window.</div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function RoutePlannerPage() {
  const [from, setFrom] = useState("Guwahati"), [to, setTo] = useState("Tawang"), [cargo, setCargo] = useState("Medicines"), [vehicle, setVehicle] = useState("Heavy Truck");
  const [plannedRoute, setPlannedRoute] = useState(null);
  const [routeStats, setRouteStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hazardWarnings, setHazardWarnings] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");

  const handlePlanRoute = async () => {
    const cFrom = CITIES[from];
    const cTo = CITIES[to];
    
    if (!cFrom || !cTo) {
      setErrorMsg("Invalid cities selected.");
      return;
    }
    if (from === to) {
      setErrorMsg("Please select different origin and destination.");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    setPlannedRoute(null);
    setRouteStats(null);
    setHazardWarnings([]);

    try {
      // 1. Fetch real route from OSRM
      const res = await fetch(`https://router.project-osrm.org/route/v1/driving/${cFrom.lng},${cFrom.lat};${cTo.lng},${cTo.lat}?geometries=geojson&overview=full`);
      const data = await res.json();

      if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
        throw new Error("Unable to calculate route. Please try again.");
      }

      const route = data.routes[0];
      const geometry = route.geometry; // GeoJSON LineString
      
      // Calculate ETA and Distance
      const distKm = (route.distance / 1000).toFixed(1);
      const hours = Math.floor(route.duration / 3600);
      const mins = Math.floor((route.duration % 3600) / 60);
      
      // 2. Hazard Detection against Supabase
      const { data: segments } = await supabase.from('route_segments').select('*');
      let hazards = [];
      
      if (segments && geometry && geometry.coordinates) {
        segments.forEach(seg => {
          if (seg.status !== 'open' && seg.lat && seg.lng) {
            // Simple distance check to see if the blocked/risk segment is near the route
            let minDistance = Infinity;
            geometry.coordinates.forEach(([lng, lat]) => {
              const d = Math.hypot(lng - seg.lng, lat - seg.lat);
              if (d < minDistance) minDistance = d;
            });
            
            // 0.05 degrees is roughly 5km
            if (minDistance < 0.05) {
              hazards.push(seg);
            }
          }
        });
      }

      setPlannedRoute(geometry);
      setRouteStats({ distance: `${distKm} km`, eta: `${hours}h ${mins}m` });
      setHazardWarnings(hazards);
    } catch (err) {
      setErrorMsg(err.message || "Unable to calculate route.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-7 space-y-5">
      <SecHead eyebrow="Decision Support" title="Alternate Route Planner" subtitle="Intelligent logistics decision-support system." />
      
      <Card>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          {[{ label: "FROM", v: from, s: setFrom, opts: Object.keys(CITIES) }, { label: "TO", v: to, s: setTo, opts: Object.keys(CITIES) }, { label: "CARGO", v: cargo, s: setCargo, opts: ["Medicines", "Food grains", "Fuel", "Construction material", "General FMCG"] }, { label: "VEHICLE", v: vehicle, s: setVehicle, opts: ["Heavy Truck", "Mini Truck", "Tanker", "Refrigerated Van"] }].map(({ label, v, s, opts }) => (
            <div key={label}>
              <label style={{ fontSize: 11.5, fontWeight: 700, color: T.inkSoft, ...fb }}>{label}</label>
              <select value={v} onChange={(e) => s(e.target.value)} style={{ width: "100%", marginTop: 4, border: `1px solid ${T.line}`, borderRadius: 9, padding: "9px 10px", fontSize: 13, ...fb }}>
                {opts.map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
          ))}
          <button onClick={handlePlanRoute} disabled={loading} className="flex items-center justify-center gap-2" style={{ background: T.spruce, color: "#fff", padding: "10px", borderRadius: 9, fontWeight: 700, fontSize: 13, ...fb }}>
            <Navigation size={15} />{loading ? "Planning..." : "Plan Route"}
          </button>
        </div>
        {errorMsg && <div style={{ marginTop: 12, color: T.red, fontSize: 13, fontWeight: 600 }}>{errorMsg}</div>}
      </Card>

      {(loading || plannedRoute) && (
        <>
          <Card pad={14}>
            {/* We pass plannedRoute to NERMap, which forwards it to RouteMap */}
            <NERMap height={300} plannedRoute={plannedRoute} />
          </Card>
          
          {routeStats && (
            <Card style={{ border: `1.5px solid ${T.spruce}`, position: "relative" }}>
              <span style={{ position: "absolute", top: -10, left: 16, background: T.spruce, color: "#fff", fontSize: 10.5, fontWeight: 700, padding: "3px 9px", borderRadius: 999, ...fb }}>RECOMMENDED ROUTE</span>
              <div style={{ ...fd, fontWeight: 700, fontSize: 16, color: T.ink, marginTop: 4 }}>
                {from} <ArrowRight size={14} className="inline mx-1" color={T.inkSoft} /> {to}
              </div>
              
              <div className="grid grid-cols-2 gap-4 mt-4" style={{ fontSize: 13, ...fb }}>
                <div><div style={{ color: T.inkFaint, fontSize: 12 }}>ETA</div><div style={{ fontWeight: 700, color: T.ink, fontSize: 16 }}>{routeStats.eta}</div></div>
                <div><div style={{ color: T.inkFaint, fontSize: 12 }}>Distance</div><div style={{ fontWeight: 700, color: T.ink, fontSize: 16 }}>{routeStats.distance}</div></div>
              </div>

              {hazardWarnings.length > 0 ? (
                <div style={{ marginTop: 16, background: T.redSoft, border: `1px solid rgba(229, 62, 62, 0.2)`, borderRadius: 9, padding: 12 }}>
                  <div style={{ ...fb, fontSize: 13, fontWeight: 700, color: T.red, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <AlertTriangle size={15} /> ⚠ Route contains hazardous sections!
                  </div>
                  <ul style={{ marginTop: 8, paddingLeft: 20, listStyleType: 'disc', fontSize: 12.5, color: T.ink }}>
                    {hazardWarnings.map(h => (
                      <li key={h.id} style={{ marginBottom: 4 }}>
                        <strong>{h.name || h.id}</strong> is <span style={{ color: h.status === 'blocked' ? T.red : T.amber, fontWeight: 700, textTransform: 'uppercase' }}>{h.status}</span> 
                        {h.blocked_reason && ` (${h.blocked_reason})`}
                      </li>
                    ))}
                  </ul>
                  <div style={{ marginTop: 8, fontSize: 12, color: T.red }}>Proceed with caution or find an alternative manual route.</div>
                </div>
              ) : (
                <div style={{ marginTop: 16, background: T.greenSoft, borderRadius: 9, padding: 12, fontSize: 12.5, color: T.green, fontWeight: 600, ...fb, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircle2 size={16} /> Route is clear of known blockages.
                </div>
              )}
            </Card>
          )}
        </>
      )}
    </div>
  );
}

function TrackingPage() {
  const [sel, setSel] = useState(VEHICLES[0].id);
  const stats = { total: VEHICLES.length, moving: VEHICLES.filter((x) => x.status === "In Transit").length, delayed: VEHICLES.filter((x) => x.status === "Delayed").length, atRisk: VEHICLES.filter((x) => x.risk === "high").length, delivered: VEHICLES.filter((x) => x.status === "Delivered").length };
  return (
    <div className="p-4 md:p-7 space-y-5">
      <SecHead eyebrow="Live Fleet" title="Vehicle Tracking" subtitle="Real-time position, cargo and risk exposure for every active shipment." />
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <KPI icon={Truck} label="Total" value={stats.total} accent={T.indigo} accentSoft={T.indigoSoft} />
        <KPI icon={Navigation} label="Moving" value={stats.moving} accent={T.green} accentSoft={T.greenSoft} />
        <KPI icon={Clock} label="Delayed" value={stats.delayed} accent={T.amber} accentSoft={T.amberSoft} />
        <KPI icon={AlertTriangle} label="At Risk" value={stats.atRisk} accent={T.red} accentSoft={T.redSoft} />
        <KPI icon={PackageCheck} label="Delivered" value={stats.delivered} accent={T.spruce} accentSoft={T.spruceSoft} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card pad={14} className="lg:col-span-2"><NERMap height={420} showVehicles /></Card>
        <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
          {VEHICLES.map((x) => (
            <Card key={x.id} pad={14} style={{ border: sel === x.id ? `1.5px solid ${T.indigo}` : `1px solid ${T.line}`, cursor: "pointer" }}>
              <button onClick={() => setSel(x.id)} className="w-full text-left">
                <div className="flex items-center justify-between">
                  <span style={{ ...fm, fontWeight: 700, fontSize: 13, color: T.ink }}>{x.id}</span>
                  <span style={{ fontSize: 10.5, fontWeight: 700, padding: "2px 8px", borderRadius: 999, background: x.status === "Delivered" ? T.greenSoft : x.status === "Delayed" ? T.redSoft : T.blueSoft, color: x.status === "Delivered" ? T.green : x.status === "Delayed" ? T.red : T.blue, ...fb }}>{x.status}</span>
                </div>
                <div style={{ fontSize: 12, color: T.inkSoft, marginTop: 4, ...fb }}>{x.cargo} - {x.origin} to {x.destination}</div>
                <div className="flex items-center gap-4 mt-2" style={{ fontSize: 11, color: T.inkFaint, ...fb }}>
                  <span className="flex items-center gap-1"><Gauge size={12} />{x.speed} km/h</span>
                  <span className="flex items-center gap-1"><Fuel size={12} />{x.fuel}%</span>
                  <span className="flex items-center gap-1"><Clock size={12} />{x.eta}</span>
                </div>
              </button>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

function IncidentReportingPage({ onSubmit }) {
  const [step, setStep] = useState(1), [type, setType] = useState(null), [severity, setSeverity] = useState("Medium"), [desc, setDesc] = useState(""), [photoFile, setPhotoFile] = useState(null), [photoPreview, setPhotoPreview] = useState(null);
  const [segments, setSegments] = useState([]);
  const [segmentId, setSegmentId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);
  const types = [{ k: "Landslide", icon: Mountain }, { k: "Flooding", icon: CloudRain }, { k: "Road Damage", icon: AlertTriangle }, { k: "Bridge Issue", icon: Building2 }, { k: "Traffic", icon: Truck }, { k: "Other", icon: MoreHorizontal }];
  
  useEffect(() => {
    async function loadSegments() {
      const { data } = await supabase.from('route_segments').select('id, name');
      if (data) {
        setSegments(data);
        if (data.length > 0) setSegmentId(data[0].id);
      }
    }
    loadSegments();
  }, []);

  const reset = () => {
    setStep(1); setType(null); setSeverity("Medium"); setDesc("");
    setPhotoFile(null); setPhotoPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };
  
  const handleFinalSubmit = async () => {
    setSubmitting(true);
    
    let safeHazardType = type || 'Other';
    let safeNote = desc + (severity ? ` [Severity: ${severity}]` : '');
    
    // Fallback: Ensure hazard_type passes strict DB check constraints
    if (safeHazardType !== 'Flood' && safeHazardType !== 'Landslide') {
      safeNote = `[Type: ${safeHazardType}] ` + safeNote;
      safeHazardType = 'Flood';
    }

    // Attempt to write to Supabase
    try {
      const { error } = await supabaseAdmin.from('reports').insert({
        hazard_type: safeHazardType,
        note: safeNote,
        segment_id: segmentId,
        // Mock a lat/lng for now since we don't have browser geolocation here
        lat: 27.2624,
        lng: 92.4235,
        photo_url: photoFile ? photoFile.name : null
      });
      if (error) {
        console.error("Insert error:", error);
        alert("Failed to submit report: " + error.message);
        setSubmitting(false);
        return;
      }
    } catch (e) {
      console.error(e);
      alert("Failed to connect to database");
      setSubmitting(false);
      return;
    }
    
    setSubmitting(false);
    onSubmit();
    reset();
  };

  return (
    <div className="p-4 md:p-7">
      <SecHead eyebrow="Field Report" title="Report an incident" subtitle="Built for difficult field conditions, quick to complete, works offline." />
      <Card style={{ maxWidth: 560, margin: "0 auto" }}>
        <div className="flex items-center gap-1 mb-6">{[1, 2, 3, 4].map((s) => <div key={s} style={{ flex: 1, height: 4, borderRadius: 999, background: step >= s ? T.spruce : T.graySoft }} />)}</div>
        {step === 1 && (
          <>
            <div style={{ ...fd, fontWeight: 700, fontSize: 16, color: T.ink, marginBottom: 4 }}>Step 1 - What happened?</div>
            <div style={{ fontSize: 12.5, color: T.inkSoft, ...fb, marginBottom: 16 }}>Select the incident type.</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {types.map((t) => {
                const Icon = t.icon;
                return (
                  <button key={t.k} onClick={() => { setType(t.k); setStep(2); }} className="flex flex-col items-center gap-2" style={{ padding: "18px 8px", borderRadius: 12, border: `1.5px solid ${type === t.k ? T.spruce : T.line}`, background: type === t.k ? T.spruceSoft : "#fff" }}>
                    <Icon size={22} color={type === t.k ? T.spruce : T.inkSoft} /><span style={{ fontSize: 12.5, fontWeight: 600, color: T.ink, ...fb }}>{t.k}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}
        {step === 2 && (
          <>
            <div style={{ ...fd, fontWeight: 700, fontSize: 16, color: T.ink, marginBottom: 4 }}>Step 2 - Location</div>
            <div style={{ fontSize: 12.5, color: T.inkSoft, ...fb, marginBottom: 16 }}>Select the affected road segment.</div>
            
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 11.5, fontWeight: 700, color: T.inkSoft, ...fb }}>ROAD SEGMENT</label>
              <select value={segmentId} onChange={(e) => setSegmentId(e.target.value)} style={{ width: "100%", marginTop: 4, border: `1px solid ${T.line}`, borderRadius: 9, padding: "9px 10px", fontSize: 13, ...fb }}>
                {segments.map((s) => <option key={s.id} value={s.id}>{s.name || s.id}</option>)}
              </select>
            </div>
            
            <div className="space-y-2">
              {[["GPS location", "27.2624 N, 92.4235 E"], ["Timestamp", new Date().toLocaleTimeString()]].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between" style={{ background: T.bgAlt, borderRadius: 9, padding: "10px 12px" }}>
                  <span style={{ fontSize: 12.5, color: T.inkSoft, ...fb }}>{k}</span><span style={{ fontSize: 12.5, fontWeight: 700, color: T.ink, ...fb }}>{v}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-6">
              <button onClick={() => setStep(1)} style={{ flex: 1, padding: 11, borderRadius: 10, border: `1px solid ${T.line}`, fontWeight: 700, fontSize: 13, ...fb }}>Back</button>
              <button onClick={() => setStep(3)} style={{ flex: 2, padding: 11, borderRadius: 10, background: T.spruce, color: "#fff", fontWeight: 700, fontSize: 13, ...fb }}>Continue</button>
            </div>
          </>
        )}
        {step === 3 && (
          <>
            <div style={{ ...fd, fontWeight: 700, fontSize: 16, color: T.ink, marginBottom: 4 }}>Step 3 - Add details</div>
            {/* Hidden real file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setPhotoFile(file);
                  setPhotoPreview(URL.createObjectURL(file));
                } else {
                  setPhotoFile(null);
                  setPhotoPreview(null);
                }
              }}
            />
            {/* Clickable upload zone */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex flex-col items-center justify-center gap-2"
              style={{
                border: `1.5px dashed ${photoFile ? T.spruce : T.line}`,
                borderRadius: 12, padding: photoFile ? '12px 10px' : '26px 10px',
                background: photoFile ? T.spruceSoft : T.bgAlt,
                cursor: 'pointer',
              }}
            >
              {photoPreview ? (
                <>
                  <img
                    src={photoPreview}
                    alt="Preview"
                    style={{ width: '100%', maxHeight: 160, objectFit: 'cover', borderRadius: 8, marginBottom: 6 }}
                  />
                  <span style={{ fontSize: 12, fontWeight: 600, color: T.spruce, ...fb, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Check size={14} /> {photoFile.name} &nbsp;<span style={{ color: T.inkFaint, fontWeight: 400 }}>Tap to change</span>
                  </span>
                </>
              ) : (
                <>
                  <Camera size={22} color={T.inkFaint} />
                  <span style={{ fontSize: 12.5, fontWeight: 600, color: T.inkSoft, ...fb }}>Tap to take photo or choose from gallery</span>
                  <span style={{ fontSize: 11, color: T.inkFaint, ...fb }}>JPG, PNG, HEIC supported</span>
                </>
              )}
            </button>
            <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Brief description (optional)" rows={3} style={{ width: "100%", marginTop: 12, border: `1px solid ${T.line}`, borderRadius: 10, padding: 10, fontSize: 13, ...fb, outline: "none", boxSizing: "border-box" }} />
            <div style={{ marginTop: 12, fontSize: 12, fontWeight: 700, color: T.inkSoft, ...fb }}>Severity</div>
            <div className="flex gap-2 mt-2">
              {["Low", "Medium", "High", "Critical"].map((s) => (
                <button key={s} onClick={() => setSeverity(s)} style={{ flex: 1, padding: "8px 0", borderRadius: 9, border: `1.5px solid ${severity === s ? T.spruce : T.line}`, background: severity === s ? T.spruceSoft : "#fff", fontSize: 12, fontWeight: 700, ...fb }}>{s}</button>
              ))}
            </div>
            <div className="flex gap-2 mt-6">
              <button onClick={() => setStep(2)} style={{ flex: 1, padding: 11, borderRadius: 10, border: `1px solid ${T.line}`, fontWeight: 700, fontSize: 13, ...fb }}>Back</button>
              <button onClick={() => setStep(4)} style={{ flex: 2, padding: 11, borderRadius: 10, background: T.spruce, color: "#fff", fontWeight: 700, fontSize: 13, ...fb }}>Review</button>
            </div>
          </>
        )}
        {step === 4 && (
          <>
            <div style={{ ...fd, fontWeight: 700, fontSize: 16, color: T.ink, marginBottom: 4 }}>Step 4 - Review and submit</div>
            <div className="space-y-2 mt-3">
              {[["Type", type || "None"], ["Severity", severity], ["Road Segment", segmentId], ["Description", desc || "None"], ["Photo", photoFile ? photoFile.name : "None"]].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between" style={{ background: T.bgAlt, borderRadius: 9, padding: "10px 12px" }}>
                  <span style={{ fontSize: 12.5, color: T.inkSoft, ...fb }}>{k}</span><span style={{ fontSize: 12.5, fontWeight: 700, color: T.ink, ...fb, maxWidth: 260, textAlign: "right" }}>{v}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-6">
              <button onClick={() => setStep(3)} style={{ flex: 1, padding: 11, borderRadius: 10, border: `1px solid ${T.line}`, fontWeight: 700, fontSize: 13, ...fb }}>Back</button>
              <button disabled={submitting} onClick={handleFinalSubmit} className="flex items-center justify-center gap-2" style={{ flex: 2, padding: 11, borderRadius: 10, background: T.green, color: "#fff", fontWeight: 700, fontSize: 13, ...fb }}>
                <Upload size={15} />{submitting ? "Submitting..." : "Submit Report"}
              </button>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

function LogisticsPage() {
  const shipments = [
    { id: "SHP-2291", cargo: "Medicines", route: "Guwahati to Tawang", status: "In Transit", priority: "Critical", vehicle: "AS01AB1234" },
    { id: "SHP-2292", cargo: "Food grains", route: "Itanagar to Bomdila", status: "Delayed", priority: "High", vehicle: "AR07CD4410" },
    { id: "SHP-2293", cargo: "Fuel", route: "Silchar to Aizawl", status: "In Transit", priority: "Medium", vehicle: "ML02EF7788" },
    { id: "SHP-2294", cargo: "Medical supplies", route: "Kohima to Imphal", status: "In Transit", priority: "Critical", vehicle: "NL05GH9021" },
    { id: "SHP-2295", cargo: "Essential FMCG", route: "Agartala to Shillong", status: "Delivered", priority: "Low", vehicle: "TR03KL5567" },
  ];
  return (
    <div className="p-4 md:p-7 space-y-5">
      <SecHead eyebrow="Logistics" title="Essential Supplies" subtitle="Track priority shipments of medicine, food and fuel across the network." />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPI icon={Package} label="Active Shipments" value="18" accent={T.indigo} accentSoft={T.indigoSoft} />
        <KPI icon={AlertTriangle} label="Critical Priority" value="5" accent={T.red} accentSoft={T.redSoft} />
        <KPI icon={Clock} label="Delayed" value="3" accent={T.amber} accentSoft={T.amberSoft} />
        <KPI icon={PackageCheck} label="Delivered Today" value="11" accent={T.green} accentSoft={T.greenSoft} />
      </div>
      <Card pad={0}>
        <div className="overflow-x-auto">
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5, ...fb }}>
            <thead><tr style={{ background: T.bgAlt, textAlign: "left" }}>{["Shipment", "Cargo", "Route", "Vehicle", "Priority", "Status"].map((h) => <th key={h} style={{ padding: "12px 16px", color: T.inkSoft, fontWeight: 700, fontSize: 11.5 }}>{h}</th>)}</tr></thead>
            <tbody>
              {shipments.map((s) => (
                <tr key={s.id} style={{ borderTop: `1px solid ${T.line}` }}>
                  <td style={{ padding: "12px 16px", fontWeight: 700, color: T.ink, ...fm, fontSize: 12 }}>{s.id}</td>
                  <td style={{ padding: "12px 16px", color: T.ink }}>{s.cargo}</td>
                  <td style={{ padding: "12px 16px", color: T.inkSoft }}>{s.route}</td>
                  <td style={{ padding: "12px 16px", color: T.inkSoft, ...fm, fontSize: 11.5 }}>{s.vehicle}</td>
                  <td style={{ padding: "12px 16px" }}><SevBadge level={s.priority} /></td>
                  <td style={{ padding: "12px 16px" }}><span style={{ fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 999, background: s.status === "Delivered" ? T.greenSoft : s.status === "Delayed" ? T.redSoft : T.blueSoft, color: s.status === "Delivered" ? T.green : s.status === "Delayed" ? T.red : T.blue }}>{s.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function AlertsPage() {
  const [filter, setFilter] = useState("All"), [openAlert, setOpenAlert] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function loadAlerts() {
      // Fetch from alerts table
      const { data: alertsData } = await supabase.from('alerts').select('*').order('timestamp', { ascending: false });
      // Fetch from reports table to surface field reports as alerts
      const { data: reportsData } = await supabase.from('reports').select('*').order('timestamp', { ascending: false });

      if (!isMounted) return;

      const mappedAlerts = (alertsData || []).map(a => {
        let levelStr = 'Info';
        if (a.level === 'error' || a.level === 'critical') levelStr = 'Critical';
        if (a.level === 'warning') levelStr = 'High';
        return {
          id: 'alert-' + a.id,
          title: a.source === 'model_prediction' ? 'AI Risk Prediction' : 'System Alert',
          level: levelStr,
          time: formatTimeAgo(a.timestamp),
          location: a.segment_id || 'Network Wide',
          cause: a.text,
          action: 'Monitor the segment and reroute if conditions worsen.',
          timestamp: a.timestamp,
          source: 'alert',
        };
      });

      const mappedReports = (reportsData || []).map(r => {
        // Resolve display type from note override
        let displayType = r.hazard_type;
        if (r.note && r.note.includes('[Type: ')) {
          displayType = r.note.split('[Type: ')[1].split(']')[0];
        }
        // Derive severity → alert level
        let levelStr = 'Info';
        if (r.note && (r.note.includes('Severity: Critical'))) levelStr = 'Critical';
        else if (r.note && r.note.includes('Severity: High')) levelStr = 'High';
        else if (r.note && r.note.includes('Severity: Medium')) levelStr = 'Medium';
        // Build clean description
        let desc = r.note || '';
        desc = desc.replace(/\[Type:[^\]]+\]/g, '').replace(/\[Severity:[^\]]+\]/g, '').trim();
        return {
          id: 'report-' + r.id,
          title: `Field Report — ${displayType}`,
          level: levelStr,
          time: formatTimeAgo(r.timestamp),
          location: r.segment_id || 'Unknown segment',
          cause: desc || `${displayType} reported by field officer.`,
          action: 'Review field report and update route status if necessary.',
          timestamp: r.timestamp,
          source: 'field_report',
        };
      });

      // Merge and sort newest first
      const merged = [...mappedAlerts, ...mappedReports].sort(
        (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
      );
      setAlerts(merged);
      if (isMounted) setLoading(false);
    }

    async function autoDeleteOldAlerts() {
      // Auto-delete alerts older than 24 hours
      const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      await supabase.from('alerts').delete().lt('timestamp', cutoff);
    }

    autoDeleteOldAlerts().then(() => loadAlerts());

    // Subscribe to realtime changes on both alerts and reports
    const channel = supabase
      .channel('alerts_and_reports_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'alerts' }, () => loadAlerts())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, () => loadAlerts())
      .subscribe();

    // Refresh timestamps every minute
    const interval = setInterval(() => { loadAlerts(); }, 60000);

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
      clearInterval(interval);
    };
  }, []);

  const handleDeleteAlert = async (e, id) => {
    e.stopPropagation();
    setDeletingId(id);
    // Optimistic remove
    setAlerts(prev => prev.filter(a => a.id !== id));
    // id is prefixed: "alert-<uuid>" or "report-<uuid>" — strip and route to correct table
    const isReport = id.startsWith('report-');
    const realId = isReport ? id.slice('report-'.length) : id.slice('alert-'.length);
    const table = isReport ? 'reports' : 'alerts';
    const { error } = await supabase.from(table).delete().eq('id', realId);
    if (error) {
      console.error(`Failed to delete from ${table}:`, error.message);
      // Reload to restore correct state
      const { data: aData } = await supabase.from('alerts').select('*').order('timestamp', { ascending: false });
      const { data: rData } = await supabase.from('reports').select('*').order('timestamp', { ascending: false });
      if (aData || rData) {
        const ma = (aData || []).map(a => ({ id: 'alert-' + a.id, ...a }));
        const mr = (rData || []).map(r => ({ id: 'report-' + r.id, ...r }));
        setAlerts([...ma, ...mr].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)));
      }
    }
    setDeletingId(null);
  };

  const filtered = alerts.filter((a) => filter === "All" || a.level === filter);

  return (
    <div className="p-4 md:p-7 space-y-5">
      <SecHead
        eyebrow="Alert Center"
        title="Active alerts"
        subtitle="Every alert routed to field officers, drivers and district administrators."
        right={
          <div style={{ ...fb, fontSize: 11.5, color: T.inkFaint, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Trash2 size={13} />
            <span>Auto-clears after 24h (Flooding exempt)</span>
          </div>
        }
      />
      <div className="flex gap-2 flex-wrap">
        {["All", "Critical", "High", "Medium", "Info"].map((f) => (
          <Pill key={f} active={filter === f} onClick={() => setFilter(f)}>{f}</Pill>
        ))}
      </div>

      {loading ? (
        <div style={{ ...fb, fontSize: 13, color: T.inkSoft }}>Loading alerts from database...</div>
      ) : filtered.length === 0 ? (
        <div style={{ ...fb, fontSize: 13, color: T.inkSoft }}>No alerts found for the selected filter.</div>
      ) : (
        <div className="space-y-3">
          {filtered.map((a) => {
            const m = ALM[a.level] || ALM["Info"];
            return (
              <Card key={a.id} style={{ borderLeft: `3px solid ${m.color}` }}>
                <div className="flex items-start gap-2">
                  <button onClick={() => setOpenAlert(a)} className="flex-1 text-left">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <SevBadge level={a.level} />
                        <span style={{ ...fd, fontWeight: 700, fontSize: 14, color: T.ink }}>{a.title}</span>
                        {a.source === 'field_report' && (
                          <span style={{ fontSize: 10.5, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: T.amberSoft, color: T.amber, ...fb, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Camera size={10} /> Field Report
                          </span>
                        )}
                      </div>
                      <span style={{ fontSize: 11.5, color: T.inkFaint, ...fb }}>{a.time}</span>
                    </div>
                    <div style={{ fontSize: 12.5, color: T.inkSoft, ...fb, marginTop: 6 }}>{a.location} · {a.cause}</div>
                  </button>
                  <button
                    id={`delete-alert-${a.id}`}
                    onClick={(e) => handleDeleteAlert(e, a.id)}
                    disabled={deletingId === a.id}
                    title="Delete alert"
                    style={{
                      flexShrink: 0, padding: '6px', borderRadius: 8,
                      color: deletingId === a.id ? T.inkFaint : T.inkFaint,
                      background: 'transparent', border: 'none', cursor: 'pointer',
                      transition: 'color 0.15s, background 0.15s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.color = T.red; e.currentTarget.style.background = T.redSoft; }}
                    onMouseLeave={e => { e.currentTarget.style.color = T.inkFaint; e.currentTarget.style.background = 'transparent'; }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={!!openAlert} onClose={() => setOpenAlert(null)} title={openAlert?.title}>
        {openAlert && (
          <div className="space-y-3">
            <SevBadge level={openAlert.level} />
            <div style={{ fontSize: 13, color: T.ink, ...fb }}><strong>Location:</strong> {openAlert.location}</div>
            <div style={{ fontSize: 12.5, color: T.inkSoft, ...fb }}><strong>Details:</strong> {openAlert.cause}</div>
            <div style={{ background: T.spruceSoft, borderRadius: 10, padding: 12, fontSize: 12.5, color: T.spruceDeep, ...fb }}>
              <strong>Recommended action:</strong> {openAlert.action}
            </div>
            <button
              onClick={(e) => { handleDeleteAlert(e, openAlert.id); setOpenAlert(null); }}
              style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6, color: T.red, fontSize: 13, fontWeight: 700, ...fb, background: T.redSoft, border: `1px solid ${T.red}22`, borderRadius: 9, padding: '9px 14px', cursor: 'pointer' }}
            >
              <Trash2 size={14} /> Delete Alert
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}

function AnalyticsPage() {
  const [range, setRange] = useState("30 Days");
  return (
    <div className="p-4 md:p-7 space-y-5">
      <SecHead eyebrow="Executive Overview" title="Analytics" subtitle="Network-wide performance, disruptions and delivery outcomes."
        right={<div className="flex gap-2">{["Today", "7 Days", "30 Days", "Custom"].map((r) => <Pill key={r} active={range === r} onClick={() => setRange(r)}>{r}</Pill>)}</div>}
      />
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <KPI icon={FileText} label="Total Reports" value="1,284" accent={T.indigo} accentSoft={T.indigoSoft} />
        <KPI icon={X} label="Blocked Roads" value="23" accent={T.red} accentSoft={T.redSoft} />
        <KPI icon={Brain} label="AI Predictions" value="61" accent={T.violet} accentSoft={T.violetSoft} />
        <KPI icon={Clock} label="Avg. Delay" value="2.4h" accent={T.amber} accentSoft={T.amberSoft} />
        <KPI icon={PackageCheck} label="Deliveries" value="948" accent={T.green} accentSoft={T.greenSoft} />
        <KPI icon={Fuel} label="Fuel Saved" value="6.1K L" accent={T.spruce} accentSoft={T.spruceSoft} />
      </div>
      <div className="grid lg:grid-cols-2 gap-5">
        <CCard title="Disruptions over time" subtitle="Predicted vs actual">
          <div style={{ width: "100%", height: 220 }}><ResponsiveContainer><LineChart data={DOT}><CartesianGrid strokeDasharray="3 3" stroke={T.line} /><XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} /><RTooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} /><Legend wrapperStyle={{ fontSize: 11 }} /><Line type="monotone" dataKey="predicted" stroke={T.violet} strokeWidth={2} dot={false} /><Line type="monotone" dataKey="actual" stroke={T.spruce} strokeWidth={2} dot={false} /></LineChart></ResponsiveContainer></div>
        </CCard>
        <CCard title="Most affected districts">
          <div style={{ width: "100%", height: 220 }}><ResponsiveContainer><BarChart data={DI} layout="vertical" margin={{ left: 20 }}><XAxis type="number" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={100} /><RTooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} /><Bar dataKey="value" fill={T.indigo} radius={[0, 6, 6, 0]} barSize={16} /></BarChart></ResponsiveContainer></div>
        </CCard>
        <CCard title="Incident types">
          <div style={{ width: "100%", height: 220 }}><ResponsiveContainer><PieChart><Pie data={ITP} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>{ITP.map((e, i) => <Cell key={i} fill={e.color} />)}</Pie><Legend wrapperStyle={{ fontSize: 11 }} /><RTooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} /></PieChart></ResponsiveContainer></div>
        </CCard>
        <CCard title="Delivery performance">
          <div style={{ width: "100%", height: 220 }}><ResponsiveContainer><BarChart data={DP}><XAxis dataKey="week" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} /><RTooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} /><Legend wrapperStyle={{ fontSize: 11 }} /><Bar dataKey="onTime" stackId="a" fill={T.green} /><Bar dataKey="delayed" stackId="a" fill={T.red} radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
        </CCard>
      </div>
    </div>
  );
}

function CalendarPage() {
  const [view, setView] = useState("predicted");
  const bc = { low: T.greenSoft, medium: T.amberSoft, high: T.redSoft }, bd = { low: T.green, medium: T.amber, high: T.red };
  return (
    <div className="p-4 md:p-7 space-y-5">
      <SecHead eyebrow="Seasonal Intelligence" title="Disruption Calendar" subtitle="Predicting seasonal closures using historical and forecast data."
        right={<div className="flex gap-2"><Pill active={view === "predicted"} onClick={() => setView("predicted")}>Predicted</Pill><Pill active={view === "historical"} onClick={() => setView("historical")}>Historical</Pill></div>}
      />
      <Card>
        <div className="grid grid-cols-7 gap-2 mb-2" style={{ fontSize: 11, fontWeight: 700, color: T.inkFaint, ...fb }}>
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <div key={d} className="text-center">{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-2">
          {CR.map((d) => (
            <div key={d.day} style={{ background: bc[d.band], borderRadius: 10, height: 64, padding: 8, position: "relative" }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: T.ink, ...fb }}>{d.day}</span>
              <span style={{ position: "absolute", bottom: 8, right: 8, width: 8, height: 8, borderRadius: 999, background: bd[d.band] }} />
            </div>
          ))}
        </div>
        <div className="flex items-center gap-4 mt-4" style={{ fontSize: 12, ...fb }}>
          {[["Low", T.green], ["Medium", T.amber], ["High", T.red]].map(([l, c]) => (
            <span key={l} className="flex items-center gap-1.5"><span style={{ width: 8, height: 8, borderRadius: 999, background: c, display: "inline-block" }} />{l}</span>
          ))}
        </div>
      </Card>
    </div>
  );
}

function StockpilingPage() {
  return (
    <div className="p-4 md:p-7 space-y-5">
      <SecHead eyebrow="Decision Support" title="Predictive Stockpiling" subtitle="AI-recommended pre-positioning of essential supplies ahead of predicted closures." />
      <Card style={{ borderLeft: `4px solid ${T.red}` }}>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div><SevBadge level="Critical" /><span style={{ marginLeft: 8, ...fd, fontWeight: 700, fontSize: 16, color: T.ink }}>HIGH RISK CLOSURE - {SP.corridor}</span></div>
          <div className="text-right"><div style={{ ...fd, fontSize: 28, fontWeight: 800, color: T.red }}>{SP.closureProbability}%</div><div style={{ fontSize: 11, color: T.inkFaint, ...fb }}>Closure probability</div></div>
        </div>
        <div style={{ fontSize: 12.5, color: T.inkSoft, ...fb, marginTop: 6 }}>Expected window: <strong style={{ color: T.ink }}>{SP.window}</strong></div>
      </Card>
      <div className="grid md:grid-cols-3 gap-3">
        {[{ icon: Boxes, label: "Medicine", value: SP.medicine, unit: "units" }, { icon: Package, label: "Food", value: SP.food, unit: "tonnes" }, { icon: Fuel, label: "Fuel", value: SP.fuel, unit: "KL" }].map(({ icon: Icon, label, value, unit }) => (
          <Card key={label} pad={18}><div className="flex items-center gap-2 mb-2"><Icon size={16} color={T.spruce} /><span style={{ fontWeight: 700, fontSize: 13, color: T.inkSoft, ...fb }}>{label}</span></div><div style={{ ...fd, fontSize: 26, fontWeight: 700, color: T.ink }}>{value} <span style={{ fontSize: 14, fontWeight: 500, color: T.inkFaint }}>{unit}</span></div></Card>
        ))}
      </div>
      <Card style={{ background: T.spruceSoft }}>
        <div className="flex items-center gap-2 mb-2"><Zap size={16} color={T.spruce} /><span style={{ fontWeight: 700, fontSize: 13, color: T.spruce, ...fb }}>AI Recommendation</span></div>
        <div style={{ fontSize: 13, color: T.ink, ...fb, lineHeight: 1.55 }}>{SP.recommendation}</div>
        <button className="flex items-center gap-2 mt-4" style={{ background: T.spruce, color: "#fff", padding: "10px 18px", borderRadius: 10, fontWeight: 700, fontSize: 12.5, ...fb }}><PackageCheck size={15} />Authorize Pre-Positioning</button>
      </Card>
    </div>
  );
}

function EconomicImpactPage() {
  const e = EI, total = e.logistics + e.agri + e.medical + e.construction, fmt = (n) => "Rs." + n.toLocaleString("en-IN");
  const pieData = [{ name: "Logistics", value: e.logistics, color: T.indigo }, { name: "Agricultural", value: e.agri, color: T.green }, { name: "Medical", value: e.medical, color: T.red }, { name: "Construction", value: e.construction, color: T.amber }];
  return (
    <div className="p-4 md:p-7 space-y-5">
      <SecHead eyebrow="Impact Analytics" title="Economic Impact Estimator" subtitle="Quantifying losses caused by delays, spoilage and disruptions." />
      <Card style={{ borderLeft: `4px solid ${T.indigo}` }}><div style={{ ...fd, fontWeight: 700, fontSize: 15, color: T.ink }}>{e.corridor}</div><div style={{ fontSize: 12.5, color: T.inkSoft, ...fb, marginTop: 2 }}>Estimated duration: {e.duration}</div></Card>
      <div className="grid md:grid-cols-4 gap-3">
        <KPI icon={Truck} label="Logistics" value={fmt(e.logistics)} accent={T.indigo} accentSoft={T.indigoSoft} />
        <KPI icon={TrendingUp} label="Agricultural" value={fmt(e.agri)} accent={T.green} accentSoft={T.greenSoft} />
        <KPI icon={AlertTriangle} label="Medical" value={fmt(e.medical)} accent={T.red} accentSoft={T.redSoft} />
        <KPI icon={Building2} label="Construction" value={fmt(e.construction)} accent={T.amber} accentSoft={T.amberSoft} />
      </div>
      <Card style={{ background: T.indigoSoft }}><div style={{ fontSize: 12.5, fontWeight: 700, color: T.indigo, ...fb }}>TOTAL ESTIMATED IMPACT</div><div style={{ ...fd, fontSize: 34, fontWeight: 800, color: T.ink, marginTop: 4 }}>{fmt(total)}</div></Card>
      <div className="grid lg:grid-cols-2 gap-5">
        <CCard title="Loss breakdown">
          <div style={{ width: "100%", height: 240 }}><ResponsiveContainer><PieChart><Pie data={pieData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>{pieData.map((d, i) => <Cell key={i} fill={d.color} />)}</Pie><Legend wrapperStyle={{ fontSize: 11 }} /><RTooltip formatter={(v) => fmt(v)} contentStyle={{ fontSize: 12, borderRadius: 8 }} /></PieChart></ResponsiveContainer></div>
        </CCard>
        <CCard title="Historical comparison">
          <div style={{ width: "100%", height: 240 }}><ResponsiveContainer><AreaChart data={EH}><defs><linearGradient id="eg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={T.indigo} stopOpacity={0.35} /><stop offset="100%" stopColor={T.indigo} stopOpacity={0} /></linearGradient></defs><XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} /><RTooltip formatter={(v) => fmt(v)} contentStyle={{ fontSize: 12, borderRadius: 8 }} /><Area type="monotone" dataKey="loss" stroke={T.indigo} strokeWidth={2} fill="url(#eg)" /></AreaChart></ResponsiveContainer></div>
        </CCard>
      </div>
    </div>
  );
}

function ReportsPage() {
  const [tab, setTab] = useState("All");
  const [reports, setReports] = useState([]);
  const [deletingId, setDeletingId] = useState(null);

  const mapReports = (data) => data.map(r => {
    let sev = "Medium";
    if (r.note && r.note.includes("Severity: High")) sev = "High";
    if (r.note && r.note.includes("Severity: Critical")) sev = "Critical";
    if (r.note && r.note.includes("Severity: Low")) sev = "Low";

    let trueType = r.hazard_type;
    if (r.note && r.note.includes("[Type: ")) {
      trueType = r.note.split("[Type: ")[1].split("]")[0];
    }

    return {
      id: r.id,
      type: trueType,
      location: r.segment_id || "Unknown",
      date: formatTimeAgo(r.timestamp),
      severity: sev,
      sync: "Synced",
      isFlooding: trueType === 'Flooding' || r.hazard_type === 'Flood',
    };
  });

  useEffect(() => {
    let isMounted = true;

    async function loadReports() {
      const { data } = await supabase.from('reports').select('*').order('timestamp', { ascending: false });
      if (data && isMounted) setReports(mapReports(data));
    }

    async function autoDeleteOldReports() {
      // Auto-delete reports older than 24h, but NEVER delete Flooding reports
      const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      // Fetch old non-Flooding reports to delete by ID
      const { data: oldReports } = await supabase
        .from('reports')
        .select('id, hazard_type, note')
        .lt('timestamp', cutoff);

      if (oldReports && oldReports.length > 0) {
        const toDelete = oldReports
          .filter(r => {
            const isFlood = r.hazard_type === 'Flood';
            const isFloodingType = r.note && r.note.includes('[Type: Flooding]');
            return !isFlood && !isFloodingType;
          })
          .map(r => r.id);

        if (toDelete.length > 0) {
          await supabase.from('reports').delete().in('id', toDelete);
        }
      }
    }

    autoDeleteOldReports().then(() => loadReports());

    const channel = supabase
      .channel('reports_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, () => {
        loadReports();
      })
      .subscribe();

    const interval = setInterval(() => { loadReports(); }, 60000);

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
      clearInterval(interval);
    };
  }, []);

  const handleDeleteReport = async (e, id) => {
    e.stopPropagation();
    setDeletingId(id);
    // Optimistic remove
    setReports(prev => prev.filter(r => r.id !== id));
    const { error } = await supabase.from('reports').delete().eq('id', id);
    if (error) {
      console.error('Failed to delete report:', error.message);
      const { data } = await supabase.from('reports').select('*').order('timestamp', { ascending: false });
      if (data) setReports(mapReports(data));
    }
    setDeletingId(null);
  };

  const visibleReports = reports.filter((r) => tab === "All" || r.sync === tab);

  return (
    <div className="p-4 md:p-7 space-y-5">
      <SecHead
        eyebrow="Field History"
        title="My Reports"
        subtitle="Every incident you have submitted, synced or pending."
        right={
          <div style={{ ...fb, fontSize: 11.5, color: T.inkFaint, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Trash2 size={13} />
            <span>Auto-clears after 24h · Flooding reports kept</span>
          </div>
        }
      />
      <div className="flex gap-2">
        {["All", "Synced", "Pending"].map((t) => (
          <Pill key={t} active={tab === t} onClick={() => setTab(t)}>{t}</Pill>
        ))}
      </div>

      {visibleReports.length === 0 ? (
        <div style={{ ...fb, fontSize: 13, color: T.inkSoft }}>You haven't submitted any reports yet.</div>
      ) : (
        <div className="space-y-2.5">
          {visibleReports.map((r) => (
            <Card key={r.id} pad={16}>
              <div className="flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <div style={{ ...fb, fontWeight: 700, fontSize: 13.5, color: T.ink }}>{r.type}</div>
                    {r.isFlooding && (
                      <span style={{ fontSize: 10.5, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: T.blueSoft, color: T.blue, ...fb }}>Kept — Flooding</span>
                    )}
                  </div>
                  <div style={{ fontSize: 12, color: T.inkSoft, ...fb, marginTop: 2 }}>{r.location} · {r.date}</div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <SevBadge level={r.severity} />
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 999, background: r.sync === 'Synced' ? T.greenSoft : T.amberSoft, color: r.sync === 'Synced' ? T.green : T.amber, ...fb }}>{r.sync}</span>
                  <button
                    id={`delete-report-${r.id}`}
                    onClick={(e) => handleDeleteReport(e, r.id)}
                    disabled={deletingId === r.id}
                    title="Delete report"
                    style={{
                      padding: '6px', borderRadius: 8,
                      color: T.inkFaint, background: 'transparent',
                      border: 'none', cursor: 'pointer',
                      transition: 'color 0.15s, background 0.15s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.color = T.red; e.currentTarget.style.background = T.redSoft; }}
                    onMouseLeave={e => { e.currentTarget.style.color = T.inkFaint; e.currentTarget.style.background = 'transparent'; }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function OfflinePage({ online, setOnline }) {
  const [syncing, setSyncing] = useState(false), [synced, setSynced] = useState(false);
  const [reportCount, setReportCount] = useState(0);
  
  useEffect(() => {
    async function loadCount() {
      const { count } = await supabase.from('reports').select('*', { count: 'exact', head: true });
      if (count !== null) setReportCount(count);
    }
    if (online) loadCount();
  }, [online]);

  const doSync = () => { setSyncing(true); setSynced(false); setTimeout(() => { setSyncing(false); setSynced(true); }, 800); };
  
  return (
    <div className="p-4 md:p-7 space-y-5">
      <SecHead eyebrow="Field Reliability" title="Offline Sync" subtitle="Reports keep saving locally when the network drops. This is a core feature, not an error." />
      <Card style={{ background: online ? T.greenSoft : T.spruceDeep, textAlign: "center", padding: 32 }}>
        {online ? (
          <>
            <Signal size={30} color={T.green} className="mx-auto" />
            <div style={{ ...fd, fontWeight: 700, fontSize: 18, color: T.ink, marginTop: 10 }}>You are online</div>
            <div style={{ fontSize: 12.5, color: T.inkSoft, ...fb, marginTop: 4 }}>All reports are syncing automatically.</div>
          </>
        ) : (
          <>
            <CloudOff size={30} color="#fff" className="mx-auto" />
            <div style={{ ...fd, fontWeight: 700, fontSize: 18, color: "#fff", marginTop: 10 }}>OFFLINE MODE</div>
            <div style={{ fontSize: 12.5, color: "rgba(255,255,255,0.75)", ...fb, marginTop: 4 }}>Your reports will be safely stored on this device.</div>
          </>
        )}
        <button onClick={() => setOnline(!online)} style={{ marginTop: 16, background: online ? "#fff" : "rgba(255,255,255,0.15)", color: online ? T.green : "#fff", border: `1px solid ${online ? T.green : "rgba(255,255,255,0.3)"}`, padding: "8px 16px", borderRadius: 999, fontSize: 12, fontWeight: 700, ...fb }}>
          Simulate {online ? "network loss" : "network restore"}
        </button>
      </Card>
      <div className="grid grid-cols-3 gap-3">
        <KPI icon={Clock} label="Pending Sync" value={online ? "0" : "1"} accent={T.amber} accentSoft={T.amberSoft} />
        <KPI icon={FileText} label="Saved Reports" value={reportCount} accent={T.indigo} accentSoft={T.indigoSoft} />
        <KPI icon={RefreshCw} label="Last Sync" value={online ? "Just now" : "Recently"} accent={T.spruce} accentSoft={T.spruceSoft} />
      </div>
      <Card>
        <div className="flex items-center justify-between">
          <div><div style={{ ...fd, fontWeight: 700, fontSize: 14, color: T.ink }}>Sync queue</div><div style={{ fontSize: 12, color: T.inkSoft, ...fb }}>{online ? "0 reports waiting to upload" : "1 report waiting to upload"}</div></div>
          <button onClick={doSync} disabled={!online} className="flex items-center gap-2" style={{ background: online ? T.spruce : T.graySoft, color: online ? "#fff" : T.inkFaint, padding: "9px 16px", borderRadius: 10, fontWeight: 700, fontSize: 12.5, ...fb }}>
            <RefreshCw size={14} />{syncing ? "Syncing..." : "Sync now"}
          </button>
        </div>
        {synced && <div className="flex items-center gap-2 mt-4" style={{ background: T.greenSoft, color: T.green, padding: "10px 14px", borderRadius: 10, fontSize: 12.5, fontWeight: 700, ...fb }}><CheckCircle2 size={16} />All reports synced successfully</div>}
      </Card>
      <Card style={{ background: T.blueSoft }}>
        <div className="flex items-center gap-2 mb-1"><MessageSquare size={16} color={T.blue} /><span style={{ fontWeight: 700, fontSize: 13, color: T.blue, ...fb }}>SMS Fallback</span></div>
        <div style={{ fontSize: 12.5, color: T.inkSoft, ...fb, marginBottom: 10 }}>Important alerts delivered via SMS when internet is unavailable.</div>
        <div style={{ background: "#fff", borderRadius: 10, padding: 12, fontSize: 12, ...fm, color: T.ink, border: `1px solid ${T.line}` }}>{SMST.en}</div>
      </Card>
    </div>
  );
}

function ProfilePage({ role, onLogout }) {
  const names = { Administrator: "Priyanka Sharma", "District Officer": "Dorjee Norbu", "Field Officer": "Anjali Kikon", Driver: "Nabin Deka" };
  return (
    <div className="p-4 md:p-7 space-y-5">
      <SecHead eyebrow="Account" title="Profile" />
      <Card>
        <div className="flex items-center gap-4">
          <div style={{ width: 60, height: 60, borderRadius: 999, background: T.spruceSoft, color: T.spruce, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 22, ...fd }}>{role[0]}</div>
          <div><div style={{ ...fd, fontWeight: 700, fontSize: 17, color: T.ink }}>{names[role] || role}</div><div style={{ fontSize: 12.5, color: T.inkSoft, ...fb }}>{role} - NER Logistics Command</div></div>
        </div>
        <div className="grid sm:grid-cols-2 gap-3 mt-6">
          {[["Employee ID", "NER-2291"], ["Email", "priyanka@nerlogistics.gov.in"], ["Phone", "+91 98xxxxxx21"], ["Assigned Region", "All Districts"]].map(([k, v]) => (
            <div key={k}><div style={{ fontSize: 11.5, color: T.inkFaint, ...fb }}>{k}</div><div style={{ fontSize: 13, fontWeight: 600, color: T.ink, ...fb, marginTop: 2 }}>{v}</div></div>
          ))}
        </div>
        <button onClick={onLogout} className="flex items-center gap-2 mt-6" style={{ color: T.red, fontSize: 13, fontWeight: 700, ...fb }}><LogOut size={16} />Logout</button>
      </Card>
    </div>
  );
}

function SettingsPage({ langLabel, setLangOpen, onLogout }) {
  const items = [{ icon: User, label: "Account Settings" }, { icon: Bell, label: "Notifications" }, { icon: Languages, label: `Language - ${langLabel}`, action: () => setLangOpen(true) }, { icon: WifiOff, label: "Offline Data" }, { icon: Phone, label: "SMS Alerts" }, { icon: Lock, label: "Privacy" }, { icon: RouteIcon, label: "Saved Routes" }, { icon: Info, label: "Help and Support" }, { icon: Shield, label: "About Route Rakshak" }];
  return (
    <div className="p-4 md:p-7 space-y-5">
      <SecHead eyebrow="Preferences" title="Settings" />
      <Card pad={4}>
        {items.map((it, i) => {
          const Icon = it.icon;
          return (
            <button key={i} onClick={it.action} className="flex items-center justify-between w-full" style={{ padding: "13px 14px", borderBottom: i < items.length - 1 ? `1px solid ${T.line}` : "none" }}>
              <span className="flex items-center gap-3" style={{ fontSize: 13.5, color: T.ink, ...fb }}><Icon size={17} color={T.inkSoft} />{it.label}</span>
              <ChevronRight size={15} color={T.inkFaint} />
            </button>
          );
        })}
        <button onClick={onLogout} className="flex items-center gap-3 w-full" style={{ padding: "13px 14px", color: T.red, fontSize: 13.5, fontWeight: 600, ...fb }}><LogOut size={17} />Logout</button>
      </Card>
    </div>
  );
}

function MorePage({ setPage, role }) {
  const excl = mobileNav(role).map((i) => i.key).filter((k) => k !== "more");
  const items = allowedNav(role).filter((i) => !excl.includes(i.key));
  return (
    <div className="p-4 space-y-1.5">
      <SecHead eyebrow="Menu" title="More" />
      {items.map((it) => {
        const Icon = it.icon;
        return (
          <button key={it.key} onClick={() => setPage(it.key)} className="flex items-center justify-between w-full" style={{ padding: "13px 14px", background: "#fff", borderRadius: 12, border: `1px solid ${T.line}` }}>
            <span className="flex items-center gap-3" style={{ fontSize: 13.5, color: T.ink, ...fb }}><Icon size={17} color={T.spruce} />{it.label}</span>
            <ChevronRight size={15} color={T.inkFaint} />
          </button>
        );
      })}
    </div>
  );
}

function LangModal({ open, onClose, lang, setLang }) {
  return (
    <Modal open={open} onClose={onClose} title={<span className="notranslate">Choose language</span>} width={380}>
      <div className="notranslate">
        <div className="grid grid-cols-2 gap-2">
          {LANGS.map((l) => (
            <button key={l.code} onClick={() => { setLang(l.code); onClose(); }} style={{ padding: "12px 10px", borderRadius: 10, border: `1.5px solid ${lang === l.code ? T.spruce : T.line}`, background: lang === l.code ? T.spruceSoft : "#fff", fontSize: 13.5, fontWeight: 600, color: T.ink, ...fb, textAlign: "left" }}>{l.label}</button>
          ))}
        </div>
        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: T.inkSoft, ...fb, marginBottom: 6 }}>Sample alert in {LANGS.find((l) => l.code === lang)?.label}</div>
          <div style={{ background: T.bgAlt, borderRadius: 10, padding: 12, fontSize: 12.5, color: T.ink, ...fm, lineHeight: 1.6 }}>{SMST[lang]}</div>
        </div>
      </div>
    </Modal>
  );
}

/* ============================================================
   ROOT APP
   ============================================================ */
export default function RouteRakshakApp() {
  const [authed, setAuthed] = useState(() => localStorage.getItem("authed") === "true");
  const [role, setRole] = useState(() => localStorage.getItem("role") || "Administrator");
  const [page, setPage] = useState(() => localStorage.getItem("page") || "dashboard");
  const [collapsed, setCollapsed] = useState(false), [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [online, setOnline] = useState(true);
  const [lang, setLang] = useState(() => localStorage.getItem("lang") || "en");
  const [langOpen, setLangOpen] = useState(false);
  const [selRoad, setSelRoad] = useState("r1"), [toast, setToast] = useState(false);
  const langLabel = LANGS.find((l) => l.code === lang)?.label || "English";
  
  useEffect(() => {
    localStorage.setItem("authed", authed);
    localStorage.setItem("role", role);
    localStorage.setItem("page", page);
    localStorage.setItem("lang", lang);
  }, [authed, role, page, lang]);

  const handleLogin = (r) => { setRole(r); setAuthed(true); setPage("dashboard"); };
  const handleLogout = () => { setAuthed(false); setPage("dashboard"); setMobileNavOpen(false); localStorage.removeItem("authed"); };
  const handleSubmit = () => { setToast(true); setPage("offline"); setTimeout(() => setToast(false), 3000); };
  useEffect(() => {
    if (!authed) return;
    const ak = allowedKeys(role);
    if (!ak.includes(page)) setPage("dashboard");
  }, [authed, role, page]);
  useEffect(() => {
    const link = document.createElement("link"); link.rel = "stylesheet"; link.href = FONTS;
    document.head.appendChild(link);
    return () => { if (document.head.contains(link)) document.head.removeChild(link); };
  }, []);

  // Google Translate injection
  useEffect(() => {
    if (!window.googleTranslateElementInit) {
      window.googleTranslateElementInit = () => {
        new window.google.translate.TranslateElement({ pageLanguage: 'en', autoDisplay: false }, 'google_translate_element');
      };
      const script = document.createElement('script');
      script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      document.body.appendChild(script);
      
      const div = document.createElement('div');
      div.id = 'google_translate_element';
      div.style.display = 'none';
      document.body.appendChild(div);
      
      // Hide Google Translate banner
      const style = document.createElement('style');
      style.textContent = `
        body { top: 0 !important; }
        .skiptranslate { display: none !important; }
        #goog-gt-tt { display: none !important; }
        .goog-te-spinner-pos { display: none !important; }
      `;
      document.head.appendChild(style);
    }
  }, []);

  useEffect(() => {
    // If going back to English and a translation cookie exists, wipe it and reload
    if (lang === 'en' && document.cookie.includes('googtrans')) {
      document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=" + location.hostname;
      window.location.reload();
      return;
    }

    const doTranslate = () => {
      const select = document.querySelector('.goog-te-combo');
      if (select && lang !== 'en') {
        select.value = lang;
        select.dispatchEvent(new Event('change'));
      }
    };
    const interval = setInterval(() => {
      if (document.querySelector('.goog-te-combo')) {
        clearInterval(interval);
        doTranslate();
      }
    }, 500);
    return () => clearInterval(interval);
  }, [lang]);
  if (!authed) return <LoginPage onLogin={handleLogin} />;
  const renderPage = () => {
    switch (page) {
      case "dashboard": return <DashboardPage setPage={setPage} selectedRoad={selRoad} setSelectedRoad={setSelRoad} />;
      case "map": return <GISMapPage />;
      case "disruptions": return <DisruptionsPage />;
      case "predictions": return <PredictionsPage />;
      case "routes": return <RoutePlannerPage />;
      case "stockpiling": return <StockpilingPage />;
      case "tracking": return <TrackingPage />;
      case "incidents": return <IncidentReportingPage onSubmit={handleSubmit} />;
      case "logistics": return <LogisticsPage />;
      case "alerts": return <AlertsPage />;
      case "analytics": return <AnalyticsPage />;
      case "calendar": return <CalendarPage />;
      case "economic": return <EconomicImpactPage />;
      case "reports": return <ReportsPage />;
      case "offline": return <OfflinePage online={online} setOnline={setOnline} />;
      case "profile": return <ProfilePage role={role} onLogout={handleLogout} />;
      case "settings": return <SettingsPage langLabel={langLabel} setLangOpen={setLangOpen} onLogout={handleLogout} />;
      case "more": return <MorePage setPage={setPage} role={role} />;
      default: return <DashboardPage setPage={setPage} selectedRoad={selRoad} setSelectedRoad={setSelRoad} />;
    }
  };
  return (
    <div style={{ ...fb, background: T.bg, minHeight: "100vh" }}>
      <div className="flex">
        <Sidebar page={page} setPage={setPage} collapsed={collapsed} setCollapsed={setCollapsed} role={role} onLogout={handleLogout} />
        <div className="flex-1 min-w-0" style={{ paddingBottom: 70 }}>
          <Topbar page={page} setPage={setPage} setMobileNavOpen={setMobileNavOpen} online={online} role={role} langLabel={langLabel} setLangOpen={setLangOpen} />
          {renderPage()}
        </div>
      </div>
      <MobileSheet open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} page={page} setPage={setPage} role={role} onLogout={handleLogout} />
      <BottomNav page={page} setPage={setPage} onMore={() => setPage("more")} role={role} />
      <LangModal open={langOpen} onClose={() => setLangOpen(false)} lang={lang} setLang={setLang} />
      <Toast message="Incident report saved. Syncing when online." show={toast} />
    </div>
  );
}
