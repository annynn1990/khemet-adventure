import { createClient } from "npm:@supabase/supabase-js@2.57.0";

const allowedOrigins = new Set([
  "https://annynn1990.github.io",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
]);

function cors(origin: string | null) {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
  if (origin && allowedOrigins.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}

function respond(origin: string | null, status: number, data: Record<string, unknown>) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...cors(origin), "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function secretKey(): string | null {
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (legacy) return legacy;
  try {
    const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
    if (typeof keys.default === "string") return keys.default;
    return Object.values(keys).find((v): v is string => typeof v === "string" && !!v) || null;
  } catch {
    return null;
  }
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (origin && !allowedOrigins.has(origin)) return new Response("Forbidden", { status: 403 });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
  if (req.method !== "POST") return respond(origin, 405, { error: "只接受 POST 請求。" });

  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 4096) return respond(origin, 413, { error: "註冊資料過大。" });
    body = JSON.parse(raw);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("invalid");
  } catch {
    return respond(origin, 400, { error: "註冊資料格式錯誤。" });
  }

  const id = typeof body.id === "string" ? body.id.trim().toLowerCase() : "";
  const nickname = typeof body.nickname === "string" ? body.nickname.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!/^[a-z0-9_]{3,20}$/.test(id)) return respond(origin, 400, { error: "玩家 ID 請使用 3–20 個英文字母、數字或底線。" });
  if (Array.from(nickname).length < 1 || Array.from(nickname).length > 24) return respond(origin, 400, { error: "暱稱長度必須為 1–24 個字元。" });
  if (Array.from(password).length < 8 || Array.from(password).length > 128) return respond(origin, 400, { error: "密碼長度必須為 8–128 個字元。" });

  const url = Deno.env.get("SUPABASE_URL");
  const key = secretKey();
  if (!url || !key) {
    console.error("register-player: server secret configuration missing");
    return respond(origin, 500, { error: "註冊服務尚未完成伺服器設定。" });
  }

  const admin = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
  const email = `${id}@players.khemet.invalid`;
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { player_id: id, nickname },
  });

  if (error || !data.user) {
    const message = (error?.message || "").toLowerCase();
    if (error?.status === 422 || message.includes("already") || message.includes("exists") || message.includes("duplicate")) {
      return respond(origin, 409, { error: "這個玩家 ID 已經有人使用，請換一個 ID。" });
    }
    console.error("register-player: createUser failed", error?.status, error?.code || "unknown");
    return respond(origin, 500, { error: "建立帳號失敗，請稍後再試。" });
  }

  const { error: profileError } = await admin.from("game_player_accounts").insert({
    id,
    auth_user_id: data.user.id,
    nickname,
  });

  if (profileError) {
    await admin.auth.admin.deleteUser(data.user.id);
    if (profileError.code === "23505") {
      return respond(origin, 409, { error: "這個玩家 ID 已經有人使用，請換一個 ID。" });
    }
    console.error("register-player: profile insert failed", profileError.code || "unknown");
    return respond(origin, 500, { error: "儲存玩家資料失敗，請稍後再試。" });
  }

  return respond(origin, 201, { success: true, player: { id, nickname } });
});
