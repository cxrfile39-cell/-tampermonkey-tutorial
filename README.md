# Tampermonkey 教學

從零開始學會用 Tampermonkey 幫任何網站加上自己的功能，並透過 GitHub 分享給朋友。

**線上閱讀：** https://cxrfile39-cell.github.io/-tampermonkey-tutorial/

## 頁面

| 頁面 | 內容 |
|---|---|
| [新手教學](https://cxrfile39-cell.github.io/-tampermonkey-tutorial/) | 功能介紹與下載、安裝與權限、第一個腳本、推送 GitHub、發布更新、GitHub Pages、常見問題 |
| [進階教學](https://cxrfile39-cell.github.io/-tampermonkey-tutorial/advanced.html) | 改造別人的網站：找元素、標頭設定、等待載入與單頁應用、六種常見改造、避免衝突、除錯、repo 管理，附練習場 |

## 加到主畫面

這個網站可以安裝成手機或電腦上的 App，有自己的圖示，打開時是全螢幕，沒網路也能看。點頁面右下角的「加到主畫面」按鈕：

- **Android／電腦版 Chrome、Edge：**會直接跳出安裝視窗
- **iPhone／iPad：**照畫面上的步驟，按 Safari 的分享鈕 →「加入主畫面」
- **Mac Safari：**檔案 →「加入 Dock」

## 腳本

| 腳本 | 說明 | 安裝 |
|---|---|---|
| 練習場強化包 | 在進階教學的練習場隱藏廣告、加收藏按鈕、自動展開、按 E 全部展開 | [安裝](https://raw.githubusercontent.com/cxrfile39-cell/-tampermonkey-tutorial/main/practice.user.js) |

安裝前請先裝好 [Tampermonkey](https://www.tampermonkey.net/)，Chrome／Edge 使用者還要在擴充功能設定中打開 Allow User Scripts（[說明](https://www.tampermonkey.net/faq.php?q=Q209)）。

## 參考資料

- [Tampermonkey 官方文件](https://www.tampermonkey.net/documentation.php)：所有標頭與 GM_ 函式的完整說明
- [Chrome：使用者腳本權限的變更](https://developer.chrome.com/blog/chrome-userscript)：Chrome 138 起改成每個擴充功能各自的 Allow User Scripts 開關
- [MDN：MutationObserver](https://developer.mozilla.org/en-US/docs/Web/API/MutationObserver)：監看頁面變化，處理晚載入的內容
- [GitHub Pages 快速入門](https://docs.github.com/en/pages/quickstart)：把 repo 發布成公開網站
- [Greasy Fork](https://greasyfork.org/)：最大的使用者腳本平台，可參考也可發布
