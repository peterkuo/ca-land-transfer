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
