// ==UserScript==
// @name         練習場強化包
// @namespace    https://github.com/cxrfile39-cell
// @version      1.0.0
// @description  教學練習場：隱藏廣告、加上收藏按鈕、自動展開文章、按 E 全部展開
// @author       cxrfile39-cell
// @match        https://cxrfile39-cell.github.io/-tampermonkey-tutorial/*
// @run-at       document-idle
// @noframes
// @grant        GM_addStyle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @updateURL    https://raw.githubusercontent.com/cxrfile39-cell/-tampermonkey-tutorial/main/practice.user.js
// @downloadURL  https://raw.githubusercontent.com/cxrfile39-cell/-tampermonkey-tutorial/main/practice.user.js
// ==/UserScript==

(function () {
  'use strict';

  // 0. 工具：等某個元素出現在頁面上（網頁內容常常是晚一點才載入的）
  function waitFor(selector, timeout = 10000) {
    return new Promise((resolve, reject) => {
      const found = document.querySelector(selector);
      if (found) return resolve(found);
      const obs = new MutationObserver(() => {
        const el = document.querySelector(selector);
        if (el) { obs.disconnect(); resolve(el); }
      });
      obs.observe(document.documentElement, { childList: true, subtree: true });
      setTimeout(() => { obs.disconnect(); reject(new Error('找不到 ' + selector)); }, timeout);
    });
  }

  // 1. 用 CSS 隱藏廣告、替自己的按鈕加樣式（class 都加上 tmx- 前綴，避免和網站撞名）
  GM_addStyle(`
    #practice .ad-banner { display: none !important; }
    .tmx-star { margin-left: 8px; border: 1.5px solid currentColor; border-radius: 99px;
      background: none; color: inherit; padding: 2px 10px; cursor: pointer;
      font: inherit; font-size: 13px; vertical-align: middle; }
    .tmx-star.on { background: #b8f5d0; color: #0b0b0b; }
    .tmx-count { margin-left: auto; font-weight: 600; font-size: 14px; }
  `);

  // 2. 讀取儲存的資料（重開瀏覽器也還在）
  const saved = new Set(GM_getValue('stars', []));
  const autoExpand = GM_getValue('autoExpand', true);

  // 3. 在 Tampermonkey 選單加一個設定開關
  GM_registerMenuCommand((autoExpand ? '關閉' : '開啟') + '自動展開文章', () => {
    GM_setValue('autoExpand', !autoExpand);
    location.reload();
  });

  let counter = null;
  function updateCount() {
    if (counter) counter.textContent = '已收藏 ' + saved.size + ' 篇';
  }

  // 4. 幫每一篇文章加上收藏按鈕
  function enhance(post) {
    if (post.dataset.tmx) return;          // 處理過就跳過，避免重複加按鈕
    post.dataset.tmx = '1';
    const id = post.dataset.id;
    const btn = document.createElement('button');
    btn.className = 'tmx-star';
    const paint = () => {
      const on = saved.has(id);
      btn.classList.toggle('on', on);
      btn.textContent = on ? '★ 已收藏' : '☆ 收藏';
    };
    btn.addEventListener('click', () => {
      if (saved.has(id)) saved.delete(id); else saved.add(id);
      GM_setValue('stars', [...saved]);
      paint();
      updateCount();
    });
    paint();
    post.querySelector('.post-title').append(btn);
    if (autoExpand && !post.classList.contains('open')) post.querySelector('.more')?.click();
  }

  // 5. 等文章載入後開始處理，之後新載入的文章也要處理
  waitFor('#practice .post').then(() => {
    counter = document.createElement('span');
    counter.className = 'tmx-count';
    document.querySelector('#practice .site-toolbar').append(counter);
    updateCount();
    const all = () => document.querySelectorAll('#practice .post').forEach(enhance);
    all();
    const feedObserver = new MutationObserver(all);
    feedObserver.observe(document.querySelector('#practice .feed'), { childList: true });
  }).catch(console.warn);

  // 6. 快捷鍵：按 E 把所有文章展開（在輸入框打字時不觸發）
  document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() !== 'e') return;
    if (e.target.closest('input, textarea, [contenteditable]')) return;
    document.querySelectorAll('#practice .post:not(.open) .more').forEach((b) => b.click());
  });
})();
