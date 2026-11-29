// 介面文字（自介內容在 about.md / about.en.md）
const I18N = {
  zh: {
    file: 'about.md', htmlLang: 'zh-Hant', switchTo: 'EN',
    games: '遊戲作品', play: '▶ 開始玩 Acorn Rush', hint: '點擊後才會開始下載（約 55 MB）',
    fullscreen: '全螢幕', newTab: '在新分頁開啟',
    loadError: '無法載入自介（若是直接雙擊開啟 index.html，請改用本機伺服器預覽）。',
  },
  en: {
    file: 'about.en.md', htmlLang: 'en', switchTo: '中文',
    games: 'Games', play: '▶ Play Acorn Rush', hint: 'The game (~55 MB) loads only after you click.',
    fullscreen: 'Fullscreen', newTab: 'Open in new tab',
    loadError: 'Could not load the bio (serve the folder with a local web server instead of opening the file directly).',
  },
};

let lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'zh';

function applyLang() {
  const t = I18N[lang];
  document.documentElement.lang = t.htmlLang;
  document.getElementById('lang-btn').textContent = t.switchTo;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t[el.dataset.i18n]; });
  document.querySelectorAll('[data-i18n-fs]').forEach(el => { el.textContent = t.fullscreen; });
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

// 遊戲：點按鈕後才建立 iframe 載入
document.querySelectorAll('.game').forEach(game => {
  game.querySelector('.play').addEventListener('click', () => {
    const t = I18N[lang];
    const iframe = document.createElement('iframe');
    iframe.src = game.dataset.src;
    iframe.allow = 'fullscreen; autoplay; gamepad';
    iframe.allowFullscreen = true;

    const bar = document.createElement('div');
    bar.className = 'game-bar';
    const fs = document.createElement('button');
    fs.dataset.i18nFs = '';
    fs.textContent = t.fullscreen;
    fs.onclick = () => iframe.requestFullscreen?.();
    const newTab = document.createElement('a');
    newTab.dataset.i18nTab = '';
    newTab.href = game.dataset.src;
    newTab.target = '_blank';
    newTab.textContent = t.newTab;
    bar.append(fs, newTab);

    game.replaceChildren(iframe, bar);
    iframe.focus();
  });
});

document.getElementById('year').textContent = new Date().getFullYear();
applyLang();
