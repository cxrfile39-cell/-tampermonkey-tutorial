// 加到主畫面：註冊離線功能、顯示安裝按鈕與各平台的安裝說明
(function () {
  'use strict';

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) {
    navigator.serviceWorker.register('sw.js').catch((err) => console.warn('離線功能註冊失敗', err));
  }

  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (standalone) return;                                   // 已經是從主畫面打開的，不用再顯示按鈕

  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isIOSNotSafari = isIOS && /CriOS|FxiOS|EdgiOS|Line\/|FBAN|FBAV|Instagram/.test(ua);
  const isAndroid = /Android/.test(ua);
  const isSafariMac = !isIOS && /Safari/.test(ua) && !/Chrome|Chromium|Edg\//.test(ua);
  let deferred = null;

  const css = document.createElement('style');
  css.textContent = `
    .a2hs-btn{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:50;
      display:flex;align-items:center;gap:8px;min-height:48px;padding:0 18px 0 14px;border-radius:99px;border:2px solid #0b0b0b;
      background:#b8f5d0;color:#0b0b0b;font:700 15px Inter,"Noto Sans TC",system-ui,sans-serif;box-shadow:4px 4px 0 #0b0b0b;cursor:pointer}
    .a2hs-btn svg{width:22px;height:22px;flex:none}
    .a2hs-btn:focus-visible,.a2hs-dlg button:focus-visible{outline:3px solid #0b0b0b;outline-offset:3px}
    .a2hs-x{position:fixed;right:max(10px,env(safe-area-inset-right));bottom:calc(max(16px,env(safe-area-inset-bottom)) + 40px);z-index:51;
      width:28px;height:28px;border-radius:50%;border:2px solid #0b0b0b;background:#fff;color:#0b0b0b;font:700 14px/1 system-ui;cursor:pointer}
    .a2hs-bg{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;padding:16px}
    .a2hs-bg.has-arrow{padding-bottom:52px}
    @media(min-width:640px){.a2hs-bg{align-items:center}}
    .a2hs-dlg{width:min(440px,100%);max-height:90vh;overflow:auto;background:#fff;color:#0b0b0b;border:2px solid #0b0b0b;border-radius:16px;
      box-shadow:6px 6px 0 #0b0b0b;padding:20px;font:16px/1.6 Inter,"Noto Sans TC",system-ui,sans-serif}
    .a2hs-dlg h2{margin:0 0 4px;font:700 22px/1.25 "Space Grotesk","Noto Sans TC",sans-serif;letter-spacing:-.02em}
    .a2hs-dlg .sub{margin:0 0 12px;color:#4a524e;font-size:14.5px}
    .a2hs-dlg ol{margin:0;padding:0;list-style:none;counter-reset:s}
    .a2hs-dlg li{counter-increment:s;display:grid;grid-template-columns:32px minmax(0,1fr);gap:10px;align-items:start;padding:8px 0;border-top:1px solid #e3e7e5}
    .a2hs-dlg li::before{content:counter(s);width:28px;height:28px;border-radius:50%;background:#0b0b0b;color:#b8f5d0;display:grid;place-items:center;font-weight:700;font-size:14px}
    .a2hs-dlg kbd{display:inline-flex;align-items:center;gap:4px;padding:1px 8px;border:1.5px solid #0b0b0b;border-radius:6px;font:600 14px Inter,"Noto Sans TC",sans-serif;background:#f3f5f4;white-space:nowrap}
    .a2hs-dlg kbd svg{width:16px;height:16px}
    .a2hs-dlg .warn{margin:12px 0 0;padding:10px 12px;border-radius:10px;background:#fff4cc;font-size:14.5px}
    .a2hs-dlg .row{display:flex;gap:10px;margin-top:16px}
    .a2hs-dlg .row button{flex:1;min-height:46px;border-radius:10px;border:2px solid #0b0b0b;font:700 15px Inter,"Noto Sans TC",sans-serif;cursor:pointer}
    .a2hs-dlg .ok{background:#0b0b0b;color:#b8f5d0}.a2hs-dlg .copylink{background:#fff;color:#0b0b0b}
    .a2hs-arrow{position:fixed;left:50%;bottom:6px;transform:translateX(-50%);z-index:61;color:#fff;font:700 15px "Noto Sans TC",sans-serif;text-align:center;animation:a2hsb 1.2s ease-in-out infinite}
    @keyframes a2hsb{50%{transform:translate(-50%,-8px)}}
    @media (prefers-reduced-motion:reduce){.a2hs-arrow{animation:none}}
  `;
  document.head.append(css);

  const ICON_ADD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="3"/><path d="M12 8v6M9 11h6"/></svg>';
  const ICON_SHARE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8"/></svg>';
  const ICON_PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
  const ICON_DOTS = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';

  let hidden = false;
  try { hidden = sessionStorage.getItem('a2hs-hide') === '1'; } catch (e) {}

  const btn = document.createElement('button');
  btn.className = 'a2hs-btn';
  btn.type = 'button';
  btn.innerHTML = ICON_ADD + '<span>加到主畫面</span>';
  const close = document.createElement('button');
  close.className = 'a2hs-x';
  close.type = 'button';
  close.setAttribute('aria-label', '隱藏「加到主畫面」按鈕');
  close.textContent = '×';
  if (!hidden) document.body.append(btn, close);

  close.addEventListener('click', () => {
    btn.remove(); close.remove();
    try { sessionStorage.setItem('a2hs-hide', '1'); } catch (e) {}
  });

  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; });
  window.addEventListener('appinstalled', () => { btn.remove(); close.remove(); deferred = null; });

  function steps() {
    if (isIOSNotSafari) return {
      title: '請改用 Safari 打開',
      sub: 'iPhone／iPad 只有 Safari 能把網頁加到主畫面（iOS 16.4 以上的 Chrome 也可以，用右上角的分享鈕）。',
      list: ['按下面的按鈕複製網址', '打開 <kbd>Safari</kbd>，貼上網址前往', '照著 Safari 的步驟加到主畫面'],
      copy: true
    };
    if (isIOS) return {
      title: '加到 iPhone／iPad 主畫面',
      sub: '加入後會有自己的圖示，打開時是全螢幕，沒網路也能看。',
      list: ['按 Safari 下方（iPad 在右上方）的 <kbd>' + ICON_SHARE + '分享</kbd>',
             '往下滑，選 <kbd>' + ICON_PLUS + '加入主畫面</kbd>',
             '名稱可以自己改，按右上角 <kbd>新增</kbd>'],
      arrow: true
    };
    if (isAndroid) return {
      title: '加到 Android 主畫面',
      sub: '加入後會有自己的圖示，打開時是全螢幕，沒網路也能看。',
      list: ['按 Chrome 右上角 <kbd>' + ICON_DOTS + '</kbd>',
             '選 <kbd>加到主畫面</kbd> 或 <kbd>安裝應用程式</kbd>',
             '按 <kbd>安裝</kbd> 或 <kbd>新增</kbd>'],
      copy: true
    };
    if (isSafariMac) return {
      title: '加到 Mac 的 Dock',
      sub: '需要 macOS Sonoma 以上。加入後會像一般 App 一樣出現在 Dock 和啟動台。',
      list: ['點選單列的 <kbd>檔案</kbd>', '選 <kbd>加入 Dock</kbd>', '按 <kbd>加入</kbd>']
    };
    return {
      title: '安裝成電腦上的 App',
      sub: '安裝後會有自己的視窗與圖示，沒網路也能看。',
      list: ['Chrome／Edge：點網址列右側的 <kbd>' + ICON_ADD + '安裝</kbd> 圖示', '或打開右上角選單 <kbd>' + ICON_DOTS + '</kbd> → <kbd>投放、儲存與分享</kbd> → <kbd>安裝網頁</kbd>', '按 <kbd>安裝</kbd>'],
      warn: 'Firefox 電腦版不支援安裝網頁，請改用 Chrome 或 Edge，或直接加入書籤。'
    };
  }

  function showGuide() {
    const s = steps();
    const bg = document.createElement('div');
    bg.className = 'a2hs-bg' + (s.arrow && !/iPad/.test(ua) ? ' has-arrow' : '');
    bg.innerHTML = `<div class="a2hs-dlg" role="dialog" aria-modal="true" aria-labelledby="a2hs-t">
      <h2 id="a2hs-t">${s.title}</h2><p class="sub">${s.sub}</p>
      <ol>${s.list.map((x) => '<li><span>' + x + '</span></li>').join('')}</ol>
      ${s.warn ? '<p class="warn">' + s.warn + '</p>' : ''}
      <div class="row">${s.copy ? '<button class="copylink" type="button">複製網址</button>' : ''}<button class="ok" type="button">知道了</button></div>
    </div>${s.arrow && !/iPad/.test(ua) ? '<div class="a2hs-arrow">分享按鈕在下方 ↓</div>' : ''}`;
    document.body.append(bg);
    const ok = bg.querySelector('.ok');
    ok.focus();
    const done = () => { bg.remove(); btn.focus(); document.removeEventListener('keydown', esc); };
    const esc = (e) => { if (e.key === 'Escape') done(); };
    document.addEventListener('keydown', esc);
    ok.addEventListener('click', done);
    bg.addEventListener('click', (e) => { if (e.target === bg) done(); });
    const cp = bg.querySelector('.copylink');
    if (cp) cp.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(location.href.split('#')[0]); cp.textContent = '已複製 ✓'; }
      catch (e) { cp.textContent = location.href.split('#')[0]; }
    });
  }

  btn.addEventListener('click', async () => {
    if (deferred) {                                         // Chrome／Edge／Android：直接跳出系統安裝視窗
      deferred.prompt();
      const choice = await deferred.userChoice;
      deferred = null;
      if (choice.outcome === 'accepted') { btn.remove(); close.remove(); }
      return;
    }
    showGuide();                                            // iPhone、Safari 等：顯示圖解步驟
  });
})();
