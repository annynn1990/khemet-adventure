# 凱麥特大陸｜多人線上 TRPG

依照《凱麥特大陸.xlsx》建立的多人線上 TRPG 專案。工作簿原始資料已整理至 `public/game-data.json`，原始地圖位於 `public/khemet-map.png`。

## 專案內容

- `src/`：React + Vite 遊戲介面及 Supabase 連線。
- `public/game-data.json`：角色卡 50 個欄位、兩欄預填值、29 項裝備、32 項雜物、每日行動、商人刷新及戰鬥規則；亦保存「角色卡」和「遊戲表」原始儲存格內容。
- `public/khemet-map.png`：由原始「主地圖」工作表輸出的地圖。
- `supabase/schema.sql`：雲端 Postgres、RLS 及 Realtime 結構。
- `.github/workflows/pages.yml`：GitHub Pages 工作流程。
- 原始工作簿的工作表範圍：主地圖 A1:AQ90（43×90；可移動範圍 43×87）、角色卡 A1:C55、遊戲表 A1:G42。

## 本機啟動

需要 Node.js 20+。

```bash
npm install
cp .env.example .env
npm run dev
```

在 `.env` 填入：

```env
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

## 雲端多人資料庫

1. 在 Supabase 建立專案並啟用 Authentication 的 Anonymous sign-ins。
2. 在 Supabase SQL Editor 執行 `supabase/schema.sql`。
3. 將 Project URL 與 anon/public key 填入 `.env`，或在 GitHub Actions Secrets 設定 `VITE_SUPABASE_URL`、`VITE_SUPABASE_ANON_KEY`。
4. 不可將 `service_role` key 放到前端、Vite 的 `VITE_` 變數或 Git 版本庫。

## 原表數據

- 角色卡：50 個有名稱欄位；D2、D4、D6、D8、D12、D20 兩欄預填值逐欄保留。
- 裝備：29 項；雜物：32 項。原始武器數值字串（例如 `2×6`）不擅自拆解。
- 商人刷新數量：A=4、B=8、C=1、D=2、E=12。
- 戰鬥：敏捷鑑定判先攻；攻擊按「（所持武器數值＋力量鑑定加成）×攻擊次數」；傷害按「所受攻擊－防禦」；直到一方血量歸零；遠程對近戰時遠程方先攻且首回合可連攻兩次。

## 部署到 GitHub Pages

Repository 名稱是 `khemet-adventure`，`vite.config.js` 已設定路徑 `/khemet-adventure/`。在 Repository Settings → Pages 選 **GitHub Actions**。設定好上述兩個 Actions Secrets 後，推送至 `main` 即會觸發部署。

## 技術

React 19、Vite、Supabase Auth（匿名身份）、Postgres + Row Level Security、Supabase Realtime、GitHub Actions。
