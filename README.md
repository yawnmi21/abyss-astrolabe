# 深淵星盤

放置型倖存者遊戲。英雄固定在畫面中央，升級只拿天賦點，照預排路線自動點天賦樹。

單一檔案 `index.html`，不需要建置。

## 在 iPhone 上玩
1. 用 GitHub Pages 開啟（Settings → Pages → Branch: `main` / root）。
2. Safari 打開網址 → 分享 → **加入主畫面**，就會以全螢幕 App 方式執行，離線也能開。

## 開發
- 改了 `art/` 裡的 SVG 後執行 `python art/embed.py`，把圖示重新嵌入 `index.html`。
- 存檔在瀏覽器 localStorage（key `abyss-astro-p1`）。
