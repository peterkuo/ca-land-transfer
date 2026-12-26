# ca-land-transfer 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes ca-land-transfer`，核對收件匣和適用範圍。無可靠基準時重讀完整原文。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（**必先完整讀完第一層「願景／憲法／真人原話」與第二層「給人看的技術真相」，絕不擅改真人原話與憲法**）、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。保留既有修改。討論定案、出現隱性技術取捨、解坑或換題時依共用庫 `docs/KNOWLEDGE.md` 自動記錄重點並定期壓縮；使用者說「`收尾`」時依共用庫標準收尾 SOP 一次完成交接、知識更新、未提交盤點、釋鎖與共通規範建議。新偏好依共用流程維護，不在多個專案重複改寫。
- 只有本產品負責窗口可依授權改本產品。直接討論、指定文件化、疑慮、取捨與回顧依共用庫的私人工作紀錄規範辦理。先累積的事項待確認後才施工。跨案問題回報，不代改其他 App。
- 每次修改後，第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置單檔，再跑 `node --test tools/verify.mjs`、共用庫 `stability-lint.mjs ca-land-transfer` 與 `stability-smoke.mjs ca-land-transfer`，確認離線檔與來源同步。
- 禁止未經授權執行 `gh repo create`、`git push` 或 `publish-app.mjs --publish`；多 App 產線下完成本機驗收、登記 `catalog.mjs` 與乾淨提交後，交由常駐「GH 發布員」單線排隊建倉發布。

## 本專案特有規範與地區限定標記

- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，地區代碼（ISO 3166-1 alpha-2）：`CA`，公開清單 `webApps` 必須標記 **`data-region="CA"`**。
- **Beta 期語系例外**：依 `webapp-kit/languages.md` (A) 類規則與專案授權，`v001 · Beta` 階段介面僅提供目標地區官方雙語：**加拿大英文（`en`）與加拿大法文（`fr`）**，免硬翻 18 語 UI；但公開目錄 `tools/directory-names.json` 仍維持**完整 18 語系**簡短名稱（並註明加拿大地區），且轉正式版（移除 `Beta` 標記）前須補齊 18 語 UI 並通過 5 角色黑盒驗貨（Persona QA）。
- **核心計算範圍（2026 年度常數）**：
  - Ontario Provincial LTT + City of Toronto Municipal LTT（含 2026-04-01 起生效之 >$3M 累進豪宅級距與 FTHB 最高 $4,000 + $4,475 = $8,475 退稅）。
  - British Columbia PTT（含 $835k–$860k FTHB 減免遞減與 $1.1M–$1.15M 新建住宅免稅）。
  - Quebec Welcome Tax（2026 年指數化基準與 Montréal 2026 市級 7 級距、比較係數調整後評稅基數欄位、以及 2026-01-01 起生效之 Revenu Québec 最高 $5,875 首購可退稅抵減）。
- **法規免責要求**：結果區與「？」說明頁須常駐標示「僅供本機試算參考，非正式法律／稅務意見」及依據年份。
