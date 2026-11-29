// 讀取 about.md 並轉成 HTML 顯示
fetch('about.md', { cache: 'no-cache' })
  .then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
  .then(md => {
    document.getElementById('about').innerHTML = marked.parse(md);
    const h1 = document.querySelector('#about h1');
    if (h1) document.title = h1.textContent;
  })
  .catch(() => {
    document.getElementById('about').textContent =
      '無法載入 about.md（若是直接雙擊開啟 index.html，請改用本機伺服器預覽）。';
  });

// 遊戲：點按鈕後才建立 iframe 載入
document.querySelectorAll('.game').forEach(game => {
  game.querySelector('.play').addEventListener('click', () => {
    const iframe = document.createElement('iframe');
    iframe.src = game.dataset.src;
    iframe.allow = 'fullscreen; autoplay; gamepad';
    iframe.allowFullscreen = true;

    const bar = document.createElement('div');
    bar.className = 'game-bar';
    const fs = document.createElement('button');
    fs.textContent = '全螢幕';
    fs.onclick = () => iframe.requestFullscreen?.();
    const newTab = document.createElement('a');
    newTab.href = game.dataset.src;
    newTab.target = '_blank';
    newTab.textContent = '在新分頁開啟';
    bar.append(fs, newTab);

    game.replaceChildren(iframe, bar);
    iframe.focus();
  });
});

document.getElementById('year').textContent = new Date().getFullYear();
