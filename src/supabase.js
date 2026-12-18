import { createClient } from "@supabase/supabase-js";

// Game records live in Supabase Postgres. The only browser-side persistence is
// a first-party cookie for the Supabase anonymous-auth session; game state is
// never stored in localStorage or any browser storage.
const url = import.meta.env.VITE_SUPABASE_URL || "https://mkugbjqstsywihlcjntg.supabase.co";
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "sb_publishable_9bxufbT2QWrhwTw38_PG_g_tF8DjmvG";

function cookieName(key) {
  return "khemet_auth_" + btoa(key).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function readCookie(name) {
  const entry = document.cookie.split("; ").find((part) => part.startsWith(name + "="));
  return entry ? entry.slice(name.length + 1) : null;
}

const cookieStorage = {
  getItem(key) {
    const base = cookieName(key);
    const count = Number(readCookie(base + "_count") || 0);
    if (!count || count > 8) return null;
    let encoded = "";
    for (let i = 0; i < count; i += 1) {
      const part = readCookie(base + "_" + i);
      if (part === null) return null;
      encoded += part;
    }
    try {
      return decodeURIComponent(encoded);
    } catch {
      return null;
    }
  },
  setItem(key, value) {
    const base = cookieName(key);
    cookieStorage.removeItem(key);
    // Chunk the encoded session so no individual cookie exceeds browser limits.
    const encoded = encodeURIComponent(value);
    const chunks = encoded.match(/.{1,1800}/g) || [""];
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    const attributes = `; Path=/; SameSite=Lax; Max-Age=2592000${secure}`;
    document.cookie = `${base}_count=${chunks.length}${attributes}`;
    chunks.forEach((chunk, index) => {
      document.cookie = `${base}_${index}=${chunk}${attributes}`;
    });
  },
  removeItem(key) {
    const base = cookieName(key);
    const oldCount = Number(readCookie(base + "_count") || 0);
    const expired = "; Path=/; SameSite=Lax; Max-Age=0";
    document.cookie = `${base}_count=0${expired}`;
    for (let i = 0; i < Math.min(oldCount, 8); i += 1) {
      document.cookie = `${base}_${i}=${expired}`;
    }
  },
};

export const isConfigured = Boolean(url && anonKey);
export const supabase = isConfigured
  ? createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
        storage: cookieStorage,
      },
      realtime: {
        params: { eventsPerSecond: 10 },
      },
    })
  : null;
