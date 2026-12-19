(() => {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('/static/sw.js', {scope: '/'}).catch(() => {});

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
