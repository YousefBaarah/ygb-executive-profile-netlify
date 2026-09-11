(function () {
  const btn = document.querySelector('.mobile-menu');
  const nav = document.getElementById('mobile-nav');
  if (!btn || !nav) return;

  let closeTimer = null;
  let touchStartX = 0;
  let touchStartY = 0;
  let touchStartTime = 0;

  const SWIPE_MIN_DIST = 56;
  const SWIPE_MAX_TIME = 500;
  const SWIPE_HORIZONTAL_RATIO = 1.2; // prefer clear horizontal/vertical intent

  function setOpen(open) {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    document.documentElement.classList.toggle('nav-open', open);
    if (open) {
      nav.hidden = false;
      void nav.offsetWidth;
      nav.classList.add('open');
    } else {
      nav.classList.remove('open');
      closeTimer = setTimeout(function () {
        nav.hidden = true;
      }, 200);
    }
  }

  function isOpen() {
    return btn.getAttribute('aria-expanded') === 'true';
  }

  nav.hidden = true;

  btn.addEventListener('click', function () {
    setOpen(!isOpen());
  });

  nav.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      setOpen(false);
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setOpen(false);
  });

  // Tap outside menu to close
  document.addEventListener('click', function (e) {
    if (!isOpen()) return;
    if (nav.contains(e.target) || btn.contains(e.target)) return;
    setOpen(false);
  });

  // Touch gestures: swipe down or swipe left on the open menu to close
  function onTouchStart(e) {
    if (!isOpen() || !e.changedTouches || !e.changedTouches[0]) return;
    const t = e.changedTouches[0];
    touchStartX = t.clientX;
    touchStartY = t.clientY;
    touchStartTime = Date.now();
  }

  function onTouchEnd(e) {
    if (!isOpen() || !e.changedTouches || !e.changedTouches[0]) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartX;
    const dy = t.clientY - touchStartY;
    const dt = Date.now() - touchStartTime;
    if (dt > SWIPE_MAX_TIME) return;

    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    // Swipe down to close (dominant vertical)
    if (dy > SWIPE_MIN_DIST && absY > absX * SWIPE_HORIZONTAL_RATIO) {
      setOpen(false);
      return;
    }
    // Swipe left to close (dominant horizontal)
    if (dx < -SWIPE_MIN_DIST && absX > absY * SWIPE_HORIZONTAL_RATIO) {
      setOpen(false);
    }
  }

  nav.addEventListener('touchstart', onTouchStart, { passive: true });
  nav.addEventListener('touchend', onTouchEnd, { passive: true });

  // Optional: swipe right from left edge of viewport opens menu (common mobile pattern)
  let edgeStartX = 0;
  let edgeStartY = 0;
  let edgeTracking = false;

  document.addEventListener(
    'touchstart',
    function (e) {
      if (isOpen() || !e.changedTouches || !e.changedTouches[0]) return;
      const t = e.changedTouches[0];
      if (t.clientX <= 24) {
        edgeTracking = true;
        edgeStartX = t.clientX;
        edgeStartY = t.clientY;
      } else {
        edgeTracking = false;
      }
    },
    { passive: true }
  );

  document.addEventListener(
    'touchend',
    function (e) {
      if (!edgeTracking || isOpen() || !e.changedTouches || !e.changedTouches[0]) {
        edgeTracking = false;
        return;
      }
      const t = e.changedTouches[0];
      const dx = t.clientX - edgeStartX;
      const dy = t.clientY - edgeStartY;
      edgeTracking = false;
      if (dx > SWIPE_MIN_DIST && Math.abs(dx) > Math.abs(dy) * SWIPE_HORIZONTAL_RATIO) {
        setOpen(true);
      }
    },
    { passive: true }
  );
})();
