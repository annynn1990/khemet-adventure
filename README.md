# 凱麥特大陸｜單一共同世界多人 TRPG

GitHub Pages 是玩家使用的網站網址；Supabase 負責帳號識別、雲端 Postgres、角色保存與多人即時同步。所有玩家進入同一個固定世界，不建立房間、不輸入代碼、不需要主持人開局。

## 架構

- 網站：GitHub Pages（`https://annynn1990.github.io/khemet-adventure/`）
- 前端：React 19 + Vite
- 雲端資料：Supabase Postgres
- 身分：Supabase Auth（玩家 ID + 自訂密碼）
- 多人同步：Supabase Realtime（Postgres Changes + Presence）
- 地圖：由 `public/map-pixels.json` 的 43 × 87 色彩矩陣逐格生成，不載入整張地圖 PNG。
- 瀏覽器不使用 `localStorage`；Supabase Auth 工作階段保存在第一方 Cookie，角色與世界資料一律存在雲端。

## Supabase 一次性設定

1. 在 Supabase 建立專案。
2. Authentication → Sign In / Providers → Email，關閉「Confirm email」。本遊戲以玩家 ID 產生 `玩家ID@example.com` 作為 Supabase Auth 內部識別，不要求玩家提供真實信箱；`example.com` 是 IANA 保留的文件示例網域，不可用來收信。請務必關閉確認信，否則玩家無法完成註冊。
3. SQL Editor 執行 `supabase/schema.sql`，建立單一共同世界資料表與 RLS 政策。
4. Project Settings → API，取得 Project URL 與 publishable key。
5. 到 GitHub Repository → Settings → Secrets and variables → Actions → New repository secret，新增：
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. 推送到 `main`，GitHub Actions 即會建置並部署。

只可以在前端使用 anon/publishable key；不要把 service_role / secret key 放進前端或 GitHub Pages。

## 遊戲操作

- 玩家先以玩家 ID、暱稱及自訂密碼註冊；登入使用玩家 ID 與密碼。玩家 ID 轉換為唯一的虛擬 Email，由 Supabase Auth 保證唯一性。
- 註冊成功後會自動登入，建立或載入自己的角色，並進入固定代碼 `KMT-WORLD`。
- 玩家必須自行保管密碼；因為使用虛擬 Email，不提供 Email 驗證或 Email 密碼找回。
- 全體玩家共享同一張地圖、世界時間與冒險紀錄。
- 玩家可在角色卡修改自己的角色、能力、裝備、背包與銀幣。
- 點擊地圖像素方塊即可移動；所有旅人的位置即時同步。
- 所有人都可推進共同世界時段。
- 骰子、戰鬥紀錄、市集購買及在線狀態均同步至同一世界。

## 原始工作簿

`source/凱麥特大陸.xlsx` 保存原始 Excel；`public/game-data.json` 保存裝備、物品、角色欄位、行動表與戰鬥規則；`public/map-pixels.json` 保存主地圖的像素色彩矩陣。
