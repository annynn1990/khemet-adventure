const API_BASE = "https://khemet-auth.annynn1990.workers.dev";
const TOKEN_COOKIE = "khemet_session";
function readToken() {
  const item = document.cookie.split("; ").find((part) => part.startsWith(TOKEN_COOKIE + "="));
  return item ? decodeURIComponent(item.slice(TOKEN_COOKIE.length + 1)) : "";
}
function writeToken(token) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = TOKEN_COOKIE + "=" + encodeURIComponent(token) + "; Path=/; SameSite=Lax; Max-Age=2592000" + secure;
}
function clearToken() {
  document.cookie = TOKEN_COOKIE + "=; Path=/; SameSite=Lax; Max-Age=0";
}
async function request(path, options = {}) {
  const token = readToken();
  const response = await fetch(API_BASE + path, {
    method: options.method || "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...(options.headers || {})
    },
    ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {})
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401) clearToken();
    const message = data.error || "雲端服務暫時無法使用。";
    const detail = typeof data.detail === "string" && data.detail.trim() ? data.detail.trim() : "";
    throw new Error(detail ? message + "（診斷：" + detail + "）" : message);
  }
  return data;
}
export const isConfigured = true;
export const api = {
  async me() { return request("/me"); },
  async register(playerId, nickname, password) {
    const data = await request("/register", { method: "POST", body: { playerId, nickname, password } });
    writeToken(data.token);
    return data.user;
  },
  async login(playerId, password) {
    const data = await request("/login", { method: "POST", body: { playerId, password } });
    writeToken(data.token);
    return data.user;
  },
  async join() { return request("/game/join", { method: "POST", body: {} }); },
  async state() { return request("/game/state"); },
  async updatePlayer(body) { return request("/game/player", { method: "PATCH", body }); },
  async bigActionMove(map_col,map_row) { return request("/game/move",{method:"POST",body:{map_col,map_row}}); },
  async event(message, eventType = "journal", payload = {}) {
    return request("/game/events", { method: "POST", body: { message, event_type: eventType, payload } });
  },
  async updateRoom(gameDay, timeOfDay) {
    return request("/game/room", { method: "PATCH", body: { game_day: gameDay, time_of_day: timeOfDay } });
  }
};
