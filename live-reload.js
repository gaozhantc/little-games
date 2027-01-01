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
  const CONFIRM_AFTER = 1500;   // how soon to double-check a change once one is seen
  const RELOADED_FOR = 'reloaded-for:' + location.pathname;
  const loaded = document.lastModified;
  let previous = loaded;
  let newest = Date.parse(loaded);   // the latest version known to be the same as this page
  let updateReady = null;   // modified time of the newer version, once seen
  let confirming = false;   // true while an early double-check is pending
  let frame = null;
  let frameStarted = 0;
  let button = null;

  function check() {
    if (document.hidden || updateReady || !document.body) return;
    // Let a slow check finish rather than restarting it, unless it's stuck.
    if (frame && performance.now() - frameStarted < 10000) return;
    if (frame) frame.remove();
    frameStarted = performance.now();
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
    // It must also be newer: for a few minutes after an update, the website
    // can still hand out the old page now and then.
    const isNewer = Date.parse(seen) > newest;
    if (isNewer && seen === previous && sessionStorage.getItem(RELOADED_FOR) !== seen) {
      confirming = false;
      offerUpdate(seen);
    }
    // Don't wait for the next regular check: someone may have only just
    // come back to this page (checks stop while it's hidden or covered).
    // One early check only, then back to the regular pace.
    else if (isNewer && seen !== previous && !confirming) {
      confirming = true;
      setTimeout(check, CONFIRM_AFTER);
    } else {
      confirming = false;
    }
    previous = seen;
  });

  let comparing = false;
  async function offerUpdate(seen) {
    if (comparing) return;
    comparing = true;
    const change = await findChange(seen);
    comparing = false;
    if (change === 'none') newest = Math.max(newest, Date.parse(seen));
    if (change !== 'yes' || updateReady) return;
    updateReady = seen;
    refreshWhenFree();
  }

  // Publishing anything gives every page on the website a new time, so look
  // whether this page itself is different: 'yes', 'none', or 'unsure' (the
  // website answered with another version; the next check tries again).
  async function findChange(seen) {
    if (location.protocol === 'file:') return 'yes';   // not allowed to read files, but their times are right
    const isFrom = (response, time) => Date.parse(response.headers.get('last-modified')) === Date.parse(time);
    try {
      const url = new URL(location.href);
      url.hash = '';
      const fresh = new URL(url);
      fresh.searchParams.set(PROBE, Date.now());
      const [mine, theirs] = await Promise.all([fetch(url, { cache: 'force-cache' }), fetch(fresh, { cache: 'no-store' })]);
      if (!theirs.ok || !isFrom(theirs, seen)) return 'unsure';
      if (!isFrom(mine, loaded)) return 'yes';   // the browser no longer has this page's own version to compare with
      return await mine.text() === await theirs.text() ? 'none' : 'yes';
    } catch {
      return 'unsure';
    }
  }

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
  window.addEventListener('focus', check);
})();
