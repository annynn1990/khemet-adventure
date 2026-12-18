import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { api, isConfigured } from "./api.js";
import "./style.css";


const PIXEL_ART = {"human":["..ssss..",".sSSSSs.","..sFFs..","..sFFs..",".BBBBBB.","..BWWB..","..B..B.."],"forest":["...gg...","..gGGg..",".gGGGGg.","..gFFg..","..gFFg..",".GGGGGG.","..G..G.."],"orc":["..oooo..",".oOOOOo.","..oFFo..","..oFFo..",".GGGGGG.","..GWWG..","..G..G.."],"helmet":["..MMMM..",".MSSSSM.","MSSSSSSM","MSSSSSSM","..M..M..","..M..M.."],"sword":["....M...","...MS...","..MS....",".MS.....","MS......","SS......",".S......","........"],"shield":["..MMMM..",".MSSSSM.","MSSSSSSM","MSSSSSSM",".MSSSSM.","..MMMM..","...MM..."],"armor":[".MMMMMM.",".MSSSSM.",".MSSSSM.","..MSSM..","..MSSM..",".M....M.","MM....MM"],"bow":["M.......",".M......","..M.....","...M....","....M...",".....M..","......M.",".......M"],"potion":["...MM...","...MM...","..MSSM..",".MSSSSM.",".MSSSSM.",".MSSSSM.","..MMMM.."],"food":["..MMMM..",".MSSSSM.","MSSSSSSM","MSSSSSSM",".MSSSSM.","..MMMM.."],"herb":["...G....","..GGG...","...G.G..","..GGG...","...G....","...G....","..BBB..."],"bag":[".MMMMMM.",".MSSSSM.",".MSSSSM.",".MSSSSM.",".MMMMMM.","..M..M.."],"coin":["..YYYY..",".YyyyyY.","YyyyyyyY","YyyyyyyY",".YyyyyY.","..YYYY.."],"scroll":[".MMMMMM.","MSSSSSSM","MSSSSSSM","MSSSSSSM","MMMMMMMM","..M..M.."],"book":["MMMMMMMM","MSSMSSSM","MSSMSSSM","MSSMSSSM","MSSMSSSM","MMMMMMMM"]};
const PIXEL_COLORS = {"s":"#392b20","S":"#e5bd83","F":"#30251e","B":"#5a86a1","W":"#f6e7bf","g":"#527448","G":"#86a45d","o":"#5a6d42","O":"#a2b27b","M":"#8d6637","y":"#d9ad48","Y":"#f1cf70"};
const PIXEL_LIGHT={s:"1",S:"2",F:"3",B:"4",W:"5",g:"6",G:"7",o:"8",O:"9",M:"0",y:"a",Y:"b"};
const PIXEL_SHADE={s:"c",S:"d",F:"e",B:"f",W:"5",g:"h",G:"i",o:"j",O:"k",M:"l",y:"m",Y:"n"};
const PIXEL_COLORS={s:"#75482f",S:"#e7bc8c",F:"#28212a",B:"#385f7b",W:"#f1e5c9",g:"#23482e",G:"#527d43",o:"#58663b",O:"#afc37c",M:"#766d5c",y:"#88642f",Y:"#e3bd66","1":"#c18a5c","2":"#fff0d2","3":"#51404b","4":"#7ca6bd","5":"#fff9ea","6":"#416e3a","7":"#8faf59","8":"#71834c","9":"#d4e29e","0":"#aba18c",a:"#b38a48",b:"#fff0ae",c:"#4a3022",d:"#bd8b61",e:"#17131b",f:"#203e56",h:"#163923",i:"#355d32",j:"#39482b",k:"#81985a",l:"#554c41",m:"#5d4422",n:"#a48039"};
function PixelArt({kind="coin",label=""}){
 const source=PIXEL_ART[kind]||PIXEL_ART.coin;
 const pattern=source.flatMap(line=>{
  const hi=[...line].flatMap(cell=>cell==="."?[".","."]:[PIXEL_LIGHT[cell]||cell,cell]);
  const lo=[...line].flatMap(cell=>cell==="."?[".","."]:[cell,PIXEL_SHADE[cell]||cell]);
  return [hi.join(""),lo.join("")];
 });
 return <span className="pixel-art" role="img" aria-label={label||kind} style={{"--pixel-cols":16}}>
  {pattern.flatMap((line,row)=>[...line].map((cell,col)=>cell==="."?null:<i key={row+"-"+col} style={{gridColumn:col+1,gridRow:row+1,background:PIXEL_COLORS[cell]||"#b08a4a"}}/>))}
 </span>;
}
PIXEL_ART.map=PIXEL_ART.book; PIXEL_ART.battle=PIXEL_ART.sword; PIXEL_ART.party=PIXEL_ART.human;
PIXEL_ART.journal=PIXEL_ART.scroll; PIXEL_ART.dice=PIXEL_ART.shield; PIXEL_ART.market=PIXEL_ART.coin;
PIXEL_ART.town=PIXEL_ART.bag; PIXEL_ART.capital=PIXEL_ART.shield; PIXEL_ART.holyCity=PIXEL_ART.scroll; PIXEL_ART.ship=PIXEL_ART.bow;

const RACE_PIXEL={人類:"human",森人:"forest",奧克:"orc"};
const GEAR_PIXEL={mainWeapon:"sword",offWeapon:"sword",shield:"shield",head:"helmet",body:"armor",mount:"human"};
function itemPixel(category){const t=String(category||"");if(/頭盔/.test(t))return "helmet";if(/鎧甲|護甲/.test(t))return "armor";if(/盾/.test(t))return "shield";if(/近戰/.test(t))return "sword";if(/遠程|弓/.test(t))return "bow";if(/藥水|藥劑/.test(t))return "potion";if(/食物/.test(t))return "food";if(/材料|植物/.test(t))return "herb";if(/背包|袋/.test(t))return "bag";if(/書|文書/.test(t))return "book";if(/卷軸/.test(t))return "scroll";return "coin";}

const DICE = [2, 4, 6, 8, 12, 20];
const PERIODS = ["上午行動", "下午行動", "夜晚行動"];
function getTaipeiClock(){
 const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Taipei",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).formatToParts(new Date()).reduce((out,part)=>({...out,[part.type]:part.value}),{});
 const hour=Number(parts.hour);
 return {date:`${parts.year}-${parts.month}-${parts.day}`,hour,minute:Number(parts.minute),second:Number(parts.second),period:hour>=6&&hour<12?"上午行動":hour>=12&&hour<18?"下午行動":"夜晚行動"};
}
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
  inventoryCapacity: 16,
  silver: 0,
  npcRelations: "",
  companionNpcs: "",
  diceSheetValues: { D2: 1, D4: 3, D6: 2, D8: 2, D12: 1, D20: 13 },
};

const RACE_OPTIONS = [
  { value: "人類", symbol: "♙", epithet: "城邦的行旅者", description: "能在不同城邦、文化與生活方式之間找到自己的道路。", attributes: { strength: 2, dexterity: 2, intelligence: 3, charisma: 2 } },
  { value: "森人", symbol: "❧", epithet: "林野的守望者", description: "與森林、草木及荒野聚落有深厚連結。", attributes: { strength: 1, dexterity: 3, intelligence: 2, charisma: 3 } },
  { value: "奧克", symbol: "⚔", epithet: "堅毅的戰士", description: "以堅韌、勇氣與適應嚴酷環境的能力聞名。", attributes: { strength: 5, dexterity: 2, intelligence: 1, charisma: 1 } }
];
function getInventoryCapacity(character) {
  const capacity = Number(character?.inventoryCapacity);
  return Number.isInteger(capacity) && capacity >= 16 ? capacity : 16;
}
function applyCharacterDefaults(character) {
  if (!character || typeof character !== "object") return character;
  const next = { ...character };
  let changed = false;
  const race = RACE_OPTIONS.find((option) => option.value === character.race);
  if (race && Number(character.raceAttributesVersion || 0) < 2) {
    Object.assign(next, race.attributes, { raceAttributesVersion: 2 });
    changed = true;
  }
  if (!Number.isInteger(Number(character.inventoryCapacity)) || Number(character.inventoryCapacity) < 16) {
    next.inventoryCapacity = 16;
    changed = true;
  }
  return changed ? next : character;
}
function isBagExpansionItem(item) {
  const effectType = item?.effect?.type || item?.effect_type || "";
  return effectType === "expand_inventory" || String(item?.category || "").includes("背包擴充");
}
const ATTRIBUTE_CARDS = [
  ["strength", "力量", "strengthBonus", "⚒"],
  ["dexterity", "敏捷", "dexterityBonus", "➶"],
  ["intelligence", "智識", "intelligenceBonus", "✧"],
  ["charisma", "魅力", "charismaBonus", "❖"]
];
const GEAR_ICONS = GEAR_PIXEL;


const MAP_TERRAIN_BY_CODE = {
  ".": { id: "polar", label: "極地" },
  "0": { id: "grassland", label: "草原" },
  "1": { id: "sea", label: "海域／大綠海" },
  "2": { id: "woodland", label: "林地" },
  "3": { id: "woodland", label: "林地" },
  "4": { id: "river", label: "河川／水道" },
  "5": { id: "mountain", label: "山地" },
  "6": { id: "grassland", label: "草原" },
  "7": { id: "grassland", label: "草原" },
  "8": { id: "polar", label: "極地" },
  "9": { id: "grassland", label: "草原" },
  "A": { id: "mountain", label: "山地" },
  "B": { id: "grassland", label: "草原" },
  "C": { id: "settlement", label: "聚落／特殊地點" },
  "D": { id: "desert", label: "沙漠" },
  "E": { id: "special", label: "特殊標記／邊界" }
};
const MAP_TERRAIN_FALLBACK = { id: "unknown", label: "未分類地塊" };
const MAP_VIEW_CELLS = 17;
const MAP_TILE_SIZE = 28;
const MAP_CAMERA_STEP = 3
const PIXEL_SPRITES = {
  tree: ["..GGG..",".GGGGG.","GGGGGGG","GGGGGGG",".GGGGG.","..TT...","..TT..."],
  mountain: ["...SS..","..SSSS.",".SSWSS.","SSWWSSS","SSSSSSS",".RRRRR.","..RRR.."],
  house: ["...RR..","..RRRR.",".RRRRRR","WWWWWWW","WWYWWWW","WWYWWWW","WWWWWWW"],
  boat: ["...BB..","..BBBB.",".BBBBBB","..BBBB.",".WWWWWW","..WWWW.","...WW.."]
};
const PIXEL_SPRITE_COLORS = {
  tree: { G:"#1e5127", T:"#79512f" },
  mountain: { S:"#666b69", W:"#e5e8df", R:"#454a4b" },
  house: { R:"#8c492d", W:"#e3c98d", Y:"#6c4829" },
  boat: { B:"#8a552d", W:"#f0e7cd" }
};
function drawPixelSprite(ctx, x, y, pattern, colors, pixel = 4) {
  for (let row = 0; row < pattern.length; row++) {
    for (let col = 0; col < pattern[row].length; col++) {
      const key = pattern[row][col];
      if (key === "." || !colors[key]) continue;
      ctx.fillStyle = colors[key];
      ctx.fillRect(x + col * pixel, y + row * pixel, pixel, pixel);
    }
  }
}
function drawPixelTerrain(ctx, x, y, symbol, mapRow, mapCol, palette) {
  const terrain = MAP_TERRAIN_BY_CODE[symbol] || MAP_TERRAIN_FALLBACK;
  ctx.fillStyle = palette?.[symbol] || "#d9d1b9";
  ctx.fillRect(x, y, MAP_TILE_SIZE, MAP_TILE_SIZE);
  const seed = Math.abs((mapRow + 1) * 37 + (mapCol + 3) * 19) % 17;
  if (terrain.id === "sea" || terrain.id === "river") {
    ctx.fillStyle = terrain.id === "river" ? "rgba(202,232,255,.72)" : "rgba(170,214,255,.54)";
    ctx.fillRect(x + 3 + seed % 7, y + 7, 8, 2);
    ctx.fillRect(x + 13, y + 17 + seed % 5, 9, 2);
    ctx.fillStyle = "rgba(8,33,80,.27)";
    ctx.fillRect(x + 4, y + 24, 5, 2);
  } else if (terrain.id === "woodland") {
    drawPixelSprite(ctx, x, y, PIXEL_SPRITES.tree, PIXEL_SPRITE_COLORS.tree, 4);
    if (seed % 3 === 0) { ctx.fillStyle = "#79a94a"; ctx.fillRect(x + 22, y + 22, 3, 3); }
  } else if (terrain.id === "mountain") {
    drawPixelSprite(ctx, x, y, PIXEL_SPRITES.mountain, PIXEL_SPRITE_COLORS.mountain, 4);
    ctx.fillStyle = "rgba(255,255,255,.45)";
    ctx.fillRect(x + 5 + seed % 9, y + 24, 3, 2);
  } else if (terrain.id === "grassland") {
    ctx.fillStyle = "#2e7138";
    ctx.fillRect(x + 4 + seed % 9, y + 15, 2, 6);
    ctx.fillRect(x + 19, y + 8 + seed % 6, 2, 6);
    ctx.fillStyle = "#d9e69b";
    ctx.fillRect(x + 5 + seed % 9, y + 14, 2, 2);
    ctx.fillRect(x + 20, y + 7 + seed % 6, 2, 2);
  } else if (terrain.id === "desert") {
    ctx.fillStyle = "rgba(161,112,50,.5)";
    ctx.fillRect(x + 3, y + 9 + seed % 5, 15, 2);
    ctx.fillRect(x + 12, y + 21, 12, 2);
    ctx.fillStyle = "rgba(255,249,211,.65)";
    ctx.fillRect(x + 5, y + 25, 7, 2);
  } else if (terrain.id === "polar") {
    ctx.fillStyle = "rgba(255,255,255,.78)";
    ctx.fillRect(x + 5 + seed % 7, y + 7, 7, 2);
    ctx.fillRect(x + 18, y + 18 + seed % 4, 6, 2);
    ctx.fillStyle = "rgba(86,132,179,.34)";
    ctx.fillRect(x + 3, y + 25, 12, 2);
  } else if (terrain.id === "settlement" || terrain.id === "special") {
    ctx.fillStyle = "#93632d";
    ctx.fillRect(x + 4, y + 20, 20, 5);
    drawPixelSprite(ctx, x + 2, y, PIXEL_SPRITES.house, PIXEL_SPRITE_COLORS.house, 4);
  }
  ctx.fillStyle = "rgba(255,255,255,.12)";
  ctx.fillRect(x, y, MAP_TILE_SIZE, 1);
  ctx.fillRect(x, y, 1, MAP_TILE_SIZE);
  ctx.fillStyle = "rgba(0,0,0,.16)";
  ctx.fillRect(x, y + MAP_TILE_SIZE - 1, MAP_TILE_SIZE, 1);
  ctx.fillRect(x + MAP_TILE_SIZE - 1, y, 1, MAP_TILE_SIZE);
}
function drawPixelPlayer(ctx, x, y, isSelf, name = "") {
  const shirt = isSelf ? "#e4ac3e" : "#4e94ad";
  ctx.fillStyle = "rgba(0,0,0,.30)"; ctx.fillRect(x + 4, y + 22, 20, 3);
  ctx.fillStyle = "#59402d"; ctx.fillRect(x + 8, y + 3, 12, 7);
  ctx.fillStyle = "#edc99b"; ctx.fillRect(x + 9, y + 5, 10, 9);
  ctx.fillStyle = shirt; ctx.fillRect(x + 6, y + 13, 16, 9);
  ctx.fillStyle = "#533d2e"; ctx.fillRect(x + 7, y + 21, 5, 5); ctx.fillRect(x + 16, y + 21, 5, 5);
  ctx.fillStyle = "#fff0c8"; ctx.fillRect(x + 10, y + 8, 2, 2); ctx.fillRect(x + 16, y + 8, 2, 2);
  if (name) {
    ctx.fillStyle = "rgba(22,34,38,.82)"; ctx.fillRect(x - 3, y - 7, 34, 8);
    ctx.fillStyle = "#fff4d8"; ctx.font = "bold 7px Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(String(name).slice(0, 4), x + 14, y - 3);
  }
}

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
  const [configured] = useState(isConfigured);
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState(null);
  const [joining, setJoining] = useState(false);
  const [roomCodeInput, setRoomCodeInput] = useState("");
  const [displayNameInput, setDisplayNameInput] = useState("");
  const [authMode, setAuthMode] = useState("login");
  const [accountId, setAccountId] = useState("");
  const [nicknameInput, setNicknameInput] = useState("");
  const [selectedRace, setSelectedRace] = useState("人類");
  const [characterNameInput, setCharacterNameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [room, setRoom] = useState(null);
  const [player, setPlayer] = useState(null);
  const [players, setPlayers] = useState([]);
  const [onlineIds, setOnlineIds] = useState([]);
  const [events, setEvents] = useState([]);
  const [catalog, setCatalog] = useState({ equipment: [], items: [], merchant_refresh: [] });
  const [mapPixels, setMapPixels] = useState(null);
  const [mapLocations, setMapLocations] = useState({ settlements: [], ports: [], features: [] });
  const [mapCamera, setMapCamera] = useState({ col: 0, row: 0 });
  const mapCameraInitializedRef = useRef(false);
  const mapCanvasRef = useRef(null);
  const [selectedTile, setSelectedTile] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [worldClock, setWorldClock] = useState(() => getTaipeiClock());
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
    fetch(`${import.meta.env.BASE_URL}map-locations.json`)
      .then((r) => r.json())
      .then(setMapLocations)
      .catch((e) => setError(e.message || "無法載入城市與港口資料。"));
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setWorldClock(getTaipeiClock()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Paint only the visible 17x17 region; the world canvas stays mounted behind all menus.
  useEffect(() => {
    const canvas = mapCanvasRef.current;
    if (!canvas || !mapPixels?.grid?.length) return;
    const width = MAP_VIEW_CELLS * MAP_TILE_SIZE;
    const height = MAP_VIEW_CELLS * MAP_TILE_SIZE;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#263b48";
    ctx.fillRect(0, 0, width, height);
    for (let viewRow = 0; viewRow < MAP_VIEW_CELLS; viewRow++) {
      const worldRow = mapCamera.row + viewRow;
      for (let viewCol = 0; viewCol < MAP_VIEW_CELLS; viewCol++) {
        const worldCol = mapCamera.col + viewCol;
        const x = viewCol * MAP_TILE_SIZE;
        const y = viewRow * MAP_TILE_SIZE;
        if (worldRow < 0 || worldRow >= mapPixels.height || worldCol < 0 || worldCol >= mapPixels.width) {
          ctx.fillStyle = "#263b48"; ctx.fillRect(x, y, MAP_TILE_SIZE, MAP_TILE_SIZE);
          ctx.fillStyle = "#355363"; ctx.fillRect(x + 7, y + 7, 3, 3);
          continue;
        }
        const symbol = mapPixels.grid[worldRow]?.[worldCol] || ".";
        drawPixelTerrain(ctx, x, y, symbol, worldRow, worldCol, mapPixels.palette);
      }
    }
    // Towns and ports are procedural sprites too: no external image files are required.
    for (const location of mapLocations.settlements || []) {
      const vx = Number(location.col) - 1 - mapCamera.col;
      const vy = Number(location.row) - 1 - mapCamera.row;
      if (vx < 0 || vy < 0 || vx >= MAP_VIEW_CELLS || vy >= MAP_VIEW_CELLS) continue;
      drawPixelSprite(ctx, vx * MAP_TILE_SIZE + 2, vy * MAP_TILE_SIZE + 1, PIXEL_SPRITES.house, PIXEL_SPRITE_COLORS.house, 3);
    }
    for (const port of mapLocations.ports || []) {
      const vx = Number(port.col) - 1 - mapCamera.col;
      const vy = Number(port.row) - 1 - mapCamera.row;
      if (vx < 0 || vy < 0 || vx >= MAP_VIEW_CELLS || vy >= MAP_VIEW_CELLS) continue;
      drawPixelSprite(ctx, vx * MAP_TILE_SIZE + 2, vy * MAP_TILE_SIZE + 1, PIXEL_SPRITES.boat, PIXEL_SPRITE_COLORS.boat, 3);
    }
    if (selectedTile) {
      const sx = selectedTile.col - 1 - mapCamera.col;
      const sy = selectedTile.row - 1 - mapCamera.row;
      if (sx >= 0 && sy >= 0 && sx < MAP_VIEW_CELLS && sy < MAP_VIEW_CELLS) {
        ctx.strokeStyle = "#fff16b"; ctx.lineWidth = 3;
        ctx.strokeRect(sx * MAP_TILE_SIZE + 2, sy * MAP_TILE_SIZE + 2, MAP_TILE_SIZE - 4, MAP_TILE_SIZE - 4);
        ctx.fillStyle = "#fff16b"; ctx.fillRect(sx * MAP_TILE_SIZE + 2, sy * MAP_TILE_SIZE + 2, 5, 5);
      }
    }
    const visiblePlayers = [...players.filter((item) => item.id !== player?.id), ...(player ? [player] : [])];
    for (const person of visiblePlayers) {
      const vx = Number(person.map_col) - 1 - mapCamera.col;
      const vy = Number(person.map_row) - 1 - mapCamera.row;
      if (vx < 0 || vy < 0 || vx >= MAP_VIEW_CELLS || vy >= MAP_VIEW_CELLS) continue;
      drawPixelPlayer(ctx, vx * MAP_TILE_SIZE + 1, vy * MAP_TILE_SIZE + 1, person.id === player?.id, person.display_name);
    }
  }, [mapPixels, mapLocations, mapCamera, players, player, selectedTile]);

  useEffect(() => {
    if (!mapPixels?.grid?.length || !player || mapCameraInitializedRef.current) return;
    const maxCol = Math.max(0, Number(mapPixels.width) - MAP_VIEW_CELLS);
    const maxRow = Math.max(0, Number(mapPixels.height) - MAP_VIEW_CELLS);
    setMapCamera({
      col: Math.max(0, Math.min(maxCol, Number(player.map_col || 1) - 1 - Math.floor(MAP_VIEW_CELLS / 2))),
      row: Math.max(0, Math.min(maxRow, Number(player.map_row || 1) - 1 - Math.floor(MAP_VIEW_CELLS / 2)))
    });
    mapCameraInitializedRef.current = true;
  }, [mapPixels, player?.id]);

  const panMap = (dx, dy) => {
    if (!mapPixels) return;
    setMapCamera((current) => ({
      col: Math.max(0, Math.min(Number(mapPixels.width) - MAP_VIEW_CELLS, current.col + dx * MAP_CAMERA_STEP)),
      row: Math.max(0, Math.min(Number(mapPixels.height) - MAP_VIEW_CELLS, current.row + dy * MAP_CAMERA_STEP))
    }));
  };
  const centerMapOnPlayer = () => {
    if (!mapPixels || !player) return;
    setMapCamera({
      col: Math.max(0, Math.min(Number(mapPixels.width) - MAP_VIEW_CELLS, Number(player.map_col || 1) - 1 - Math.floor(MAP_VIEW_CELLS / 2))),
      row: Math.max(0, Math.min(Number(mapPixels.height) - MAP_VIEW_CELLS, Number(player.map_row || 1) - 1 - Math.floor(MAP_VIEW_CELLS / 2)))
    });
  };
  useEffect(() => {
    const handleDirectionKeys = (event) => {
      const target = event.target;
      if (target?.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target?.tagName)) return;
      const key = event.key.toLowerCase();
      const directions = {
        arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1],
        arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0]
      };
      if (!directions[key]) return;
      event.preventDefault(); panMap(...directions[key]);
    };
    window.addEventListener("keydown", handleDirectionKeys);
    return () => window.removeEventListener("keydown", handleDirectionKeys);
  }, [mapPixels]);

  useEffect(() => {
    let alive = true;
    api.me().then(({ user: current }) => {
      if (!alive) return;
      setUser(current); userRef.current = current;
    }).catch(() => {
      if (!alive) return;
      setUser(null); userRef.current = null;
    }).finally(() => { if (alive) setAuthReady(true); });
    return () => { alive = false; };
  }, []);

  const submitAuth = async () => {
    if (authBusy) return;
    const id = accountId.trim().toLowerCase();
    const password = passwordInput;
    const nickname = nicknameInput.trim();
    if (!/^[a-z0-9_]{3,20}$/.test(id)) return setError("ID 請使用 3–20 個英文字母、數字或底線。");
    if (password.length < 8) return setError("密碼至少需要 8 個字元。");
    if (authMode === "register" && (!nickname || nickname.length > 24)) return setError("請輸入 1–24 個字元的暱稱。");
    setAuthBusy(true); setError(""); setNotice("");
    try {
      const current = authMode === "register" ? await api.register(id, nickname, password) : await api.login(id, password);
      setUser(current); userRef.current = current;
      setNotice(authMode === "register" ? "註冊成功，正在進入共同世界。" : "登入成功，正在進入共同世界。");
    } catch (e) { setError(e.message || "登入或註冊失敗。"); }
    finally { setAuthBusy(false); }
  };

  const characterMigrationAttemptedRef = useRef(false);
  const refreshRoom = useCallback(async () => {
    const state = await api.state();
    let ownPlayerState = state.player;
    if (!characterMigrationAttemptedRef.current && ownPlayerState?.character) {
      const migratedCharacter = applyCharacterDefaults(ownPlayerState.character);
      if (migratedCharacter !== ownPlayerState.character) {
        characterMigrationAttemptedRef.current = true;
        try {
          const saved = await api.updatePlayer({ character: migratedCharacter });
          ownPlayerState = saved.player || { ...ownPlayerState, character: migratedCharacter };
        } catch (e) {
          ownPlayerState = { ...ownPlayerState, character: migratedCharacter };
          setError("角色資料預設值已載入畫面，但雲端同步失敗：" + (e.message || "未知錯誤"));
        }
      } else {
        characterMigrationAttemptedRef.current = true;
      }
    }
    setRoom(state.room); roomRef.current = state.room;
    setPlayers((state.players || []).map((item) => item.id === ownPlayerState?.id ? ownPlayerState : item));
    setPlayer(ownPlayerState); playerRef.current = ownPlayerState;
    setEvents(state.events || []); setOnlineIds(state.online_ids || []);
  }, []);

  const startRealtime = useCallback(() => {
    if (channelRef.current) clearInterval(channelRef.current);
    channelRef.current = setInterval(() => refreshRoom().catch((e) => setError(e.message)), 3000);
  }, [refreshRoom]);

  useEffect(() => () => { if (channelRef.current) clearInterval(channelRef.current); }, []);

  const addEvent = useCallback(async (message, eventType = "journal", payload = {}) => {
    const currentRoom = roomRef.current;
    const currentPlayer = playerRef.current;
    if (!currentRoom || !currentPlayer) return;
    try { await api.event(message, eventType, payload); } catch (e) { setError(e.message); }
  }, []);

  const enterWorld = async () => {
    if (!user || roomRef.current) return;
    setBusy(true); setError("");
    try {
      const joined = await api.join();
      setRoom(joined.room); roomRef.current = joined.room;
      setPlayer(joined.player); playerRef.current = joined.player;
      setTab("map"); await refreshRoom(); startRealtime();
      setNotice("已連線至凱麥特大陸共同世界。");
    } catch (e) { setError(e.message || "連線共同世界失敗。"); }
    finally { setBusy(false); }
  };

  useEffect(() => {
    if (!authReady || !user || roomRef.current) return;
    let active = true;
    enterWorld().catch((e) => { if (active) setError(e.message || "連線共同世界失敗。"); });
    return () => { active = false; };
  }, [authReady, user]);



  const saveCharacter = async (nextCharacter, updateFields = {}) => {
    if (!player || !user) return;
    const next = { ...player, ...updateFields, character: nextCharacter };
    setPlayer(next);
    playerRef.current = next;
    try { const saved = await api.updatePlayer({ character: nextCharacter, ...updateFields }); if (saved.player) { setPlayer(saved.player); playerRef.current = saved.player; } } catch (e) { setError(e.message); }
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

  const createCharacter = async () => {
    if (!player || !user) return;
    const name = (characterNameInput.trim() || player.character?.characterName || player.display_name || "").trim();
    if (!name || name.length > 24) return setError("角色名稱須為 1–24 個字。");
    setBusy(true);
    setError("");
    try {
      const oldCharacter = player.character || {};
      const nextCharacter = {
        ...FRESH_CHARACTER,
        ...oldCharacter,
        characterName: name,
        race: selectedRace,
        ...(RACE_OPTIONS.find((option) => option.value === selectedRace)?.attributes || RACE_OPTIONS[0].attributes),
        raceAttributesVersion: 2,
        equipment: { ...FRESH_CHARACTER.equipment, ...(oldCharacter.equipment || {}) },
        inventory: Array.isArray(oldCharacter.inventory) ? oldCharacter.inventory : [],
        inventoryCapacity: getInventoryCapacity(oldCharacter)
      };
      const saved = await api.updatePlayer({ character: nextCharacter });
      const nextPlayer = saved.player || { ...player, character: nextCharacter };
      setPlayer(nextPlayer);
      playerRef.current = nextPlayer;
      setTab("character");
      setNotice("角色建立完成，已保存至雲端。");
    } catch (e) {
      setError(e.message || "角色建立失敗。");
    } finally {
      setBusy(false);
    }
  };

  const moveTo=(col,row)=>{
    if(!player||!Number.isInteger(col)||!Number.isInteger(row))return;
    if(col<1||col>Number(mapPixels?.width||0)||row<1||row>Number(mapPixels?.height||0))return;
    const symbol=mapPixels?.grid?.[row-1]?.[col-1]??".";
    const tileInfo=MAP_TERRAIN_BY_CODE[symbol]||MAP_TERRAIN_FALLBACK;
    setSelectedTile({col,row,symbol,terrain:tileInfo.label,terrainId:tileInfo.id});
    setSelectedLocation(null);
  };
  const performBigActionMove=async()=>{
    if(!selectedTile||!player)return setError("請先在地圖上點選目的地。");
    if(player.character?.lastBigActionDate===worldClock.date)return setError("今日大行動已使用，請等台灣時間午夜重置。");
    setBusy(true);setError("");
    try{
      const result=await api.bigActionMove(selectedTile.col,selectedTile.row),moved=result.player;
      setPlayer(moved);playerRef.current=moved;setPlayers(old=>old.map(item=>item.id===moved.id?moved:item));
      setMapCamera({col:Math.max(0,Math.min(Number(mapPixels.width)-MAP_VIEW_CELLS,selectedTile.col-1-Math.floor(MAP_VIEW_CELLS/2))),row:Math.max(0,Math.min(Number(mapPixels.height)-MAP_VIEW_CELLS,selectedTile.row-1-Math.floor(MAP_VIEW_CELLS/2)))});
      await addEvent(`${player.display_name} 使用今日大行動，移動至${selectedTile.terrain}地塊（${selectedTile.col}・${selectedTile.row}）。`,"move",{...selectedTile,actionDate:result.action_date});
      setSelectedTile(null);setSelectedLocation(null);setNotice("已抵達目的地；今天的大行動已使用。");
    }catch(e){setError(e.message||"大行動移動失敗。");try{const state=await api.state();setPlayer(state.player);setPlayers(state.players||[]);}catch{}}
    finally{setBusy(false);}
  };

  const handleMapCanvasClick = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const viewCol = Math.floor(((event.clientX - rect.left) / rect.width) * MAP_VIEW_CELLS);
    const viewRow = Math.floor(((event.clientY - rect.top) / rect.height) * MAP_VIEW_CELLS);
    moveTo(mapCamera.col + viewCol + 1, mapCamera.row + viewRow + 1);
  };

  const rollDie = async (sides) => {
    const value = diceRoll(sides);
    setDiceResult({ sides, value });
    await addEvent(`${player.display_name} 擲出 D${sides}：${value}。`, "dice", { sides, value });
  };

  const buyItem = async (item) => {
    const c = player?.character || FRESH_CHARACTER;
    if ((c.silver || 0) < Number(item.price || 0)) return setError("銀幣不足。");
    const capacity = getInventoryCapacity(c);
    if ((c.inventory || []).length >= capacity) return setError(`背包已滿（目前容量 ${capacity} 格）。`);
    const storedItem = {
      code: item.code, name: item.name, category: item.category, value: item.value,
      ...(item.effect ? { effect: item.effect } : {}),
      ...(item.effect_type ? { effect_type: item.effect_type } : {}),
      ...(item.capacityIncrease !== undefined ? { capacityIncrease: item.capacityIncrease } : {}),
      ...(item.slots !== undefined ? { slots: item.slots } : {})
    };
    const next = { ...c, inventoryCapacity: capacity, silver: Number(c.silver || 0) - Number(item.price || 0), inventory: [...(c.inventory || []), storedItem] };
    await saveCharacter(next);
    await addEvent(`${player.display_name} 購買了${item.name}，花費 ${item.price} 銀幣。`, "purchase", { item: item.name, price: item.price });
    setNotice(`已購買：${item.name}`);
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
    const previousName = c.equipment?.[slot];
    if (previousName && previousName !== item.name) {
      if (nextInventory.length >= getInventoryCapacity(c)) return setError("背包已滿，請先空出一格再替換裝備。");
      const categoryBySlot = { mainWeapon: "近戰武器", offWeapon: "近戰武器", shield: "盾牌", head: "頭盔", body: "鎧甲", mount: "坐騎" };
      nextInventory.push({ name: previousName, category: categoryBySlot[slot] || "雜項" });
    }
    await saveCharacter({ ...c, equipment: nextEquipment, inventory: nextInventory });
    await addEvent(`${player.display_name} 裝備了${item.name}。`, "equipment", { item: item.name, slot });
  };

  const useInventoryItem = async (index) => {
    const c = player?.character || FRESH_CHARACTER;
    const item = c.inventory?.[index];
    if (!item) return;
    if (isBagExpansionItem(item)) {
      const increase = Number(item.capacityIncrease ?? item.effect?.slots ?? item.slots ?? 0);
      if (!Number.isInteger(increase) || increase <= 0) return setError("這件背包擴充道具尚未設定增加格數。");
      const oldCapacity = getInventoryCapacity(c);
      const nextCapacity = oldCapacity + increase;
      const nextInventory = c.inventory.filter((_, i) => i !== index);
      await saveCharacter({ ...c, inventoryCapacity: nextCapacity, inventory: nextInventory });
      await addEvent(`${player.display_name} 使用了${item.name}，背包容量增加 ${increase} 格（${nextCapacity} 格）。`, "inventory_upgrade", { item: item.name, increase, capacity: nextCapacity });
      setNotice(`背包擴充成功：${oldCapacity} → ${nextCapacity} 格。`);
      return;
    }
    await equipItem(index);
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
        {!user ? (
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


  if (player && !(player.character?.race || "").trim()) {
    return (
      <main className="entry race-creation">
        <div className="entry-orbit"><span>𓂀</span></div>
        <p className="eyebrow">THE LANDS OF KHEMET · CHARACTER CREATION</p>
        <h1>選擇你的族裔</h1>
        <p className="entry-lead">踏入大陸之前，先決定你的出身。選擇會保存至雲端角色檔案。</p>
        <section className="race-creation-card">
          <div className="creation-section-title"><span>01 / RACE</span><strong>選擇種族</strong></div>
          <div className="race-choice-grid">
            {RACE_OPTIONS.map((race) => (
              <button type="button" key={race.value} className={"race-choice" + (selectedRace === race.value ? " selected" : "")} onClick={() => setSelectedRace(race.value)}>
                <span className="race-choice-symbol"><PixelArt kind={RACE_PIXEL[race.value]} label={race.value}/></span>
                <span className="race-choice-name">{race.value}</span>
                <span className="race-choice-epithet">{race.epithet}</span>
                <span className="race-choice-description">{race.description}</span>
                <span style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: "5px 8px", width: "100%", marginTop: "10px", padding: "8px", border: "1px solid #d6c8a7", borderRadius: "7px", background: "#5b4b2b0b", fontSize: "10px", color: "#65553a" }}>
                  <span>力量　<b>{race.attributes.strength}</b></span>
                  <span>敏捷　<b>{race.attributes.dexterity}</b></span>
                  <span>智識　<b>{race.attributes.intelligence}</b></span>
                  <span>魅力　<b>{race.attributes.charisma}</b></span>
                </span>
                <span className="race-choice-mark">{selectedRace === race.value ? "✓ 已選擇" : "選擇此族裔"}</span>
              </button>
            ))}
          </div>
          <div className="creation-section-title"><span>02 / IDENTITY</span><strong>角色名稱</strong></div>
          <label className="creation-name-field">你的角色名稱
            <input defaultValue={player.character?.characterName || player.display_name} onChange={(e) => setCharacterNameInput(e.target.value)} maxLength={24} placeholder="輸入冒險者名稱" />
          </label>
          <p className="creation-note">種族會決定角色的四項基礎屬性，建立後將保存至雲端角色檔案。</p>
          {error && <p className="error-msg">{error}</p>}
          <button className="btn primary creation-submit" disabled={busy} onClick={createCharacter}>{busy ? "正在建立角色…" : "確認族裔並進入大陸"}</button>
        </section>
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
          <span className="room-code">大陸第一伺服器</span>
          <button className="btn outline small" onClick={copyInvite}>分享世界網址</button>
        </div>
      </header>

      <section className="page-heading">
        <div><p className="eyebrow">THE RIVER KINGDOMS · CAMPAIGN 01</p><h1>尼羅河以東，沙海以南</h1><p>一張地圖、數位旅人，以及尚未被寫下的傳說。</p></div>
        <div className="session-stamp"><span>台灣時間</span><strong>{worldClock.hour.toString().padStart(2,"0")}:{worldClock.minute.toString().padStart(2,"0")}</strong><span>{worldClock.period}</span></div>
      </section>

      <nav className="tabs" aria-hidden="true" />

      <div className="workspace">
        <section className="main-column">
          <>
              <section className="panel map-panel">
                <div className="panel-head"><div><span className="section-index">01 / ATLAS</span><h2>凱麥特世界地圖</h2></div><span className="badge">{mapPixels?.width || 43} × {mapPixels?.height || 87} 世界格</span></div>
                <div className="map-controls">
                  <span>視野 17 × 17　·　X {mapCamera.col + 1}–{Math.min(Number(mapPixels?.width || 0), mapCamera.col + MAP_VIEW_CELLS)}　Y {mapCamera.row + 1}–{Math.min(Number(mapPixels?.height || 0), mapCamera.row + MAP_VIEW_CELLS)}</span>
                  <span className="map-control-tip">方向鍵／WASD 移動視野 · 點地圖選目的地</span>
                </div>
                <div className="map-wrap">
                  {mapPixels?.grid?.length ? (
                    <div className="map-canvas-wrap">
                      <canvas
                        ref={mapCanvasRef}
                        className="pixel-map-canvas"
                        width={MAP_VIEW_CELLS * MAP_TILE_SIZE}
                        height={MAP_VIEW_CELLS * MAP_TILE_SIZE}
                        onClick={handleMapCanvasClick}
                        title="點擊像素地塊即可移動角色"
                        aria-label="凱麥特大陸像素地圖，可點擊移動角色"
                      />
                      <div className="map-place-layer">
                        {(mapLocations.settlements || []).filter((location) =>
                          location.col - 1 >= mapCamera.col && location.col - 1 < mapCamera.col + MAP_VIEW_CELLS &&
                          location.row - 1 >= mapCamera.row && location.row - 1 < mapCamera.row + MAP_VIEW_CELLS
                        ).map((location) => (
                          <button type="button" key={location.cell}
                            className={"map-place-marker " + (location.type === "capital" ? "capital" : location.type === "holy_city" ? "holy-city" : "city") + (selectedLocation?.cell === location.cell ? " selected" : "")}
                            style={{ left: (location.col - mapCamera.col - 0.5) * MAP_TILE_SIZE, top: (location.row - mapCamera.row - 0.5) * MAP_TILE_SIZE }}
                            title={location.name + "（" + location.region + "）· " + location.cell}
                            aria-label={"查看" + location.name + "資料"}
                            onClick={(event) => { event.stopPropagation(); setSelectedLocation(location); moveTo(location.col,location.row); }}
                          >{location.type === "capital" ? <PixelArt kind="capital" label="君主行在"/> : location.type === "holy_city" ? <PixelArt kind="holyCity" label="聖城"/> : <PixelArt kind="town" label="城市"/>}</button>
                        ))}
                        {(mapLocations.ports || []).filter((port) =>
                          port.col - 1 >= mapCamera.col && port.col - 1 < mapCamera.col + MAP_VIEW_CELLS &&
                          port.row - 1 >= mapCamera.row && port.row - 1 < mapCamera.row + MAP_VIEW_CELLS
                        ).map((port) => (
                          <button type="button" key={port.cell}
                            className={"map-port-marker" + (selectedLocation?.cell === port.cell ? " selected" : "")}
                            style={{ left: (port.col - mapCamera.col - 0.5) * MAP_TILE_SIZE, top: (port.row - mapCamera.row - 0.5) * MAP_TILE_SIZE }}
                            title={"港口 · " + port.cell} aria-label={"查看" + port.cell + "港口資料"}
                            onClick={(event) => { event.stopPropagation(); setSelectedLocation(port); moveTo(port.col,port.row); }}
                          ><PixelArt kind="ship" label="港口"/></button>
                        ))}
                        {(mapLocations.features || []).filter((feature) =>
                          feature.col - 1 >= mapCamera.col && feature.col - 1 < mapCamera.col + MAP_VIEW_CELLS &&
                          feature.row - 1 >= mapCamera.row && feature.row - 1 < mapCamera.row + MAP_VIEW_CELLS
                        ).map((feature) => (
                          <span key={feature.cell} className={"map-feature-marker " + feature.type}
                            style={{ left: (feature.col - mapCamera.col - 0.5) * MAP_TILE_SIZE, top: (feature.row - mapCamera.row - 0.5) * MAP_TILE_SIZE }}
                          >{feature.name}</span>
                        ))}
                      </div>
                    </div>
                    <div className="map-explorer-controls">
                      <div className="map-dpad-title">地圖視野</div>
                      <div className="map-dpad">
                        <span/><button type="button" onClick={()=>panMap(0,-1)} disabled={mapCamera.row<=0}>▲</button><span/>
                        <button type="button" onClick={()=>panMap(-1,0)} disabled={mapCamera.col<=0}>◀</button>
                        <button type="button" className="map-center-button" onClick={centerMapOnPlayer}><span>◎</span><small>定位</small></button>
                        <button type="button" onClick={()=>panMap(1,0)} disabled={!mapPixels||mapCamera.col>=mapPixels.width-MAP_VIEW_CELLS}>▶</button>
                        <span/><button type="button" onClick={()=>panMap(0,1)} disabled={!mapPixels||mapCamera.row>=mapPixels.height-MAP_VIEW_CELLS}>▼</button><span/>
                      </div>
                      <div className="map-dpad-hint">每次移動 3 格</div>
                      <div className="map-target-card">
                        <span>目的地</span>
                        {selectedTile?<><strong>{selectedTile.terrain}</strong><small>{selectedTile.col}・{selectedTile.row}</small></>:<><strong className="map-target-empty">尚未選擇</strong><small>點擊地圖任一格</small></>}
                        <div className={"map-daily-state "+(player.character?.lastBigActionDate===worldClock.date?"used":"ready")}>{player.character?.lastBigActionDate===worldClock.date?"今日大行動已使用":"今日大行動可用"}</div>
                        <button type="button" className="map-move-confirm" onClick={performBigActionMove} disabled={busy||!selectedTile||player.character?.lastBigActionDate===worldClock.date}>{busy?"移動中…":player.character?.lastBigActionDate===worldClock.date?"明日再移動":"移動至此"}</button>
                      </div>
                    </div>
                  ) : <div className="map-loading">正在載入大陸像素地圖…</div>}
                </div>
                <div className="map-help">點擊地圖格子選擇目的地；確認移動才消耗每日大行動。　·　角色座標 {player.map_col}・{player.map_row}</div>
                {selectedTile && (
                  <div className="map-terrain-inspector">
                    <span className={`terrain-inspector-swatch terrain-${selectedTile.terrainId}`} />
                    <div><strong>{selectedTile.terrain}</strong><small>地塊代碼 {selectedTile.symbol}　·　座標 {selectedTile.col}・{selectedTile.row}</small></div>
                    <span className="terrain-inspector-tag">已選地塊</span>
                  </div>
                )}
                {selectedLocation && (
                  <div className="map-location-inspector">
                    <span className={"map-location-type " + (selectedLocation.type || "place")}>
                      {selectedLocation.type === "port" ? "⚓" : selectedLocation.type === "capital" ? "王" : selectedLocation.type === "holy_city" ? "聖" : selectedLocation.type === "sea_name" ? "海" : selectedLocation.type === "route_name" ? "路" : "城"}
                    </span>
                    <div className="map-location-copy">
                      <div className="map-location-title">
                        <strong>{selectedLocation.name}</strong>
                        <small>{selectedLocation.cell} · 座標 {selectedLocation.col}・{selectedLocation.row}{selectedLocation.region ? " · " + selectedLocation.region : ""}</small>
                      </div>
                      {selectedLocation.details && <p>{selectedLocation.details}</p>}
                      {selectedLocation.specialBuildings && <p>特殊建築：{selectedLocation.specialBuildings}</p>}
                    </div>
                    <button type="button" className="map-location-close" onClick={() => setSelectedLocation(null)} aria-label="關閉地點資料">×</button>
                  </div>
                )}
                <div className="terrain-legend-panel">
                  <div className="terrain-legend-heading"><strong>地形圖例</strong><small>點選地塊查看類型</small></div>
                  <div className="map-legend">
                    <span><i className="terrain-swatch terrain-sea" />海域／大綠海</span>
                    <span><i className="terrain-swatch terrain-river" />河川／水道</span>
                    <span><i className="terrain-swatch terrain-grassland" />草原</span>
                    <span><i className="terrain-swatch terrain-woodland" />林地</span>
                    <span><i className="terrain-swatch terrain-desert" />沙漠</span>
                    <span><i className="terrain-swatch terrain-mountain" />山地</span>
                    <span><i className="terrain-swatch terrain-polar" />極地</span>
                    <span><i className="terrain-swatch terrain-settlement" />聚落／特殊地點</span>
                  </div>
                  <div className="settlement-legend">
                    <strong>聚落與土地層級</strong>
                    <span>君主行在</span><span>聖城</span><span>城邦與城市</span>
                    <span>1 級土地・鎮</span><span>2 級土地・村</span>
                    <span>3 級土地・族／部</span><span>4 級土地・牧人聚落</span>
                  </div>
                  <div className="named-map-features">地圖地名：大綠海、烏木之路</div>
                  <details className="map-place-index">
                    <summary>原始地圖地點索引（{(mapLocations.settlements || []).length} 座城市／聖城 · {(mapLocations.ports || []).length} 處港口）</summary>
                    <div className="map-place-index-section">
                      <strong>城市與聖城</strong>
                      <div className="map-place-index-grid">
                        {(mapLocations.settlements || []).map((location) => (
                          <button type="button" key={location.cell} className={selectedLocation?.cell === location.cell ? "active" : ""} onClick={() => setSelectedLocation(location)}>
                            <b>{location.type === "capital" ? "王" : location.type === "holy_city" ? "聖" : "城"}</b>
                            <span>{location.name}</span>
                            <small>{location.region}</small>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="map-place-index-section">
                      <strong>港口位置</strong>
                      <div className="map-port-index-grid">
                        {(mapLocations.ports || []).map((port) => (
                          <button type="button" key={port.cell} className={selectedLocation?.cell === port.cell ? "active" : ""} onClick={() => setSelectedLocation(port)}>⚓ {port.cell}</button>
                        ))}
                      </div>
                    </div>
                  </details>
                </div>
              </section>
          </>

          {tab !== "map" && (
            <div className="game-window-backdrop" onClick={() => setTab("map")}>
              <div className="game-window" onClick={(event) => event.stopPropagation()}>
                <div className="game-window-titlebar">
                  <span>𓂀　{({ character:"角色資料", market:"市集與裝備", combat:"戰鬥紀錄", party:"同行旅人", journal:"冒險紀錄", dice:"擲骰工具" })[tab] || "遊戲選單"}</span>
                  <button type="button" onClick={() => setTab("map")} aria-label="關閉視窗">×</button>
                </div>
                          {tab === "character" && (
            <section className="panel character-rpg">
              <div className="panel-head">
                <div><span className="section-index">03 / CHARACTER PROFILE</span><h2>冒險者檔案</h2></div>
                <span className="badge">角色資料</span>
              </div>
              <div className="wow-sheet-grid">
                <aside className="wow-sheet-left">
                  <div className="wow-identity">
                    <div className={"character-portrait race-" + (c.race === "森人" ? "forest" : c.race === "奧克" ? "orc" : "human")}><PixelArt kind={RACE_PIXEL[c.race] || "human"} label={c.race || "旅人"}/><small>{c.race || "旅人"}</small></div>
                    <div className="wow-identity-text"><strong>{myCharacterName}</strong><span>{c.race || "未選種族"} · {c.gender || "性別未記錄"} · {c.age ? c.age + " 歲" : "年齡未記錄"}</span><small>玩家：{player.display_name}{c.culture ? " · " + c.culture : ""}</small></div>
                    <div className="wow-level"><small>LV</small><b>{c.level || 1}</b></div>
                  </div>
                  <div className="wow-exp"><span>經驗值</span><strong>{Number(c.experience || 0).toLocaleString("zh-TW")} EXP</strong><i><b style={{width:(Math.max(0,Number(c.experience||0))%100)+"%"}} /></i></div>
                  <section className="wow-equipment-panel"><div className="wow-panel-title"><b>裝備欄</b><span>EQUIPMENT</span></div><div className="wow-equipment-grid">{slotLabels.map(([slot,label])=><div className="wow-gear-slot" key={slot} title={c.equipment?.[slot]||label}><span className="wow-gear-icon"><PixelArt kind={GEAR_ICONS[slot] || "coin"} label={label}/></span><span className="wow-gear-name">{c.equipment?.[slot]||label}</span></div>)}</div></section>
                  <div className="wow-wallet"><span>◈</span><small>銀幣</small><b>{Number(c.silver||0).toLocaleString("zh-TW")}</b></div>
                </aside>
                <div className="wow-sheet-right">
                  <section className="wow-vitals"><div className="wow-panel-title"><b>戰鬥狀態</b><span>VITALS</span></div><div className="wow-vitals-grid">
                    <div className="wow-vital hp"><div><span>生命 HP</span><b>{c.currentHP??c.hpMax??2}<small>/{c.hpMax??2}</small></b></div><i><b style={{width:Math.max(0,Math.min(100,((c.currentHP??0)/(c.hpMax||2))*100))+"%"}} /></i></div>
                    <div className="wow-vital"><span>防禦 DEF</span><b>{c.defense??0}</b></div><div className="wow-vital"><span>行動恢復</span><b>{c.actionRestore??1}</b></div><div className="wow-vital"><span>大行動移動</span><b>{c.bigActionMove??1}</b></div>
                  </div></section>
                  <section className="wow-attributes-panel"><div className="wow-panel-title"><b>基本屬性</b><span>{c.race||"角色"} · ATTRIBUTES</span></div><div className="wow-attributes-grid">{ATTRIBUTE_CARDS.map(([field,label,bonus,symbol])=><div className="wow-attribute" key={field}><span>{symbol} {label}</span><b>{c[field]??1}</b><small>鑑定 {Number(c[bonus]||0)>=0?"+":""}{c[bonus]||0}</small></div>)}</div></section>
                  <section className="wow-backpack-panel"><div className="wow-panel-title"><b>背包</b><span>INVENTORY · {(c.inventory||[]).length}/{getInventoryCapacity(c)}</span></div><div className="wow-backpack-grid">{Array.from({length:getInventoryCapacity(c)},(_,index)=>{const item=(c.inventory||[])[index];return item?<button type="button" className="wow-bag-slot filled" key={index} onClick={()=>useInventoryItem(index)} title={(isBagExpansionItem(item)?"使用 ":"裝備 ")+(item.name||item)}><small>{String(index+1).padStart(2,"0")}</small><strong><PixelArt kind={itemPixel(item.category)} label={item.category}/></strong><span>{item.name||item}</span></button>:<div className="wow-bag-slot empty" key={index}><small>{String(index+1).padStart(2,"0")}</small><span>＋</span></div>;})}</div><p className="wow-bag-hint">點選物品使用／裝備 · 背包擴充道具可增加格數</p></section>
                  <div className="wow-lore-grid"><div><span>NPC RELATIONS</span><b>NPC 關係</b><p>{c.npcRelations||"尚無紀錄"}</p></div><div><span>COMPANIONS</span><b>隨行同伴</b><p>{c.companionNpcs||"目前沒有"}</p></div></div>
                  <p className="wow-readonly-note">角色資料同步於雲端 · 點選背包物品即可裝備</p>
                </div>
              </div>            </section>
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

                {tab === "party" && (
                  <section className="panel">
                    <div className="panel-head"><div><span className="section-index">PARTY / ONLINE</span><h2>同行旅人</h2></div><span className="badge success">{players.length} 位旅人</span></div>
                    <div className="party-list">{players.map((person, index) => {
                      const character = person.character || {};
                      const isOnline = onlineIds.includes(person.id);
                      return <div className="party-row" key={person.id}><div className={"party-avatar avatar-" + (index % 5)}><PixelArt kind={RACE_PIXEL[character.race] || "human"} label={character.race || "旅人"}/></div><div className="party-meta"><strong>{person.display_name}</strong><span>{character.characterName || "尚未命名"} · {character.race || "未選種族"} · Lv.{character.level || 1}</span><div className="mini-hp"><i style={{width:Math.max(0,Math.min(100,((character.currentHP ?? character.hpMax ?? 2)/(character.hpMax || 2))*100))+"%"}} /></div></div><span className={isOnline ? "status online" : "status offline"}>{isOnline ? "在線" : "離線"}</span></div>;
                    })}</div>
                    <button className="btn outline full" onClick={copyInvite}>＋ 分享共同世界網址</button>
                  </section>
                )}
                {tab === "journal" && (
                  <section className="panel">
                    <div className="panel-head"><div><span className="section-index">JOURNAL / EVENTS</span><h2>冒險紀錄</h2></div><span className="subtle">即時同步</span></div>
                    <div className="event-list">{events.length ? events.map((event, index) => <div className="event-row" key={event.id}><span>{String(events.length-index).padStart(2,"0")}</span><p>{event.message}</p></div>) : <p className="empty">尚無冒險紀錄。</p>}</div>
                  </section>
                )}
                {tab === "dice" && (
                  <section className="panel dice-panel">
                    <div className="panel-head"><div><span className="section-index">DICE / TOOLS</span><h2>擲骰工具</h2></div><span className="subtle">D2–D20</span></div>
                    <div className="dice-grid">{DICE.map((sides) => <button className="die" key={sides} onClick={() => rollDie(sides)}>D{sides}</button>)}</div>
                    {diceResult && <div className="roll-result"><span>最近一次 D{diceResult.sides}</span><strong>{diceResult.value}</strong><small>{diceResult.note || ""}</small></div>}
                  </section>
                )}
              </div>
            </div>
          )}
        </section>

        <aside className="side-column">
          <section className="panel world-clock-panel">
            <div className="world-clock-top"><span>WORLD TIME</span><strong>{worldClock.date}</strong></div>
            <div className="world-time-periods">{PERIODS.map((period,index)=><div key={period} className={worldClock.period===period?"active":""}><b>{["☼","◒","☾"][index]}</b><span>{period}</span></div>)}</div>
            <div className="world-clock-bottom"><strong>{worldClock.hour.toString().padStart(2,"0")}:{worldClock.minute.toString().padStart(2,"0")}:{worldClock.second.toString().padStart(2,"0")}</strong><span>台灣時間 UTC+8 · 自動同步</span></div>
            <button className="world-rest-button" onClick={rest}>記錄休息</button>
          </section>
          <section className="panel">
            <div className="panel-head"><div><span className="section-index">PARTY / 01</span><h2>同行旅人</h2></div><span className="badge success">{onlineCount} 在線</span></div>
            <div className="party-list">{players.map((p, i) => {
              const character = p.character || {};
              const online = onlineIds.includes(p.id);
              return <div className="party-row" key={p.id}><div className={`party-avatar avatar-${i % 5}`}><PixelArt kind={RACE_PIXEL[character.race] || "human"} label={character.race || "旅人"}/></div><div className="party-meta"><strong>{p.display_name}</strong><span>{character.characterName || "尚未命名角色"} · {character.race || "未選種族"} · Lv.{character.level || 1}</span><div className="mini-hp"><i style={{ width: `${Math.max(0,Math.min(100,((character.currentHP ?? character.hpMax ?? 2)/(character.hpMax || 2))*100))}%` }} /></div></div><span className={online ? "status online" : "status offline"}>{online ? "在線" : "離線"}</span></div>;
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

      <nav className="game-hotbar" aria-label="遊戲快捷列">
        {[
          ["map","map","世界"],["character","human","角色"],["market","market","市集"],["combat","battle","戰鬥"],["party","party","隊伍"],["journal","journal","紀錄"],["dice","dice","擲骰"]
        ].map(([id, icon, label]) => (
          <button type="button" key={id} className={tab === id ? "game-hotbar-button active" : "game-hotbar-button"} onClick={() => setTab(id)}>
            <span><PixelArt kind={icon} label={label}/></span><small>{label}</small>
          </button>
        ))}
      </nav>
      {(notice || error) && <div className={`toast ${error ? "error" : ""}`} role="status"><span>{error || notice}</span><button onClick={() => { setNotice(""); setError(""); }}>×</button></div>}
      <footer className="footer"><span>凱麥特大陸 · 大陸第一伺服器</span><span>GITHUB PAGES · CLOUDFLARE D1</span></footer>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
