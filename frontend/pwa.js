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
  if (!installButton) return;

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
})();
