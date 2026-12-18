# 凱麥特大陸｜多人線上 TRPG

依照原始工作簿《凱麥特大陸.xlsx》製作的多人線上 TRPG Git 專案。專案保留原始工作簿、主地圖圖檔、角色卡欄位與預填值、完整裝備／物品目錄、行動與商人刷新表、戰鬥流程。

## 專案內容

- `src/`：React + Vite 網頁遊戲介面與 Supabase 連線。
- `public/khemet-map.png`：由「主地圖」工作表輸出的地圖圖檔，保留地形色塊、道路／水系線條與地圖標記。
- `public/game-data.json`：從原始工作簿擷取的完整遊戲資料，包含 43×87 可移動地圖色彩矩陣與調色盤、50 個角色卡欄位、B／C 兩欄預填值、29 項裝備、32 項雜物、行動表、商人刷新數量及 5 條戰鬥規則；並保存「角色卡」及「遊戲表」的原始儲存格值。
- `source/凱麥特大陸.xlsx`：使用者提供的原始 Excel 工作簿，保留在 Repository 中供後續核對。
- `supabase/schema.sql`：雲端 Postgres 資料表、RLS 存取政策與 Realtime publication。
- `.github/workflows/pages.yml`：GitHub Pages 自動部署流程。

## 本機啟動

需要 Node.js 20+。

```bash
npm install
cp .env.example .env
```

在 `.env` 填入 Supabase 專案資料：

```env
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

接著啟動：

```bash
npm run dev
```

## 建立雲端多人資料庫

1. 到 [Supabase](https://supabase.com/) 建立一個專案。
2. 在 Supabase Dashboard 的 Authentication 設定中啟用 Anonymous sign-ins（匿名登入）。此專案以匿名身份讓玩家快速加入房間，不要求先註冊帳號。
3. 到 SQL Editor，執行 `supabase/schema.sql`。
4. 到 Project Settings → API，複製 Project URL 與 anon/public key，填入 `.env`。
5. 重新啟動 Vite。建立房間後，玩家可用房間代碼加入。

**重要：** 只能在前端使用 Supabase `anon` / publishable key；絕對不要把 `service_role` key 放入 `.env`、GitHub Secrets 的 `VITE_` 變數、前端程式或 Git 版本庫。資料表透過 RLS 限制玩家只可修改自己的角色卡，房間主持人才可推進行動時段。

## GitHub Pages 部署

此 Repository 名稱為 `khemet-adventure`，`vite.config.js` 已設定正式站點路徑 `/khemet-adventure/`。

1. 在 Repository → Settings → Secrets and variables → Actions，新增：
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
2. 在 Repository → Settings → Pages，將 Build and deployment source 設為 **GitHub Actions**。
3. 推送到 `main` 後，Actions 會自動建置並部署網站。

## 原始試算表資料

原始工作簿包含三張工作表：

### 「主地圖」

- 工作表範圍：`A1:AQ90`，共 43 欄 × 90 列。
- 第 88–90 列為地塊種類圖例；網頁角色移動範圍為第 1–87 列，共 43 × 87 格。
- `public/game-data.json` 亦保留 A1:AQ87 的 43×87 色彩矩陣與調色盤編碼，可供後續地塊判定／地圖編輯功能使用。
- 原始地圖圖檔位於 `public/khemet-map.png`，原始 Excel 仍保存在 `source/凱麥特大陸.xlsx`。

### 「角色卡」

- 共 50 個有名稱的欄位：玩家名、角色名、性別、年齡、種族、文化、等級、累積經驗、剩餘數值點、血量、防禦、移動、四項能力與鑑定加成、裝備欄、背包 10 格、銀幣、NPC 關係、隨行 NPC，以及 D2／D4／D6／D8／D12／D20。
- 原表 B、C 欄的預填值逐欄保存於 `public/game-data.json` 的 `character_card` 與 `dice_sheet_values`，不將兩欄擅自解讀成相同規則。新角色的初始骰值採用原表 B 欄預填值（D2=1、D4=3、D6=2、D8=2、D12=1、D20=13）；C 欄資料仍完整保留作為原始參照。

### 「遊戲表」

- 行動：上午行動、下午行動、夜晚行動、大行動、休息。
- 商品：29 項裝備及 32 項雜物，均保留原始名稱、代碼、數值字串與價格。
- 商人刷新數量（照原表第 25–29 列）：A = 8、B = 2、C = 1、D = 9、E = 12。
- 戰鬥流程（照原表）：
  1. 敏捷鑑定判斷先攻。
  2. 攻擊 →（所持武器數值 + 力量鑑定加成）× 攻擊次數。
  3. 防禦 → 所受攻擊 - 防禦 = 所受傷害。
  4. 反覆第 2、3 步，直到一方血量歸零，另一方勝。
  5. 若一方使用遠程武器、另一方使用近戰武器，遠程武器方自動先攻，第一回合可連續攻擊兩次。

## 目前版本說明

此為可部署的第一版：房間建立／加入、雲端角色卡、地圖移動、在線狀態、即時冒險紀錄、骰子、市集購買、行動時段與戰鬥紀錄已接入 Supabase。雲端多人功能仍須使用者建立 Supabase 專案並設定上述環境變數。

- 遊戲資料（房間、角色、位置、事件、銀幣與背包）保存在 Supabase 雲端資料庫。
- 多人狀態透過 Supabase Realtime 推送，不使用輪詢。
- 不使用 `localStorage`。瀏覽器只以第一方 Cookie 保存 Supabase 訪客登入憑證；角色、房間、座標、銀幣、背包與冒險紀錄都存於雲端資料庫。
- 原始試算表沒有提供完整的武器字串（例如 `2×6`）計算拆解方式，所以介面保留原始字串，攻擊傷害仍由主持人依原表敘述判定，不自行發明計算規則。
- GitHub Pages 只負責託管前端程式與圖檔；多人雲端資料由 Supabase 提供。

## 技術

- React 19 + Vite
- Supabase Auth（匿名身份）
- Supabase Postgres + Row Level Security
- Supabase Realtime（Postgres Changes + Presence）
- GitHub Actions + GitHub Pages
