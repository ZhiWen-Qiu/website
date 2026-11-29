// 介面文字（自介內容在 about.md / about.en.md）
const I18N = {
  zh: {
    file: 'about.md', htmlLang: 'zh-Hant', switchTo: 'EN',
    games: '遊戲作品', play: '▶ 開始玩', hint: '(~55MB)',
    fullscreen: '全螢幕', close: '關閉遊戲', copy: '複製信箱', copied: '已複製！', newTab: '在新分頁開啟',
    loadError: '無法載入自介（若是直接雙擊開啟 index.html，請改用本機伺服器預覽）。',
  },
  en: {
    file: 'about.en.md', htmlLang: 'en', switchTo: '中文',
    games: 'Games', play: '▶ Play', hint: '(~55MB)',
    fullscreen: 'Fullscreen', close: 'Close game', copy: 'Copy email', copied: 'Copied!', newTab: 'Open in new tab',
    loadError: 'Could not load the bio (serve the folder with a local web server instead of opening the file directly).',
  },
};

let lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'zh';

function applyLang() {
  const t = I18N[lang];
  document.documentElement.lang = t.htmlLang;
  document.getElementById('lang-btn').textContent = t.switchTo;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t[el.dataset.i18n]; });
  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    el.title = t[el.dataset.i18nTitle];
    el.setAttribute('aria-label', t[el.dataset.i18nTitle]);
  });
  document.querySelectorAll('[data-i18n-tab]').forEach(el => { el.textContent = t.newTab; });

  fetch(t.file, { cache: 'no-cache' })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(md => {
      document.getElementById('about').innerHTML = marked.parse(md);
      const h1 = document.querySelector('#about h1');
      if (h1) document.title = h1.textContent;
    })
    .catch(() => { document.getElementById('about').textContent = t.loadError; });
}

document.getElementById('lang-btn').addEventListener('click', () => {
  lang = lang === 'zh' ? 'en' : 'zh';
  const url = new URL(location.href);
  if (lang === 'en') url.searchParams.set('lang', 'en'); else url.searchParams.delete('lang');
  history.replaceState(null, '', url);
  applyLang();
});

const svg = d => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
// 四個箭頭向外
const ICON_FULLSCREEN = svg('<path d="M4 9V4h5M4 4l6 6M20 9V4h-5M20 4l-6 6M4 15v5h5M4 20l6-6M20 15v5h-5M20 20l-6-6"/>');
const ICON_CLOSE = svg('<path d="M6 6l12 12M18 6L6 18"/>');

function iconButton(icon, key, onClick) {
  const b = document.createElement('button');
  b.className = 'icon-btn';
  b.innerHTML = icon;
  b.dataset.i18nTitle = key;
  b.title = I18N[lang][key];
  b.setAttribute('aria-label', I18N[lang][key]);
  b.onclick = onClick;
  return b;
}

// 遊戲：點按鈕後才建立 iframe 載入；按叉叉關閉並回到封面
document.querySelectorAll('.game').forEach(game => {
  const cover = game.querySelector('.game-cover');
  game.querySelector('.play').addEventListener('click', () => {
    const t = I18N[lang];
    const iframe = document.createElement('iframe');
    iframe.src = game.dataset.src;
    iframe.allow = 'fullscreen; autoplay; gamepad';
    iframe.allowFullscreen = true;

    const bar = document.createElement('div');
    bar.className = 'game-bar';
    const newTab = document.createElement('a');
    newTab.dataset.i18nTab = '';
    newTab.href = game.dataset.src;
    newTab.target = '_blank';
    newTab.textContent = t.newTab;
    const fs = iconButton(ICON_FULLSCREEN, 'fullscreen', () => iframe.requestFullscreen?.());
    const close = iconButton(ICON_CLOSE, 'close', () => { game.replaceChildren(cover); applyLang(); });
    bar.append(newTab, fs, close);

    game.replaceChildren(iframe, bar);
    iframe.focus();
  });
});

// Email：原始碼裡只存反轉的片段，由 JavaScript 組出真正的地址再顯示，避免被只讀原始碼的爬蟲抓到
const mail = document.getElementById('mail');
const rev = s => s.split('').reverse().join('');
const mailAddr = rev(mail.dataset.u) + '@' + rev(mail.dataset.d);
const mailLink = document.getElementById('mail-link');
mailLink.href = 'mailto:' + mailAddr;
mailLink.title = mailAddr;
mail.querySelector('.contact-text').textContent = mailAddr;

// 複製按鈕
const copyBtn = mail.querySelector('.copy-btn');
const COPY_ICON = copyBtn.innerHTML;
const CHECK_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(mailAddr);
  } catch {
    getSelection().selectAllChildren(mail.querySelector('.contact-text'));
    document.execCommand('copy');
  }
  copyBtn.innerHTML = CHECK_ICON;
  copyBtn.title = I18N[lang].copied;
  copyBtn.classList.add('copied');
  setTimeout(() => {
    copyBtn.innerHTML = COPY_ICON;
    copyBtn.title = I18N[lang].copy;
    copyBtn.classList.remove('copied');
  }, 1500);
});

document.getElementById('year').textContent = new Date().getFullYear();
applyLang();
