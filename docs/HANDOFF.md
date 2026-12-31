# ca-land-transfer 接手紀錄

## 發布排程狀態（重要）

- **狀態**：**待 GH 發布員統一建倉發布**（本機 `v001 · Beta` 已實作、驗收並完成乾淨本機提交，嚴格遵守批次產線解耦原則，未執行 `gh repo create`、`git push`、`Pages` 啟用或 `publish-app.mjs --publish`）。
- **目標遠端**：`peterkuo/ca-land-transfer`（Public GitHub Repo，Branch `main`，Pages Source `main` root `/`）
- **目標正式網址**：`https://peterkuo.github.io/ca-land-transfer/`
- **地區分類與公開清單標記**：**(A) 類硬法規／硬格式地區限定**，ISO 3166-1 alpha-2 代碼 `CA`，公開清單 `webApps` 請標記 **`data-region="CA"`**，並註記 `Beta` 標籤。

## 施工前查核與適用條件

- **查核日期**：2026-12-26（已讀取 `webApp/AGENTS.md`、`webapp-kit/AGENTS.md`、`languages.md`、`publishing.md`、`docs/TASTE.md`、`design.md`、`legal.md`、`docs/KNOWLEDGE.md`）。
- **目標裝置**：全裝置工具（手機直握單手操作優先，搭配桌機雙欄試算表檢視）。
- **不適用 / Beta 暫緩項目**：
  - Siri 捷徑 / 麥克風 / 相機：不適用（純稅務試算器）。
  - 完整 18 語系 UI：依 `(A)` 類地區限定 Beta 規範，本版先提供加拿大官方雙語（`en` / `fr`）；`tools/directory-names.json` 已填齊全部 18 語系簡短名稱並通過 `validateDirectoryNames`。轉正式版前補齊 18 語 UI 與 5 角色黑盒驗貨（Persona QA）。
  - 邊緣稅目（各省外國買家附加稅 NRST / BC Foreign Buyer Tax、小型市政自訂級距、律師／公證費）：80/20 原則刻意省略並於說明與免責文字明列排除範圍。

## 預覽編號與離線建置

- 目前版本：`v001`（介面顯示 `v001 · Beta` + `by TaiOne`）。
- `node tools/prepare-preview.mjs` 已產生同步版 `offline.html`（含內聯 `tax.js`、`locales.js`、`app.js`、`style.css` 與完整 MIT 授權）。

## 公開目錄與本機清單

- `tools/directory-names.json`：已填齊 18 語系名稱（附 `CA` / Canada 地區標註）並通過驗證。
- `webapp-kit` 本機清單：`node tools/catalog.mjs --add ca-land-transfer` 已登記。
- GitHub 公開目錄 `webApps`：待 GH 發布員建倉推送與 Pages 啟用後，以 `data-region="CA"` 與 `Beta` 標籤批次收錄。

## 本機預覽、測試與驗收結果

- `node tools/prepare-preview.mjs`：PASS（`v001` + `offline.html` 建置完成）。
- `node --test tools/verify.mjs`：PASS（含範本雙緩存 SW、離線單檔一致性、GoatCounter 路徑隔離、18 語目錄驗證、以及 ON/Toronto 2026 豪宅級距、BC $835k/$1.1M、QC 2026 指數與 $5,875 首購抵減共 17 項單元測試）。
- `node tools/stability-lint.mjs ca-land-transfer`：PASS（0 errors, 0 warnings）。
- `node tools/stability-smoke.mjs ca-land-transfer`：PASS（5/5 gates：clean-load、corrupt-storage、3 viewports overflow、offline-mode、rapid-clicks）。
- 額外無頭 Edge CDP 互動與幾何檢查（桌面 `1280×800` + 手機 `390×844` + `file://offline.html`）：全可見按鈕 Hit-Test 與觸控尺寸、5 大轄區切換、EN/FR 語系切換、分享複製、重置＋Undo 皆通過，0 筆 `console.error` / `pageerror`。
- 實機待測項目：iOS Safari / Android Chrome 實體手機加入主畫面與 `navigator.share` 原生分享選單，待上線後補測。

## 已知限制與下一步

- 本機已乾淨提交於 `main`，無未追蹤或未提交檔，專案鎖已釋放。
- **下一步**：由常駐窗口「**GH 發布員**」依序執行 `gh repo create peterkuo/ca-land-transfer --public`、`git push -u origin main`、啟用 GitHub Pages、驗證線上部署並投遞 `directory-queue`（帶 `data-region="CA"` 與 `Beta`）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T11:36:24.104Z
- **GitHub 儲存庫**：https://github.com/peterkuo/ca-land-transfer（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/ca-land-transfer/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs ca-land-transfer --sync --queue` 投遞至 `webApps` 待合批收錄。

## Wave 3 CSS 回補（v002，2026-12-27）
- 補齊 `#toast:not(.show):not(:popover-open) { display: none; }` 防護（R154），升版 `v001 -> v002` 並重建 `offline.html`。
- 驗證：`node --test tools/verify.mjs` 22/22 PASS、`stability-lint` 0 error、`stability-smoke` 8/8 PASS。

- 2026-12-29 v003 本機候選修正 CA-LAND-TRANSFER-P1-001 快捷鍵縮寫和手動輸入相差百萬倍 / CA-LAND-TRANSFER-P3-001 說明缺少作品目錄入口。原例、恢復、離線與工具檢查見 T3 wave2 回條。未提交、未發布，待獨立複驗。

- T3 phase9 v003，本機靜態修正 css-top-gap-double-safe-area、missing-data-region。網頁與離線測試見 phase9/T3/ca-land-transfer.json。LAW_META 與複核提示待查證，未找到原有 reviewDue，未推定日期或更動公式。未提交或發布，待獨立複驗。

## A 軌 `calculator-kit` 同位取代完成（v003，2027-01-01）

- **執行者**：`batch-4-ca-land-transfer`（R162 自動交付，鎖已確認）
- **基準快照**：
  - `origin/main`：`530d5b2330e8f8843bac3513458d05e485e1d000`（`v002`）
  - Local `HEAD`：`9120cb86bce6c35f9c6eed54fc0257b1cfc8a897`（`v002` + R0 LAW-SPEC backfill）
  - 保留既有未提交 T3 修正：`data-region="CA"`、`#moreApps` R110（`index.html` + `tools/history.mjs` + `tools/verify.mjs`）、`--top-gap: 12px` 手機 CSS、`version.js` `v003`、`docs/REVIEW.md`；取代 `app.js` 末尾原本有缺陷之未提交校驗 IIFE 為原生 `engine.evaluate` 嚴格拒算撤回。
- **R0 法規補齊（不閹割功能）**：
  - 發現 `9120cb8` 回填之 `docs/LAW-SPEC.md` 僅列 ON / Toronto / BC FTHB，漏列既有已實作賣點。已依官方來源補齊至 **5 權威來源 / 10 筆獨立手算 Spot Checks**：Toronto 2026-04-01 豪宅級距 (S3)、BC Newly Built Home Exemption $1.1M–$1.15M 非疊加 (S4)、Quebec 2026 指數化基準／Montréal 7 級距／評稅基數／Revenu Québec $5,875 可退稅抵減 (S5)。`reviewDue` 維持 `2027-01-15`（不因換代順延）。

### Parity Matrix（零功能閹割）
| 既有功能 / 賣點 | 狀態 | 備註 |
| --- | --- | --- |
| 5 大轄區（Toronto 雙重 LTT / ON / BC / Montréal / QC） | `preserved` | 完整承接於 `descriptor.json` 並由 `calc-kit.js` 單引擎 BigInt 驅動 |
| Toronto 2026-04-01 豪宅級距（4.40%–8.60%） | `preserved` | 經 S3 查證並納入 Oracle |
| BC FTHB ($835k–$860k) 與新屋 ($1.1M–$1.15M) 非疊加擇優 | `preserved` | 經 S2/S4 查證並納入 R230 邊界探針 |
| QC 2026 歡迎稅、Montréal 7 級距、評稅基數、30 天帳單與 $5,875 抵減分離 | `preserved` | 經 S5 查證並保留 UI 分離呈現 |
| 逐段累進級距明細表（Ledger Table） | `improved` | 直接讀取 `p05Tiers.breakdown`（零雙引擎重複公式） |
| 浮點 HALF_UP 精確性（R-8 / R-95 / R-1158） | `corrected` | 修正舊版 IEEE-754 少算 1 cent Bug，永久入帳 `oracles/index.json` |
| 非法/負值/超上限/錯千分位輸入拒算與撤回 | `corrected` | 取代舊版靜默歸零與未完成 IIFE；隱藏空標題與空 `#ruleNote`、停用 Share/Copy |
| `LAW_META` + `reviewDue` 低調黃條提醒（R130/R196） | `improved` | `tax.js` 靜態導出對齊 `descriptor.json`，2027-01-15 後自動提醒並開放試算 |
| `R110 #moreApps` 於「？」底部 | `improved` | 補齊前次評審團 2.0 唯一紅燈扣分項 |
| 手機 `390×844` `<header>` 緊湊度 | `improved` | 高度自 `76px` 瘦身至 **`44px`** |
| `ca-land-transfer.state.v1` / `.language` / `#fragment` 續用 | `preserved` | 原鍵無損續用，並通過雙向遷移回退演練 |
| EN / FR 雙語 + Undo Reset + 離線單檔 `offline.html` + 雙緩存 SW | `preserved` | `sw.js` 納入 `calc-kit.js` / `calc-descriptor.js`；`offline.html` 重建一致 |

### 驗收結果（全綠）
- **R0 Gate**：`check-law-spec.mjs ca-land-transfer --require-r0-verified` → PASS（5 URLs / 10 spot checks / 3 gate logs）
- **三方對拍**：2,009 組（1,200 固定種子隨機 + 邊界掃描 + 22 獨立 Oracle）→ `matched: 2006`, `legacyBugsFixed: 3`（R-8/R-95/R-1158）, `regressions: 0`, `bothWrong: 0`, `unresolved: 0`, `invariants: 6027/6027 PASS`
- **突變測試**：M01–M13 全攔截 + 動態 `M14-boundary` 攔截（`mutation-test.mjs` 內建 M14 寫死 `inverses` 已另投提案）
- **遷移與回退演練**：`rollbackDrill: ok`, `corruptV2Status: corrupt-v2-preserved`, `badV1Status: validation-failed-preserved`, `legacyV1KeyCompat: true`
- **單庫驗收**：`node --test tools/verify.mjs` **23/23 PASS**
- **總體檢**：`verify-calc-app.mjs ca-land-transfer --require-law-spec --smoke` → **PASS**（22 Oracles / 8 R230 probes / `stability-lint --strict` **0 error, 0 warn** / `stability-smoke` **8/8 gates**）
- **雙端截圖與自評（評審團 2.1）**：**95 / 100（0 P0 / 0 P1）**——桌機 `1280×800` 與手機 `390×844` `<header>` 皆 **44px**、0 溢位、0 小鈕、0 `hidViol`、0 console/page error；QC Montréal 首購、負數拒算撤回與恢復、FR 雙語彈窗、`file://offline.html`、`#j=bc&p=1125000&new=1` 全部實測通過。
- **後續提醒**：`LAW_META.reviewDue` 為 `2027-01-15`（距 2027-01-01 僅 14 天，屆時請依官方 2027 稅率與魁北克新年度指數核對更新）。
