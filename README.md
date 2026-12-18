# 凱麥特大陸｜單一共同世界多人 TRPG

GitHub Pages 是玩家使用的網站網址；Supabase 負責帳號識別、雲端 Postgres、角色保存與多人即時同步。所有玩家進入同一個固定世界，不建立房間、不輸入代碼、不需要主持人開局。

## 架構

- 網站：GitHub Pages（`https://annynn1990.github.io/khemet-adventure/`）
- 前端：React 19 + Vite
- 雲端資料：Supabase Postgres
- 身分：Supabase Anonymous Auth
- 多人同步：Supabase Realtime（Postgres Changes + Presence）
- 地圖：由 `public/map-pixels.json` 的 43 × 87 色彩矩陣逐格生成，不載入整張地圖 PNG。
- 瀏覽器不使用 `localStorage`；Supabase 訪客登入憑證保存在第一方 Cookie，角色與世界資料一律存在雲端。

## Supabase 一次性設定

1. 在 Supabase 建立專案。
2. Authentication → Sign In / Providers，啟用 Anonymous sign-ins。
3. SQL Editor 執行 `supabase/schema.sql`，建立單一共同世界資料表與 RLS 政策。
4. Project Settings → API，取得 Project URL 與 anon/publishable key。
5. 到 GitHub Repository → Settings → Secrets and variables → Actions → New repository secret，新增：
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. 推送到 `main`，GitHub Actions 即會建置並部署。

只可以在前端使用 anon/publishable key；不要把 service_role / secret key 放進前端或 GitHub Pages。

## 遊戲操作

- 玩家第一次進入會自動登入匿名身份，自動建立或載入自己的角色，並進入固定代碼 `KMT-WORLD`。
- 全體玩家共享同一張地圖、世界時間與冒險紀錄。
- 玩家可在角色卡修改自己的角色、能力、裝備、背包與銀幣。
- 點擊地圖像素方塊即可移動；所有旅人的位置即時同步。
- 所有人都可推進共同世界時段。
- 骰子、戰鬥紀錄、市集購買及在線狀態均同步至同一世界。

## 原始工作簿

`source/凱麥特大陸.xlsx` 保存原始 Excel；`public/game-data.json` 保存裝備、物品、角色欄位、行動表與戰鬥規則；`public/map-pixels.json` 保存主地圖的像素色彩矩陣。
