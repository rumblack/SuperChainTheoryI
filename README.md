# 超鏈理論Ⅰ V0.3.0

以 V0.2.16 為基礎的介面及程式結構重構版本。遊戲機制不變。

## GitHub Pages
將 ZIP 解壓後，將 index.html、styles.css、js/、assets/、.nojekyll、README.md 放至 repository 根目錄。Settings → Pages → Deploy from a branch → main / (root) → Save。
所有素材使用相對路徑，不需要安裝套件、資料庫或建置流程。

## 操作
WASD / 方向鍵移動，Space 暫停，R 重試同組；開始練習重新出題。支援滑鼠及觸控。觸控方向鍵僅在粗略指標裝置上顯示。

## 程式分工
- config.js：主要時間軸、場地、傷害範圍、移動速度及天火安全參數
- state.js：共用狀態
- mechanics.js：隨機題目與機制判定
- npc.js：NPC 跑位、塔及天火規劃
- arena.js：Canvas 繪圖
- buffs.js：原始 Buff 素材與狀態
- ui.js：HUD、進度、小隊及紀錄
- movement.js：移動、輸入及主循環
- main.js：初始化、控制與事件綁定

各腳本使用傳統 script 並依 index.html 的固定順序載入，支援靜態網站部署。NPC 細部搜尋權重仍保留於 npc.js，避免在重構時改變行為。

## 測試
64 組固定亂數種子，八種職能，自動模式完整時間軸；每 0.1 秒比較一次基準與新版，共 17,920 個狀態快照完全一致。另通過手動移動、暫停、重試、重新出題、HUD、顯示開關、紀錄篩選及七個素材完整性檢查。上述為 Node VM 程式回歸測試。
測試環境 Chromium 禁止 file:// 與本機 HTTP 網頁導覽，故未完成真實瀏覽器視覺、觸控及線上部署驗證。
時間軸及部分機制參數仍沿用 V0.2.16 試玩設定，未重新校準或修正既有判定問題。
