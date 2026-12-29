// Refreshes a Little Games page by itself when its file changes.
//
// Pages opened straight from disk aren't allowed to read files, so the page
// loads a hidden copy of ITSELF, which only reports when the file was last
// modified and then stops. That works both from disk and on the website.
//
// Every page includes this as the FIRST script in its <head>. A game page
// also defines window.gameInProgress(); while that returns true the refresh
// waits, so an update never wipes a board someone is playing on.
(() => {
  const PROBE = 'live-probe';
  if (window !== window.parent && new URLSearchParams(location.search).has(PROBE)) {
    window.parent.postMessage({ [PROBE]: document.lastModified }, '*');
    window.stop();   // don't load the rest of the hidden copy
    return;
  }

  const CHECK_EVERY = location.protocol === 'file:' ? 1000 : 30000;
  const RELOADED_FOR = 'reloaded-for:' + location.pathname;
  const loaded = document.lastModified;
  let previous = loaded;
  let updateReady = null;   // modified time of the newer version, once seen
  let frame = null;
  let button = null;

  function check() {
    if (document.hidden || updateReady || !document.body) return;
    if (frame) frame.remove();
    frame = document.createElement('iframe');
    frame.hidden = true;
    const url = new URL(location.href);
    url.hash = '';
    url.searchParams.set(PROBE, Date.now());
    frame.src = url.href;
    document.body.appendChild(frame);
  }

  window.addEventListener('message', (e) => {
    if (!frame || e.source !== frame.contentWindow || !e.data || !e.data[PROBE]) return;
    const seen = e.data[PROBE];
    frame.remove();
    frame = null;
    // Only trust a new time once two checks in a row agree: the file has
    // finished saving, and it isn't a browser reporting "now" every time.
    // Never refresh twice for the same version, so this can't loop.
    if (seen !== loaded && seen === previous && sessionStorage.getItem(RELOADED_FOR) !== seen) {
      updateReady = seen;
      refreshWhenFree();
    }
    previous = seen;
  });

  function refresh() {
    sessionStorage.setItem(RELOADED_FOR, updateReady);
    location.reload();
  }

  function refreshWhenFree() {
    if (!window.gameInProgress || !window.gameInProgress()) { refresh(); return; }
    if (!button) {
      button = document.createElement('button');
      button.type = 'button';
      button.id = 'liveReloadBtn';
      button.textContent = 'Update ready — refresh now (restarts game)';
      button.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:45;' +
        'padding:10px 18px;border:0;border-radius:999px;background:#2b2420;color:#fff;font:500 13px -apple-system,sans-serif;cursor:pointer';
      button.addEventListener('click', refresh);
      document.body.appendChild(button);
    }
    setTimeout(refreshWhenFree, 500);
  }

  setInterval(check, CHECK_EVERY);
  document.addEventListener('visibilitychange', check);
})();
