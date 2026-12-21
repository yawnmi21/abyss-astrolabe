# 深淵星盤

放置型倖存者遊戲。英雄固定在畫面中央，升級只拿天賦點，照預排路線自動點天賦樹。

Vite + 原生 JavaScript（ES modules）。推上 `main` 後 GitHub Actions 會跑測試、建置並部署到 GitHub Pages。

## 在 iPhone 上玩
1. 開 https://yawnmi21.github.io/abyss-astrolabe/
2. Safari 打開網址 → 分享 → **加入主畫面**，就會以全螢幕 App 方式執行，離線也能開。

## 開發
```
npm install
npm run dev      # 開發伺服器（--host：同 Wi-Fi 的 iPhone 也能開）
npm test         # 無畫面模擬測試（平衡驗收）
npm run build    # 輸出到 dist/
```
- `src/`：`tree.js` 天賦樹產生、`game.js` 戰鬥與數值、`skills.js` 技能/英雄/局外資料、`ui/` 各分頁。
- `art/`：Codex 繪製的 SVG，建置時自動打包。
- 存檔在 localStorage（key `abyss-astro-p1`）。
