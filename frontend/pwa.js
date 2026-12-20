(() => {
  const LOCAL_APP_VERSION = '1.0.0';
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/static/sw.js', {scope: '/'}).catch(() => {});

  async function checkForPublishedUpdate() {
    try {
      const response = await fetch('/api/app/version?client_version=' + encodeURIComponent(LOCAL_APP_VERSION), {cache: 'no-store'});
      if (!response.ok) return;
      const result = await response.json();
      const release = result.data || {};
      if (!release.version || release.version === LOCAL_APP_VERSION) return;
      if (localStorage.getItem('pmg_app_release_seen') === release.version) return;
      const banner = document.createElement('div');
      banner.id = 'app-update-banner';
      banner.style.cssText = 'position:fixed;left:12px;right:12px;bottom:14px;z-index:30;padding:12px 14px;border:1px solid #42d8b4;border-radius:12px;background:#102b32;color:#e8eefc;box-shadow:0 8px 30px #0008;display:flex;gap:10px;align-items:center;justify-content:space-between';
      banner.innerHTML = '<span>玩家端有新版本 ' + String(release.version).replace(/[&<>]/g, '') + '，刷新后即可使用。' + (release.notes ? '<small style="display:block;color:#9aacca;margin-top:3px">' + String(release.notes).replace(/[&<>]/g, '') + '</small>' : '') + '</span><button type="button" class="btn">立即更新</button>';
      banner.querySelector('button').addEventListener('click', () => {
        localStorage.setItem('pmg_app_release_seen', release.version);
        window.location.reload();
      });
      document.body.appendChild(banner);
    } catch (_) {}
  }
  window.setTimeout(checkForPublishedUpdate, 900);

  let deferredPrompt = null;
  const installButton = document.getElementById('install-app');
  const historyButton = document.getElementById('app-history-button');

  if (installButton) {
    window.addEventListener('beforeinstallprompt', event => {
      event.preventDefault();
      deferredPrompt = event;
      installButton.hidden = false;
    });
    window.addEventListener('appinstalled', () => {
      deferredPrompt = null;
      installButton.hidden = true;
    });
    installButton.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
      installButton.hidden = true;
    });
  }

  async function showReleaseHistory() {
    const dialog = document.getElementById('release-history-dialog');
    const box = document.getElementById('release-history-content');
    if (!dialog || !box) return;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    box.innerHTML = '<div class="loading">正在读取版本记录…</div>';
    try {
      const response = await fetch('/api/app/releases?limit=50', {cache: 'no-store'});
      if (!response.ok) throw new Error('版本记录读取失败');
      const result = await response.json();
      const items = result.data?.items || [];
      box.innerHTML = items.length ? items.map(item => {
        const version = String(item.version || '').replace(/[&<>"']/g, '');
        const notes = String(item.notes || '暂无更新说明').replace(/[&<>"']/g, '');
        const when = item.published_at ? new Date(item.published_at).toLocaleString('zh-CN') : '时间未知';
        const apk = item.apk_url ? '<p style="margin-top:6px"><a href="' + String(item.apk_url).replace(/"/g, '') + '" target="_blank" rel="noopener">下载 APK ↗</a></p>' : '';
        return '<article class="release-history-item"><strong>v' + version + '</strong><span class="muted" style="margin-left:8px">' + when + '</span><div style="white-space:pre-wrap;margin-top:6px">' + notes + '</div>' + apk + '</article>';
      }).join('') : '<div class="empty">暂无版本更新记录。</div>';
    } catch (error) {
      box.innerHTML = '<div class="err">' + error.message + '</div>';
    }
  }

  historyButton?.addEventListener('click', showReleaseHistory);
  document.getElementById('release-history-close')?.addEventListener('click', () => document.getElementById('release-history-dialog')?.close());
})();
