# 超鏈理論Ⅰ V0.2.16

FF14 萬魔殿零式十二層 P1 超鏈理論Ⅰ互動練習器。

## GitHub Pages 部署

1. 解壓縮本 ZIP。
2. 在 GitHub 建立公開 repository（例如 `Superchain-I`）。
3. 將解壓後的檔案與 `assets` 資料夾上傳至 repository 根目錄，不要上傳外層 ZIP 或額外包一層資料夾。
4. 在 Settings → Pages，Source 選擇 Deploy from a branch。
5. Branch 選擇 main，資料夾選擇 / (root)，按 Save。
6. 部署成功後，從 Pages 頁面取得網站網址。

預設網址格式：`https://<GitHub帳號>.github.io/<repository名稱>/`

## 操作

- WASD 移動，Space 暫停／繼續，R 重試同組。
- 開始練習重新出題；重試同組保留原題。
- 練習、實戰、自動模式皆可使用。
- 支援攻擊範圍及其他人 Buff 顯示開關。

## 檔案

- `index.html`：完整網站，包含 CSS、JavaScript 和內嵌 Buff 素材，可離線執行。
- `assets/buffs/`：七個原始 Buff PNG，保留供後續維護。
- `.nojekyll`：讓 GitHub Pages 直接發布靜態檔案。
- `README.md`：部署及操作說明。

## 版本說明

沿用 V0.2.16。天火半徑為場地邊長 15%；黑白塔位置及踩塔點隨機化；踩塔者於塔生成後追蹤實際座標。時間軸與部分機制參數仍為試玩版設定，尚未完整校準。
