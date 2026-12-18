# 凱麥特大陸｜單一共同世界多人 TRPG

GitHub Pages 提供玩家介面；Cloudflare Worker 負責帳號驗證與遊戲 API；Cloudflare D1 保存帳號、共同世界、角色與冒險事件。

## 架構

- 網站：`https://annynn1990.github.io/khemet-adventure/`
- 前端：React 19 + Vite
- API：`https://khemet-auth.annynn1990.workers.dev`
- 雲端資料：Cloudflare D1（`khemet-players`）
- 身分：玩家 ID + 自訂密碼，不使用 Email 或 Email 驗證
- 工作階段：Worker 簽章的登入權杖保存於第一方 Cookie；不使用 localStorage 或 sessionStorage
- 多人同步：前端每 3 秒輪詢共同世界、角色、事件及在線心跳
- 地圖：由 `public/map-pixels.json` 的 43 × 87 色彩矩陣逐格生成。

## Cloudflare Worker

Worker 原始碼：`cloudflare/worker.js`。D1 binding 為 `DB`，資料庫為 `khemet-players`；登入簽章使用 Cloudflare Worker Secret `SESSION_SECRET`。這兩項已綁定於 Worker。

## 遊戲資料

D1 中保存：
- `player_accounts`：玩家 ID、暱稱、PBKDF2 密碼雜湊及玩家 UUID。
- `game_rooms`：固定共同世界 `KMT-WORLD` 與世界時間。
- `game_players`：玩家角色 JSON、玩家名稱、地圖座標與在線心跳。
- `game_events`：擲骰、移動、戰鬥、休息、購買與冒險事件。

玩家註冊後自動登入，並自動建立或載入自己的共同世界角色。玩家可使用同一網址進入同一個世界。角色、背包、裝備、銀幣及位置都保存於雲端 D1。

## 原始工作簿

`source/凱麥特大陸.xlsx` 保存原始 Excel；`public/game-data.json` 保存裝備、物品、角色欄位、行動表與戰鬥規則；`public/map-pixels.json` 保存主地圖像素色彩矩陣。
