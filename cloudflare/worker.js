const ALLOWED_ORIGIN = "https://annynn1990.github.io";
const corsHeaders = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
  "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Max-Age": "86400",
  "Vary": "Origin"
};
const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
});
const enc = new TextEncoder();
const dec = new TextDecoder();
const b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)))
  .replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
const unb64url = (value) => Uint8Array.from(
  atob(value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - value.length % 4) % 4)),
  (c) => c.charCodeAt(0)
);
const toJson = (value, fallback = {}) => {
  try { return value ? JSON.parse(value) : fallback; } catch { return fallback; }
};
const nowIso = () => new Date().toISOString();

async function passwordHash(password, salt) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" }, key, 256
  ));
}
async function signToken(payload, secret) {
  const body = b64url(enc.encode(JSON.stringify(payload)));
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, enc.encode(body));
  return body + "." + b64url(signature);
}
async function verifyToken(token, secret) {
  try {
    const [body, signature] = token.split(".");
    if (!body || !signature) return null;
    const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
    const valid = await crypto.subtle.verify("HMAC", key, unb64url(signature), enc.encode(body));
    if (!valid) return null;
    const payload = JSON.parse(dec.decode(unb64url(body)));
    return payload.exp > Math.floor(Date.now() / 1000) ? payload : null;
  } catch { return null; }
}
async function currentUser(request, env) {
  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const payload = await verifyToken(token, env.SESSION_SECRET);
  if (!payload?.sub || !payload?.playerId) return null;
  return payload;
}
async function ownPlayer(env, user) {
  return env.DB.prepare(
    "SELECT * FROM game_players WHERE owner_id = ? AND room_id = (SELECT id FROM game_rooms WHERE code = 'KMT-WORLD') LIMIT 1"
  ).bind(user.sub).first();
}
function serializePlayer(row) {
  if (!row) return null;
  return {
    ...row,
    character: toJson(row.character, {}),
    online: !!row.last_seen_at && (Date.now() - Date.parse(row.last_seen_at) < 45000)
  };
}
function serializeEvent(row) {
  return { ...row, payload: toJson(row.payload, {}) };
}
async function addEvent(env, roomId, playerId, eventType, message, payload = {}) {
  await env.DB.prepare(
    "INSERT INTO game_events (room_id, player_id, event_type, message, payload) VALUES (?, ?, ?, ?, ?)"
  ).bind(roomId, playerId, eventType, String(message).slice(0, 1000), JSON.stringify(payload ?? {})).run();
}

const SPAWN_CITIES = [{"cell":"AE58","col":31,"row":58,"name":"祭山城"},{"cell":"AF54","col":32,"row":54,"name":"鱷魚城"},{"cell":"AG50","col":33,"row":50,"name":"獵魚鳥城"},{"cell":"W26","col":23,"row":26,"name":"綠水城"},{"cell":"AQ75","col":43,"row":75,"name":"聖樹城"},{"cell":"AG55","col":33,"row":55,"name":"聖鷹城"},{"cell":"AE51","col":31,"row":51,"name":"紙莎草城"},{"cell":"AH51","col":34,"row":51,"name":"石柱城"},{"cell":"AM55","col":39,"row":55,"name":"綠松石城"},{"cell":"AH64","col":34,"row":64,"name":"黃金城"},{"cell":"AF60","col":32,"row":60,"name":"河馬城"},{"cell":"AF56","col":32,"row":56,"name":"藍蓮花城"},{"cell":"AG53","col":33,"row":53,"name":"白城"}];
function randomSpawnCity() { return SPAWN_CITIES[Math.floor(Math.random() * SPAWN_CITIES.length)]; }
function taipeiDate() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Taipei", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}
async function ensureCitySpawn(env, player) {
  const currentCharacter = toJson(player.character, {});
  if (currentCharacter.spawnInitialized === true || currentCharacter.spawnInitialized === 1) return player;
  const city = randomSpawnCity();
  const nextCharacter = { ...currentCharacter, spawnInitialized: true, spawnCityName: city.name, spawnCityCell: city.cell, spawnDate: taipeiDate() };
  const result = await env.DB.prepare(
    "UPDATE game_players SET map_col = ?, map_row = ?, character = ?, updated_at = ? WHERE id = ? AND COALESCE(json_extract(character, '$.spawnInitialized'), 0) <> 1"
  ).bind(city.col, city.row, JSON.stringify(nextCharacter), nowIso(), player.id).run();
  const updated = await env.DB.prepare("SELECT * FROM game_players WHERE id = ?").bind(player.id).first();
  if (result.meta?.changes) {
    await addEvent(env, player.room_id, player.id, "spawn", player.display_name + " 在 " + city.name + " 開始了旅程。", { city: city.name, cell: city.cell, col: city.col, row: city.row });
  }
  return updated || player;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    if (origin && origin !== ALLOWED_ORIGIN) return new Response("Forbidden origin", { status: 403 });
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });
    if (!env.DB || !env.SESSION_SECRET) return json({ error: "雲端服務尚未完成設定。" }, 503);
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/$/, "") || "/";
    try {
      if (request.method === "GET" && path === "/health") {
        const result = await env.DB.prepare(
          "SELECT (SELECT COUNT(*) FROM player_accounts) AS accounts, (SELECT COUNT(*) FROM game_rooms) AS rooms, (SELECT COUNT(*) FROM game_players) AS players, (SELECT COUNT(*) FROM game_events) AS events"
        ).first();
        return json({ ok: true, service: "khemet-auth", storage: "cloudflare-d1", ...result });
      }

      if (request.method === "POST" && path === "/register") {
        const body = await request.json();
        const id = String(body.playerId || "").trim().toLowerCase();
        const nickname = String(body.nickname || "").trim();
        const password = String(body.password || "");
        if (!/^[a-z0-9_]{3,20}$/.test(id)) return json({ error: "玩家 ID 須為 3–20 個英數字或底線。" }, 400);
        if (!nickname || nickname.length > 24) return json({ error: "暱稱須為 1–24 個字。" }, 400);
        if (password.length < 8 || password.length > 72) return json({ error: "密碼須為 8–72 個字元。" }, 400);
        const existing = await env.DB.prepare("SELECT player_id FROM player_accounts WHERE player_id = ? COLLATE NOCASE").bind(id).first();
        if (existing) return json({ error: "這個玩家 ID 已被使用，請換一個 ID。" }, 409);
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const hash = await passwordHash(password, salt);
        const userId = crypto.randomUUID();
        try {
          await env.DB.prepare(
            "INSERT INTO player_accounts (player_id, user_id, nickname, password_salt, password_hash) VALUES (?, ?, ?, ?, ?)"
          ).bind(id, userId, nickname, b64url(salt), b64url(hash)).run();
        } catch (error) {
          if (String(error).toLowerCase().includes("unique")) return json({ error: "這個玩家 ID 已被使用，請換一個 ID。" }, 409);
          throw error;
        }
        const token = await signToken({ sub: userId, playerId: id, nickname, exp: Math.floor(Date.now() / 1000) + 2592000 }, env.SESSION_SECRET);
        return json({ success: true, token, user: { id: userId, player_id: id, nickname } }, 201);
      }

      if (request.method === "POST" && path === "/login") {
        const body = await request.json();
        const id = String(body.playerId || "").trim().toLowerCase();
        const password = String(body.password || "");
        const account = await env.DB.prepare("SELECT * FROM player_accounts WHERE player_id = ? COLLATE NOCASE").bind(id).first();
        if (!account) return json({ error: "玩家 ID 或密碼錯誤。" }, 401);
        const candidate = await passwordHash(password, unb64url(account.password_salt));
        const stored = unb64url(account.password_hash);
        let mismatch = candidate.length ^ stored.length;
        for (let i = 0; i < Math.min(candidate.length, stored.length); i++) mismatch |= candidate[i] ^ stored[i];
        if (mismatch !== 0) return json({ error: "玩家 ID 或密碼錯誤。" }, 401);
        const token = await signToken({ sub: account.user_id, playerId: account.player_id, nickname: account.nickname, exp: Math.floor(Date.now() / 1000) + 2592000 }, env.SESSION_SECRET);
        return json({ success: true, token, user: { id: account.user_id, player_id: account.player_id, nickname: account.nickname } });
      }

      if (request.method === "GET" && path === "/me") {
        const user = await currentUser(request, env);
        if (!user) return json({ error: "登入已過期，請重新登入。" }, 401);
        const account = await env.DB.prepare("SELECT player_id, nickname FROM player_accounts WHERE user_id = ?").bind(user.sub).first();
        if (!account) return json({ error: "帳號不存在，請重新註冊。" }, 404);
        return json({ user: { id: user.sub, player_id: account.player_id, nickname: account.nickname } });
      }

      if (path.startsWith("/game/")) {
        const user = await currentUser(request, env);
        if (!user) return json({ error: "登入已過期，請重新登入。" }, 401);
        const account = await env.DB.prepare("SELECT player_id, nickname FROM player_accounts WHERE user_id = ?").bind(user.sub).first();
        if (!account) return json({ error: "找不到玩家帳號。" }, 404);

        if (request.method === "POST" && path === "/game/join") {
          await env.DB.prepare(
            "INSERT INTO game_rooms (id, code, title, game_day, time_of_day) VALUES (?, 'KMT-WORLD', '凱麥特大陸共同世界', 1, '上午行動') ON CONFLICT(code) DO NOTHING"
          ).bind(crypto.randomUUID()).run();
          const room = await env.DB.prepare("SELECT * FROM game_rooms WHERE code = 'KMT-WORLD'").first();
          let player = await env.DB.prepare("SELECT * FROM game_players WHERE room_id = ? AND owner_id = ?").bind(room.id, user.sub).first();
          if (!player) {
            const displayName = account.nickname || account.player_id;
            const spawn = randomSpawnCity();
            const playerId = crypto.randomUUID();
            const result = await env.DB.prepare(
              "INSERT OR IGNORE INTO game_players (id, room_id, owner_id, display_name, role, character, map_col, map_row, last_seen_at) VALUES (?, ?, ?, ?, 'player', ?, ?, ?, ?)"
            ).bind(playerId, room.id, user.sub, displayName, JSON.stringify({ characterName: displayName, gender: "", age: "", race: "", culture: "", level: 1, experience: 0, remainingPoints: 0, hpMax: 2, currentHP: 2, actionRestore: 1, defense: 0, bigActionMove: 1, strength: 1, strengthBonus: 0, dexterity: 1, dexterityBonus: 0, intelligence: 1, intelligenceBonus: 0, charisma: 1, charismaBonus: 0, equipment: { mainWeapon: "", offWeapon: "", shield: "", head: "", body: "", mount: "" }, inventory: [], silver: 0, npcRelations: "", companionNpcs: "", diceSheetValues: { D2: 1, D4: 3, D6: 2, D8: 2, D12: 1, D20: 13 }, spawnInitialized: true, spawnCityName: spawn.name, spawnCityCell: spawn.cell, spawnDate: taipeiDate() }), spawn.col, spawn.row, nowIso()).run();
            player = await env.DB.prepare("SELECT * FROM game_players WHERE room_id = ? AND owner_id = ?").bind(room.id, user.sub).first();
            if (result.meta?.changes) await addEvent(env, room.id, player.id, "join", displayName + " 進入了凱麥特大陸共同世界。", {});
          } else {
            player = await ensureCitySpawn(env, player);
            await env.DB.prepare("UPDATE game_players SET last_seen_at = ?, updated_at = ? WHERE id = ?").bind(nowIso(), nowIso(), player.id).run();
            player.last_seen_at = nowIso();
          }
          return json({ room, player: serializePlayer(player) });
        }

        if (request.method === "GET" && path === "/game/state") {
          let own = await ownPlayer(env, user);
          if (!own) return json({ error: "尚未建立角色，請重新登入。" }, 404);
          own = await ensureCitySpawn(env, own);
          const room = await env.DB.prepare("SELECT * FROM game_rooms WHERE id = ?").bind(own.room_id).first();
          await env.DB.prepare("UPDATE game_players SET last_seen_at = ?, updated_at = ? WHERE id = ?").bind(nowIso(), nowIso(), own.id).run();
          const [playerRows, eventRows] = await Promise.all([
            env.DB.prepare("SELECT * FROM game_players WHERE room_id = ? ORDER BY created_at ASC").bind(own.room_id).all(),
            env.DB.prepare("SELECT * FROM game_events WHERE room_id = ? ORDER BY created_at DESC, id DESC LIMIT 24").bind(own.room_id).all()
          ]);
          const players = (playerRows.results || []).map(serializePlayer);
          const self = players.find((p) => p.id === own.id) || serializePlayer(own);
          return json({
            room,
            player: self,
            players,
            events: (eventRows.results || []).map(serializeEvent),
            online_ids: players.filter((p) => p.online).map((p) => p.id)
          });
        }

        if (request.method === "PATCH" && path === "/game/player") {
          const own = await ownPlayer(env, user);
          if (!own) return json({ error: "尚未建立角色。" }, 404);
          const body = await request.json();
          const fields = [];
          const values = [];
          if (Object.prototype.hasOwnProperty.call(body, "character")) {
            if (!body.character || typeof body.character !== "object" || Array.isArray(body.character)) return json({ error: "角色資料格式錯誤。" }, 400);
            fields.push("character = ?");
            values.push(JSON.stringify(body.character));
          }
          if (Object.prototype.hasOwnProperty.call(body, "display_name")) {
            const name = String(body.display_name || "").trim();
            if (!name || name.length > 40) return json({ error: "玩家名稱須為 1–40 個字。" }, 400);
            fields.push("display_name = ?");
            values.push(name);
          }
          if (Object.prototype.hasOwnProperty.call(body, "map_col") || Object.prototype.hasOwnProperty.call(body, "map_row")) {
            return json({ error: "玩家位置只能透過每日一次的大行動移動。" }, 403);
          }
          if (!fields.length) return json({ error: "沒有可更新的欄位。" }, 400);
          fields.push("updated_at = ?");
          values.push(nowIso());
          values.push(own.id, user.sub);
          await env.DB.prepare("UPDATE game_players SET " + fields.join(", ") + " WHERE id = ? AND owner_id = ?").bind(...values).run();
          const updated = await env.DB.prepare("SELECT * FROM game_players WHERE id = ?").bind(own.id).first();
          return json({ player: serializePlayer(updated) });
        }


        if (request.method === "POST" && path === "/game/move") {
          let own = await ownPlayer(env, user);
          if (!own) return json({ error: "尚未建立角色。" }, 404);
          own = await ensureCitySpawn(env, own);
          const body = await request.json();
          const col = Number(body.map_col);
          const row = Number(body.map_row);
          if (!Number.isInteger(col) || col < 1 || col > 43 || !Number.isInteger(row) || row < 1 || row > 87) {
            return json({ error: "目的地超出大陸地圖範圍。" }, 400);
          }
          const actionDate = taipeiDate();
          const character = toJson(own.character, {});
          if (character.lastBigActionDate === actionDate) return json({ error: "今天的大行動已經使用，請等台灣時間午夜重置。" }, 409);
          const nextCharacter = { ...character, lastBigActionDate: actionDate };
          const updatedMove = await env.DB.prepare(
            "UPDATE game_players SET map_col = ?, map_row = ?, character = ?, updated_at = ? WHERE id = ? AND owner_id = ? AND COALESCE(json_extract(character, '$.lastBigActionDate'), '') <> ?"
          ).bind(col, row, JSON.stringify(nextCharacter), nowIso(), own.id, user.sub, actionDate).run();
          if (!updatedMove.meta?.changes) return json({ error: "今天的大行動已經使用，請等台灣時間午夜重置。" }, 409);
          const updated = await env.DB.prepare("SELECT * FROM game_players WHERE id = ?").bind(own.id).first();
          return json({ success: true, action_date: actionDate, player: serializePlayer(updated) });
        }

        if (request.method === "POST" && path === "/game/events") {
          const own = await ownPlayer(env, user);
          if (!own) return json({ error: "尚未建立角色。" }, 404);
          const body = await request.json();
          const message = String(body.message || "").trim();
          const eventType = String(body.event_type || "journal").slice(0, 40);
          if (!message || message.length > 1000) return json({ error: "紀錄內容須為 1–1000 個字。" }, 400);
          await addEvent(env, own.room_id, own.id, eventType, message, body.payload ?? {});
          return json({ success: true });
        }

        if (request.method === "PATCH" && path === "/game/room") {
          const own = await ownPlayer(env, user);
          if (!own) return json({ error: "尚未建立角色。" }, 404);
          const body = await request.json();
          const gameDay = Number(body.game_day);
          const timeOfDay = String(body.time_of_day || "");
          const allowed = ["上午行動", "下午行動", "夜晚行動", "大行動"];
          if (!Number.isInteger(gameDay) || gameDay < 1 || !allowed.includes(timeOfDay)) return json({ error: "世界時間資料不正確。" }, 400);
          await env.DB.prepare("UPDATE game_rooms SET game_day = ?, time_of_day = ?, updated_at = ? WHERE id = ?")
            .bind(gameDay, timeOfDay, nowIso(), own.room_id).run();
          return json({ success: true, game_day: gameDay, time_of_day: timeOfDay });
        }
      }
      return json({ error: "找不到這個 API 路徑。" }, 404);
    } catch (error) {
      return json({ error: "雲端服務發生錯誤，請稍後重試。", detail: String(error?.message || error).slice(0, 240) }, 500);
    }
  }
};