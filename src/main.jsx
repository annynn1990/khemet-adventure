import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { supabase, isConfigured } from "./supabase.js";
import "./style.css";

const DICE = [2, 4, 6, 8, 12, 20];
const PERIODS = ["上午行動", "下午行動", "夜晚行動", "大行動"];
const FRESH_CHARACTER = {
  characterName: "",
  gender: "",
  age: "",
  race: "",
  culture: "",
  level: 1,
  experience: 0,
  remainingPoints: 0,
  hpMax: 2,
  currentHP: 2,
  actionRestore: 1,
  defense: 0,
  bigActionMove: 1,
  strength: 1,
  strengthBonus: 0,
  dexterity: 1,
  dexterityBonus: 0,
  intelligence: 1,
  intelligenceBonus: 0,
  charisma: 1,
  charismaBonus: 0,
  equipment: { mainWeapon: "", offWeapon: "", shield: "", head: "", body: "", mount: "" },
  inventory: [],
  silver: 0,
  npcRelations: "",
  companionNpcs: "",
  diceSheetValues: { D2: 1, D4: 3, D6: 2, D8: 2, D12: 1, D20: 13 },
};
const slotLabels = [
  ["mainWeapon", "主武器"],
  ["offWeapon", "副武器"],
  ["shield", "盾牌（占副武器）"],
  ["head", "頭部"],
  ["body", "身體"],
  ["mount", "坐騎"],
];

function diceRoll(sides) {
  const bytes = new Uint32Array(1);
  crypto.getRandomValues(bytes);
  return (bytes[0] % sides) + 1;
}

function App() {
  const [configured, setConfigured] = useState(isConfigured);
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState(null);
  const [joining, setJoining] = useState(false);
  const [roomCodeInput, setRoomCodeInput] = useState("");
  const [displayNameInput, setDisplayNameInput] = useState("");
  const [authMode, setAuthMode] = useState("login");
  const [accountId, setAccountId] = useState("");
  const [nicknameInput, setNicknameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [room, setRoom] = useState(null);
  const [player, setPlayer] = useState(null);
  const [players, setPlayers] = useState([]);
  const [onlineIds, setOnlineIds] = useState([]);
  const [events, setEvents] = useState([]);
  const [catalog, setCatalog] = useState({ equipment: [], items: [], merchant_refresh: [] });
  const [mapPixels, setMapPixels] = useState(null);
  const [tileSize, setTileSize] = useState(11);
  const [tab, setTab] = useState("map");
  const [category, setCategory] = useState("全部");
  const [diceResult, setDiceResult] = useState(null);
  const [enemyDamage, setEnemyDamage] = useState(1);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const channelRef = useRef(null);
  const roomRef = useRef(null);
  const playerRef = useRef(null);
  const userRef = useRef(null);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}game-data.json`)
      .then((r) => r.json())
      .then(setCatalog)
      .catch(() => {});
    fetch(`${import.meta.env.BASE_URL}map-pixels.json`)
      .then((r) => r.json())
      .then(setMapPixels)
      .catch((e) => setError(e.message || "無法載入像素地圖。"));
  }, []);

  useEffect(() => {
    if (!configured) {
      setAuthReady(true);
      return;
    }
    let alive = true;
    (async () => {
      try {
        const { data, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        let current = data.session?.user ?? null;
        if (current?.is_anonymous) {
          await supabase.auth.signOut();
          current = null;
        }
        if (alive) {
          setUser(current);
          userRef.current = current;
          setAuthReady(true);
        }
      } catch (e) {
        if (alive) {
          setError(e.message || "無法讀取登入狀態。");
          setAuthReady(true);
        }
      }
    })();
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const next = session?.user?.is_anonymous ? null : (session?.user ?? null);
      setUser(next);
      userRef.current = next;
    });
    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, [configured]);

  const submitAuth = async () => {
    if (!supabase || authBusy) return;
    const id = accountId.trim().toLowerCase();
    const password = passwordInput;
    const nickname = nicknameInput.trim();
    if (!/^[a-z0-9_]{3,20}$/.test(id)) return setError("ID 請使用 3–20 個英文字母、數字或底線。");
    if (password.length < 8) return setError("密碼至少需要 8 個字元。");
    if (authMode === "register" && (!nickname || nickname.length > 24)) return setError("請輸入 1–24 個字元的暱稱。");
    setAuthBusy(true);
    setError("");
    setNotice("");
    // IANA 保留的 example.com 僅作為 Supabase Auth 的內部帳號識別，不用來收信。
    const email = `${id}@example.com`;
    try {
      if (authMode === "register") {
        const { data, error: registrationError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              player_id: id,
              nickname,
            },
          },
        });
        if (registrationError) {
          const message = (registrationError.message || "").toLowerCase();
          if (message.includes("already") || message.includes("registered") || message.includes("exists")) {
            throw new Error("這個玩家 ID 已經有人使用，請換一個 ID。");
          }
          throw registrationError;
        }
        if (!data.user || !data.session) {
          throw new Error("Supabase 仍要求電子郵件確認。請先到 Authentication → Sign In / Providers → Email，關閉「Confirm email」，再註冊。虛擬 Email 無法接收驗證信。");
        }
        setUser(data.user);
        userRef.current = data.user;
        setNotice("註冊成功，正在進入共同世界。");
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        setUser(data.user);
        userRef.current = data.user;
        setNotice("登入成功，正在進入共同世界。");
      }
    } catch (e) {
      setError(e.message || (authMode === "register" ? "註冊失敗。" : "登入失敗，請檢查 ID 與密碼。"));
    } finally {
      setAuthBusy(false);
    }
  };

  const refreshRoom = useCallback(async (roomId, selfPlayerId) => {
    if (!supabase || !roomId) return;
    const [roomRes, playerRes, eventRes] = await Promise.all([
      supabase.from("game_rooms").select("*").eq("id", roomId).single(),
      supabase.from("game_players").select("*").eq("room_id", roomId).order("created_at", { ascending: true }),
      supabase.from("game_events").select("*").eq("room_id", roomId).order("created_at", { ascending: false }).limit(24),
    ]);
    if (roomRes.error) throw roomRes.error;
    if (playerRes.error) throw playerRes.error;
    if (eventRes.error) throw eventRes.error;
    setRoom(roomRes.data);
    roomRef.current = roomRes.data;
    setPlayers(playerRes.data || []);
    const self = (playerRes.data || []).find((p) => p.id === selfPlayerId);
    if (self) {
      setPlayer(self);
      playerRef.current = self;
    }
    setEvents(eventRes.data || []);
  }, []);

  const startRealtime = useCallback(async (roomData, playerData, currentUser) => {
    if (channelRef.current) {
      await supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }
    const channel = supabase.channel(`khemet-room-${roomData.id}`, {
      config: { presence: { key: playerData.id } },
    });
    channel
      .on("postgres_changes", { event: "*", schema: "public", table: "game_players", filter: `room_id=eq.${roomData.id}` }, () => {
        refreshRoom(roomData.id, playerData.id).catch((e) => setError(e.message));
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "game_events", filter: `room_id=eq.${roomData.id}` }, () => {
        refreshRoom(roomData.id, playerData.id).catch((e) => setError(e.message));
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "game_rooms", filter: `id=eq.${roomData.id}` }, () => {
        refreshRoom(roomData.id, playerData.id).catch((e) => setError(e.message));
      })
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState();
        const ids = Object.values(state).flat().map((p) => p.player_id).filter(Boolean);
        setOnlineIds([...new Set(ids)]);
      })
      .on("presence", { event: "join" }, () => {
        const state = channel.presenceState();
        const ids = Object.values(state).flat().map((p) => p.player_id).filter(Boolean);
        setOnlineIds([...new Set(ids)]);
      })
      .on("presence", { event: "leave" }, () => {
        const state = channel.presenceState();
        const ids = Object.values(state).flat().map((p) => p.player_id).filter(Boolean);
        setOnlineIds([...new Set(ids)]);
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track({
            player_id: playerData.id,
            user_id: currentUser.id,
            display_name: playerData.display_name,
            joined_at: new Date().toISOString(),
          });
        }
      });
    channelRef.current = channel;
  }, [refreshRoom]);

  useEffect(() => () => {
    if (channelRef.current && supabase) supabase.removeChannel(channelRef.current);
  }, []);

  const addEvent = useCallback(async (message, eventType = "journal", payload = {}) => {
    const currentRoom = roomRef.current;
    const currentPlayer = playerRef.current;
    if (!currentRoom || !currentPlayer) return;
    const { error: eventError } = await supabase.from("game_events").insert({
      room_id: currentRoom.id,
      player_id: currentPlayer.id,
      event_type: eventType,
      message,
      payload,
    });
    if (eventError) setError(eventError.message);
  }, []);

  const enterWorld = async () => {
    if (!supabase || !user || roomRef.current) return;
    setBusy(true);
    setError("");
    try {
      let roomResult = await supabase.from("game_rooms").select("*").eq("code", "KMT-WORLD").maybeSingle();
      if (roomResult.error) throw roomResult.error;
      let roomData = roomResult.data;

      // Create the one permanent world only once. If two visitors arrive at
      // the same moment, the unique code makes the losing insert re-read it.
      if (!roomData) {
        const created = await supabase.from("game_rooms").insert({
          code: "KMT-WORLD",
          title: "凱麥特大陸共同世界",
          host_id: user.id,
          game_day: 1,
          time_of_day: "上午行動",
        }).select("*").single();
        if (created.error && created.error.code !== "23505") throw created.error;
        if (created.data) roomData = created.data;
        else {
          roomResult = await supabase.from("game_rooms").select("*").eq("code", "KMT-WORLD").single();
          if (roomResult.error) throw roomResult.error;
          roomData = roomResult.data;
        }
      }

      let playerResult = await supabase.from("game_players")
        .select("*")
        .eq("room_id", roomData.id)
        .eq("owner_id", user.id)
        .maybeSingle();
      if (playerResult.error) throw playerResult.error;
      let playerData = playerResult.data;
      if (!playerData) {
        const countResult = await supabase.from("game_players")
          .select("id", { count: "exact", head: true })
          .eq("room_id", roomData.id);
        if (countResult.error) throw countResult.error;
        const index = countResult.count || 0;
        const displayName = user.user_metadata?.nickname || user.user_metadata?.player_id || `旅人-${user.id.slice(0, 5).toUpperCase()}`;
        const createdPlayer = await supabase.from("game_players").insert({
          room_id: roomData.id,
          owner_id: user.id,
          display_name: displayName,
          role: "player",
          character: { ...FRESH_CHARACTER, characterName: displayName },
          map_col: (index % 43) + 1,
          map_row: (Math.floor(index / 43) % 87) + 1,
        }).select("*").single();
        if (createdPlayer.error && createdPlayer.error.code !== "23505") throw createdPlayer.error;
        if (createdPlayer.data) {
          playerData = createdPlayer.data;
          await addInitialEvent(`${displayName} 進入了凱麥特大陸共同世界。`, roomData, playerData);
        } else {
          playerResult = await supabase.from("game_players")
            .select("*").eq("room_id", roomData.id).eq("owner_id", user.id).single();
          if (playerResult.error) throw playerResult.error;
          playerData = playerResult.data;
        }
      }

      setRoom(roomData);
      roomRef.current = roomData;
      setPlayer(playerData);
      playerRef.current = playerData;
      setTab("map");
      await refreshRoom(roomData.id, playerData.id);
      await startRealtime(roomData, playerData, user);
      setNotice("已連線至凱麥特大陸共同世界。");
    } catch (e) {
      setError(e.message || "連線共同世界失敗。");
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (!authReady || !user || roomRef.current) return;
    let active = true;
    enterWorld().catch((e) => { if (active) setError(e.message || "連線共同世界失敗。"); });
    return () => { active = false; };
  }, [authReady, user]);

  async function addInitialEvent(message, roomData, playerData) {
    await supabase.from("game_events").insert({
      room_id: roomData.id,
      player_id: playerData.id,
      event_type: "join",
      message,
      payload: {},
    });
  }

  const saveCharacter = async (nextCharacter, updateFields = {}) => {
    if (!player || !user) return;
    const next = { ...player, ...updateFields, character: nextCharacter };
    setPlayer(next);
    playerRef.current = next;
    const { error: saveError } = await supabase.from("game_players")
      .update({ character: nextCharacter, ...updateFields })
      .eq("id", player.id)
      .eq("owner_id", user.id);
    if (saveError) setError(saveError.message);
  };

  const changeCharacterField = (field, value, numeric = false) => {
    const next = { ...(player?.character || FRESH_CHARACTER), [field]: numeric ? Number(value) : value };
    setPlayer((old) => old ? { ...old, character: next } : old);
    playerRef.current = player ? { ...player, character: next } : null;
    return next;
  };

  const saveField = async (field, value, numeric = false) => {
    const next = changeCharacterField(field, value, numeric);
    await saveCharacter(next);
  };

  const moveTo = async (event) => {
    if (!player) return;
    const cell = event.target.closest("[data-map-cell]");
    if (!cell) return;
    const col = Number(cell.dataset.col);
    const row = Number(cell.dataset.row);
    if (!Number.isInteger(col) || !Number.isInteger(row)) return;
    const { error: moveError } = await supabase.from("game_players")
      .update({ map_col: col, map_row: row })
      .eq("id", player.id)
      .eq("owner_id", user.id);
    if (moveError) return setError(moveError.message);
    await addEvent(`${player.display_name} 移動至地圖座標 ${col}・${row}。`, "move", { col, row });
    setPlayer((old) => old ? { ...old, map_col: col, map_row: row } : old);
  };

  const rollDie = async (sides) => {
    const value = diceRoll(sides);
    setDiceResult({ sides, value });
    await addEvent(`${player.display_name} 擲出 D${sides}：${value}。`, "dice", { sides, value });
  };

  const buyItem = async (item) => {
    const c = player?.character || FRESH_CHARACTER;
    if ((c.silver || 0) < Number(item.price || 0)) return setError("銀幣不足。");
    if ((c.inventory || []).length >= 10) return setError("背包已滿（原角色卡只有 10 格）。");
    const next = { ...c, silver: Number(c.silver || 0) - Number(item.price || 0), inventory: [...(c.inventory || []), { code: item.code, name: item.name, category: item.category, value: item.value }] };
    await saveCharacter(next);
    await addEvent(`${player.display_name} 購買了${item.name}，花費 ${item.price} 銀幣。`, "purchase", { item: item.name, price: item.price });
    setNotice(`已購買：${item.name}`);
  };

  const changeHP = async (delta) => {
    const c = player?.character || FRESH_CHARACTER;
    const nextHP = Math.max(0, Math.min(Number(c.hpMax || 2), Number(c.currentHP || 0) + delta));
    const next = { ...c, currentHP: nextHP };
    await saveCharacter(next);
    await addEvent(`${player.display_name} 的生命值變更為 ${nextHP}/${c.hpMax || 2}。`, "health", { currentHP: nextHP });
  };

  const equipItem = async (index) => {
    const c = player?.character || FRESH_CHARACTER;
    const item = c.inventory?.[index];
    if (!item) return;
    const categoryName = item.category || "";
    let slot = "offWeapon";
    if (categoryName === "頭盔") slot = "head";
    else if (categoryName === "鎧甲") slot = "body";
    else if (categoryName === "盾牌") slot = "shield";
    else if (categoryName === "坐騎") slot = "mount";
    else if (categoryName === "近戰武器" || categoryName === "遠程武器") slot = c.equipment?.mainWeapon ? "offWeapon" : "mainWeapon";
    const nextEquipment = { ...(c.equipment || {}), [slot]: item.name };
    const nextInventory = c.inventory.filter((_, i) => i !== index);
    await saveCharacter({ ...c, equipment: nextEquipment, inventory: nextInventory });
    await addEvent(`${player.display_name} 裝備了${item.name}。`, "equipment", { item: item.name, slot });
  };

  const advanceAction = async () => {
    if (!room || !player) return;
    const idx = PERIODS.indexOf(room.time_of_day);
    const nextTime = idx < 0 || idx === PERIODS.length - 1 ? PERIODS[0] : PERIODS[idx + 1];
    const nextDay = idx < 0 || idx === PERIODS.length - 1 ? room.game_day + 1 : room.game_day;
    const { error: updateError } = await supabase.from("game_rooms")
      .update({ time_of_day: nextTime, game_day: nextDay })
      .eq("id", room.id);
    if (updateError) return setError(updateError.message);
    await addEvent(`${player.display_name} 推進共同世界時間：第 ${nextDay} 日／${nextTime}。`, "time", { gameDay: nextDay, timeOfDay: nextTime });
    setRoom((old) => old ? { ...old, time_of_day: nextTime, game_day: nextDay } : old);
  };

  const rest = async () => {
    await addEvent(`${player.display_name} 選擇休息。`, "rest");
    setNotice("已記錄休息行動。");
  };

  const attack = async () => {
    const c = player?.character || FRESH_CHARACTER;
    const base = Number(c.strength || 1) + Number(c.strengthBonus || 0);
    await addEvent(`${player.display_name} 發動攻擊。請依武器數值及攻擊次數計算：（武器數值 + 力量鑑定加成 ${c.strengthBonus || 0}）× 攻擊次數。`, "combat", { strengthBonus: c.strengthBonus || 0, strength: base });
    setNotice("攻擊行動已記錄，請依原始規則結算武器數值與攻擊次數。");
  };

  const initiative = async () => {
    const c = player?.character || FRESH_CHARACTER;
    const d20 = diceRoll(20);
    const total = d20 + Number(c.dexterityBonus || 0);
    setDiceResult({ sides: 20, value: d20, note: `先攻 ${d20} + 敏捷鑑定 ${c.dexterityBonus || 0} = ${total}` });
    await addEvent(`${player.display_name} 進行敏捷先攻鑑定：D20 ${d20} + 敏捷鑑定加成 ${c.dexterityBonus || 0} = ${total}。`, "initiative", { roll: d20, bonus: c.dexterityBonus || 0, total });
  };

  const applyDamage = async () => {
    await addEvent(`${player.display_name} 記錄造成 ${enemyDamage} 點傷害。`, "combat", { damage: Number(enemyDamage) });
    setNotice(`已記錄 ${enemyDamage} 點傷害。`);
  };

  const copyInvite = async () => {
    const url = `${window.location.origin}${window.location.pathname}`;
    try {
      await navigator.clipboard.writeText(url);
      setNotice("共同世界網址已複製，分享網址即可進入同一個世界。");
    } catch {
      setNotice(`共同世界網址：${url}`);
    }
  };
  const c = player?.character || FRESH_CHARACTER;
  const allItems = useMemo(() => [...(catalog.equipment || []), ...(catalog.items || [])], [catalog]);
  const categories = useMemo(() => ["全部", ...new Set(allItems.map((i) => i.category).filter(Boolean))], [allItems]);
  const shopList = category === "全部" ? allItems : allItems.filter((item) => item.category === category);

  if (!authReady) return <div className="boot"><div className="brand-symbol">𓂀</div><p>正在開啟凱麥特大陸……</p></div>;

  if (!room || !player) {
    return (
      <main className="entry">
        <div className="entry-orbit"><span>𓂀</span></div>
        <p className="eyebrow">THE LANDS OF KHEMET · ONLINE ROLEPLAY</p>
        <h1>凱麥特大陸</h1>
        <p className="entry-lead">穿越尼羅河與沙海，在共同書寫的古老世界中展開冒險。</p>
        {!configured ? (
          <section className="entry-card setup-card">
            <h2>尚未連接雲端資料庫</h2>
            <p>這份 Git 專案已包含多人遊戲介面與 Supabase 後端結構。先依 README 建立 Supabase 專案、執行 <code>supabase/schema.sql</code>，再設定兩個 Vite 環境變數，即可開啟房間、同步角色、地圖及冒險紀錄。</p>
            <div className="setup-code">VITE_SUPABASE_URL<br />VITE_SUPABASE_ANON_KEY</div>
            <a href="https://supabase.com/dashboard" target="_blank" rel="noreferrer">開啟 Supabase Dashboard ↗</a>
          </section>
        ) : !user ? (
          <section className="entry-card auth-card">
            <h2>{authMode === "register" ? "建立旅人帳號" : "登入凱麥特大陸"}</h2>
            <p>{authMode === "register" ? "註冊後即可保存角色、位置與冒險紀錄，換裝置也能繼續遊玩。" : "使用註冊時設定的 ID 與密碼登入，回到你的共同世界角色。"}</p>
            <label>玩家 ID<input value={accountId} onChange={(e) => setAccountId(e.target.value)} placeholder="例如：khemet_player" autoComplete="username" maxLength={20} /></label>
            {authMode === "register" && <label>遊戲暱稱<input value={nicknameInput} onChange={(e) => setNicknameInput(e.target.value)} placeholder="其他旅人看到的名稱" maxLength={24} autoComplete="nickname" /></label>}
            <label>密碼<input type="password" value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} placeholder="至少 8 個字元" autoComplete={authMode === "register" ? "new-password" : "current-password"} onKeyDown={(e) => { if (e.key === "Enter") submitAuth(); }} /></label>
            <p className="entry-foot">ID：3–20 個英文字母、數字或底線；暱稱：最多 24 個字。</p>
            {error && <p className="error-msg">{error}</p>}
            <div className="entry-actions">
              <button className="btn primary" disabled={authBusy} onClick={submitAuth}>{authBusy ? "處理中…" : authMode === "register" ? "註冊並進入" : "登入並進入"}</button>
              <button className="btn outline" disabled={authBusy} onClick={() => { setAuthMode(authMode === "register" ? "login" : "register"); setError(""); }}>{authMode === "register" ? "已有帳號？登入" : "建立新帳號"}</button>
            </div>
            <p className="entry-foot">帳號資料與角色進度儲存在雲端，不使用瀏覽器本機儲存。玩家 ID 不使用真實 Email；請自行保管密碼，無法透過 Email 找回。</p>
          </section>
        ) : (
          <section className="entry-card">
            <h2>正在連線共同世界</h2>
            <p>已登入，正在載入你的角色與共同世界資料……</p>
            {error ? <p className="error-msg">{error}</p> : <p className="entry-foot">正在同步旅人資料。</p>}
            <button className="btn outline" disabled={busy} onClick={() => window.location.reload()}>重新連線</button>
          </section>
        )}
        {configured && error && <div className="toast error">{error}</div>}
      </main>
    );
  }

  const myCharacterName = c.characterName || player.display_name;
  const onlineCount = onlineIds.length || 1;

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-symbol">𓂀</div>
          <div><span>THE LANDS OF</span><strong>凱麥特大陸</strong></div>
        </div>
        <div className="top-actions">
          <span className="online-label"><i /> {onlineCount} 人在線</span>
          <span className="room-code">單一共同世界伺服器</span>
          <button className="btn outline small" onClick={copyInvite}>分享世界網址</button>
        </div>
      </header>

      <section className="page-heading">
        <div><p className="eyebrow">THE RIVER KINGDOMS · CAMPAIGN 01</p><h1>尼羅河以東，沙海以南</h1><p>一張地圖、數位旅人，以及尚未被寫下的傳說。</p></div>
        <div className="session-stamp"><span>紀元</span><strong>第 {room.game_day} 日</strong><span>{room.time_of_day}</span></div>
      </section>

      <nav className="tabs">
        {[["map", "世界地圖"], ["character", "角色卡"], ["market", "市集與裝備"], ["combat", "戰鬥紀錄"]].map(([id, label]) => (
          <button key={id} className={tab === id ? "tab active" : "tab"} onClick={() => setTab(id)}>{label}</button>
        ))}
      </nav>

      <div className="workspace">
        <section className="main-column">
          {tab === "map" && (
            <>
              <section className="panel map-panel">
                <div className="panel-head"><div><span className="section-index">01 / ATLAS</span><h2>凱麥特世界地圖</h2></div><span className="badge">43 × 87 像素方塊</span></div>
                <div className="map-controls">
                  <span>地圖由原始 Excel 色彩矩陣即時生成</span>
                  <div className="map-zoom">
                    <button className="btn small outline" disabled={tileSize <= 7} onClick={() => setTileSize((size) => Math.max(7, size - 2))}>−</button>
                    <span>{tileSize}px</span>
                    <button className="btn small outline" disabled={tileSize >= 19} onClick={() => setTileSize((size) => Math.min(19, size + 2))}>＋</button>
                  </div>
                </div>
                <div className="map-wrap">
                  {mapPixels?.grid?.length ? (
                    <div className="pixel-map" onClick={moveTo} style={{ gridTemplateColumns: `repeat(${mapPixels.width}, ${tileSize}px)` }}>
                      {mapPixels.grid.map((line, row) => Array.from(line).map((symbol, col) => (
                        <button
                          key={`${row}-${col}`}
                          type="button"
                          className="map-tile"
                          data-map-cell="true"
                          data-col={col + 1}
                          data-row={row + 1}
                          style={{ width: tileSize, height: tileSize, backgroundColor: mapPixels.palette[symbol] || "#dfd1ae" }}
                          title={`座標 ${col + 1}・${row + 1}`}
                          aria-label={`移動至第 ${col + 1} 欄、第 ${row + 1} 列`}
                        />
                      )))}
                      {players.map((p) => (
                        <div key={p.id} className={`map-marker ${p.id === player.id ? "self" : ""}`} style={{ left: `${((p.map_col - 0.5) / mapPixels.width) * 100}%`, top: `${((p.map_row - 0.5) / mapPixels.height) * 100}%` }} title={`${p.display_name}（${p.map_col}, ${p.map_row}）`}>
                          <span>{p.display_name.slice(0, 1)}</span>
                        </div>
                      ))}
                    </div>
                  ) : <div className="map-loading">正在載入大陸像素地圖…</div>}
                </div>
                <div className="map-help">點擊像素格移動 · 目前座標 {player.map_col}・{player.map_row}</div>
                <div className="map-legend"><span><i className="water" />海域</span><span><i className="green" />草原／綠地</span><span><i className="sand" />沙地</span><span><i className="mountain" />山地／岩區</span></div>
              </section>
              <section className="panel action-panel">
                <div className="panel-head"><div><span className="section-index">02 / DAILY ACTION</span><h2>每日行動</h2></div><span className="subtle">第 {room.game_day} 日 · {room.time_of_day}</span></div>
                <div className="action-track">
                  {PERIODS.map((period, i) => <div key={period} className={`action-pill ${room.time_of_day === period ? "current" : ""}`}><span>{["☼", "◒", "☾", "✦"][i]}</span><b>{period}</b></div>)}
                </div>
                <div className="action-row">
                  <button className="btn outline" onClick={rest}>記錄休息</button>
                  <button className="btn primary" onClick={advanceAction}>推進共同世界時段</button>
                </div>
                <p className="rule-note">原表規則列有上午、下午、夜晚、大行動及休息；商人刷新數量已保留在市集資料中。</p>
              </section>
            </>
          )}

          {tab === "character" && (
            <section className="panel">
              <div className="panel-head"><div><span className="section-index">03 / CHARACTER SHEET</span><h2>角色檔案</h2></div><span className="badge">Lv. {c.level || 1}</span></div>
              <div className="character-top">
                <div className="character-emblem">𓃭</div>
                <div className="character-title"><label>角色名稱</label><input defaultValue={myCharacterName} key={`${player.id}-charname-${myCharacterName}`} onBlur={(e) => saveField("characterName", e.target.value)} /></div>
                <div className="character-title"><label>玩家名稱</label><input defaultValue={player.display_name} key={`${player.id}-playername-${player.display_name}`} onBlur={async (e) => {
                  const name = e.target.value.trim();
                  if (name && name !== player.display_name) {
                    const { error: e1 } = await supabase.from("game_players").update({ display_name: name }).eq("id", player.id).eq("owner_id", user.id);
                    if (e1) setError(e1.message); else setPlayer((p) => ({ ...p, display_name: name }));
                  }
                }} /></div>
              </div>
              <div className="field-grid four">
                {[["gender","性別"],["age","年齡"],["race","種族"],["culture","文化"]].map(([field,label]) => <label className="field" key={field}>{label}<input defaultValue={c[field] || ""} key={`${player.id}-${field}-${c[field] || ""}`} onBlur={(e) => saveField(field, e.target.value)} /></label>)}
              </div>
              <div className="hp-card">
                <div><span>生命值</span><strong>{c.currentHP ?? c.hpMax ?? 2} / {c.hpMax ?? 2}</strong></div>
                <div className="hp-track"><i style={{ width: `${Math.max(0, Math.min(100, ((c.currentHP ?? 0) / (c.hpMax || 2)) * 100))}%` }} /></div>
                <div className="hp-controls"><button className="btn small outline" onClick={() => changeHP(-1)}>− 1</button><button className="btn small outline" onClick={() => changeHP(1)}>＋ 1</button></div>
              </div>
              <div className="field-grid four">
                {[["level","等級"],["experience","累積經驗"],["remainingPoints","剩餘數值點"],["defense","防禦"],["actionRestore","消耗行動恢復"],["bigActionMove","大行動移動格"]].map(([field,label]) => <label className="field" key={field}>{label}<input type="number" min="0" defaultValue={c[field] ?? 0} key={`${player.id}-${field}-${c[field] ?? 0}`} onBlur={(e) => saveField(field, e.target.value, true)} /></label>)}
              </div>
              <div className="stats-grid">
                {[["strength","力量","strengthBonus","力量鑑定加成"],["dexterity","敏捷","dexterityBonus","敏捷鑑定加成"],["intelligence","智力","intelligenceBonus","智力鑑定加成"],["charisma","魅力","charismaBonus","魅力鑑定加成"]].map(([field,label,bonus,bonusLabel]) => <div className="stat-card" key={field}><strong>{label}</strong><label>{label}<input type="number" defaultValue={c[field] ?? 1} key={`${player.id}-${field}-${c[field] ?? 1}`} onBlur={(e) => saveField(field, e.target.value, true)} /></label><label>{bonusLabel}<input type="number" defaultValue={c[bonus] ?? 0} key={`${player.id}-${bonus}-${c[bonus] ?? 0}`} onBlur={(e) => saveField(bonus, e.target.value, true)} /></label></div>)}
              </div>
              <div className="inventory-section">
                <div className="section-subhead"><strong>裝備欄</strong><span>依原角色卡欄位</span></div>
                <div className="equipment-grid">{slotLabels.map(([slot,label]) => <label className="field" key={slot}>{label}<input defaultValue={c.equipment?.[slot] || ""} key={`${player.id}-${slot}-${c.equipment?.[slot] || ""}`} onBlur={(e) => saveCharacter({ ...(player.character || FRESH_CHARACTER), equipment: { ...(player.character?.equipment || {}), [slot]: e.target.value } })} /></label>)}</div>
              </div>
              <div className="inventory-section">
                <div className="section-subhead"><strong>背包（10 格）</strong><span>{(c.inventory || []).length}/10</span></div>
                <div className="inventory-list">
                  {(c.inventory || []).length ? c.inventory.map((item, index) => <div className="inventory-item" key={`${item.code}-${index}`}><div><strong>{item.name || item}</strong><span>{item.code || ""} {item.category || ""}</span></div><button className="btn small outline" onClick={() => equipItem(index)}>裝備</button></div>) : <p className="empty">背包目前是空的。</p>}
                </div>
              </div>
              <div className="field-grid two">
                <label className="field">與 NPC 關係<textarea defaultValue={c.npcRelations || ""} onBlur={(e) => saveField("npcRelations", e.target.value)} /></label>
                <label className="field">隨行 NPC<textarea defaultValue={c.companionNpcs || ""} onBlur={(e) => saveField("companionNpcs", e.target.value)} /></label>
              </div>
              <div className="wallet-row"><span>銀幣</span><strong>◈ {c.silver || 0}</strong><label>調整銀幣<input type="number" min="0" defaultValue={c.silver || 0} key={`${player.id}-silver-${c.silver || 0}`} onBlur={(e) => saveField("silver", e.target.value, true)} /></label></div>
            </section>
          )}

          {tab === "market" && (
            <section className="panel">
              <div className="panel-head"><div><span className="section-index">04 / BAZAAR</span><h2>市集與裝備</h2></div><strong className="gold">◈ {c.silver || 0}</strong></div>
              <div className="category-list">{categories.map((cat) => <button key={cat} className={category === cat ? "category active" : "category"} onClick={() => setCategory(cat)}>{cat}</button>)}</div>
              <div className="shop-list">
                {shopList.map((item, i) => <div className="shop-item" key={`${item.code}-${item.name}-${i}`}><div><strong>{item.name}</strong><span>{item.code ? `(${item.code}) · ` : ""}{item.category}{item.value !== null && item.value !== undefined ? ` · 數值 ${item.value}` : ""}</span></div><b>{item.price} ◈</b><button className="btn small outline" onClick={() => buyItem(item)}>購買</button></div>)}
              </div>
              <div className="refresh-table"><strong>商人刷新數量（原表）</strong><div>{(catalog.merchant_refresh || []).map((m) => <span key={m.merchant}>{m.merchant}：{m.refresh}</span>)}</div></div>
              <p className="rule-note">商店物品與價格取自你提供的「遊戲表」工作表。購買後會更新角色銀幣與背包並留下冒險紀錄。</p>
            </section>
          )}

          {tab === "combat" && (
            <section className="panel">
              <div className="panel-head"><div><span className="section-index">05 / ENCOUNTER</span><h2>戰鬥紀錄</h2></div><span className="badge warning">依原表流程</span></div>
              <div className="combat-rules">
                {(catalog.combat_rules || []).map((rule, index) => <div className="combat-rule" key={rule}><span>0{index + 1}</span><p>{rule}</p></div>)}
              </div>
              <div className="combat-actions">
                <button className="btn primary" onClick={initiative}>敏捷鑑定／擲先攻 D20</button>
                <button className="btn outline" onClick={attack}>記錄攻擊行動</button>
              </div>
              <div className="damage-tool"><label>記錄造成的傷害<input type="number" min="0" value={enemyDamage} onChange={(e) => setEnemyDamage(Math.max(0, Number(e.target.value)))} /></label><button className="btn outline" onClick={applyDamage}>寫入戰鬥紀錄</button></div>
              {diceResult && <div className="roll-result"><span>最近一次 D{diceResult.sides}</span><strong>{diceResult.value}</strong><small>{diceResult.note || ""}</small></div>}
              <p className="rule-note">注意：原表未完整定義不同武器「數值」字串（例如 2×6）的拆解方式，因此此版本保留原值並讓主持人依原規則結算，不擅自改寫武器算法。</p>
            </section>
          )}
        </section>

        <aside className="side-column">
          <section className="panel">
            <div className="panel-head"><div><span className="section-index">PARTY / 01</span><h2>同行旅人</h2></div><span className="badge success">{onlineCount} 在線</span></div>
            <div className="party-list">{players.map((p, i) => {
              const character = p.character || {};
              const online = onlineIds.includes(p.id);
              return <div className="party-row" key={p.id}><div className={`party-avatar avatar-${i % 5}`}>{(character.characterName || p.display_name).slice(0,1)}</div><div className="party-meta"><strong>{p.display_name}</strong><span>{character.characterName || "尚未命名角色"} · Lv.{character.level || 1}</span><div className="mini-hp"><i style={{ width: `${Math.max(0,Math.min(100,((character.currentHP ?? character.hpMax ?? 2)/(character.hpMax || 2))*100))}%` }} /></div></div><span className={online ? "status online" : "status offline"}>{online ? "在線" : "離線"}</span></div>;
            })}</div>
            <button className="btn outline full" onClick={copyInvite}>＋ 分享共同世界網址</button>
          </section>

          <section className="panel">
            <div className="panel-head"><div><span className="section-index">JOURNAL / 02</span><h2>冒險紀錄</h2></div><span className="subtle">即時同步</span></div>
            <div className="event-list">
              {events.length ? events.map((event, i) => <div className="event-row" key={event.id}><span>{String(events.length - i).padStart(2,"0")}</span><p>{event.message}</p></div>) : <p className="empty">尚無冒險紀錄。</p>}
            </div>
          </section>

          <section className="panel dice-panel">
            <div className="panel-head"><div><span className="section-index">DICE / 03</span><h2>擲骰工具</h2></div><span className="subtle">D2–D20</span></div>
            <div className="dice-grid">{DICE.map((sides) => <button className="die" key={sides} onClick={() => rollDie(sides)}>D{sides}</button>)}</div>
            {diceResult && <div className="roll-result compact"><span>最近一次 D{diceResult.sides}</span><strong>{diceResult.value}</strong><small>{diceResult.note || ""}</small></div>}
          </section>
        </aside>
      </div>

      {(notice || error) && <div className={`toast ${error ? "error" : ""}`} role="status"><span>{error || notice}</span><button onClick={() => { setNotice(""); setError(""); }}>×</button></div>}
      <footer className="footer"><span>凱麥特大陸 · 單一共同世界伺服器</span><span>GITHUB PAGES · SUPABASE CLOUD DATA</span></footer>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
