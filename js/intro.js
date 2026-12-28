/* 대표 영상 — 버튼을 눌렀을 때만 영상을 불러오고, 닫으면 멈춥니다(YouTube도 누르기 전에는 접속하지 않습니다) */
(function () {
  'use strict';
  var doc = document;
  var dlg = doc.getElementById('vidDialog');
  var vid = doc.getElementById('vidEl');          // 직접 올린 mp4
  var box = doc.getElementById('vidFrameBox');    // YouTube
  if (!dlg || (!vid && !box) || typeof dlg.showModal !== 'function') return;
  var lastFocus = null;

  function loadFrame() {
    if (!box || box.querySelector('iframe')) return;
    var f = doc.createElement('iframe');
    f.title = box.getAttribute('data-title') || 'video';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.src = 'https://www.youtube-nocookie.com/embed/' + box.getAttribute('data-yt') +
      '?autoplay=1&rel=0&playsinline=1&hl=' + (doc.documentElement.lang === 'en' ? 'en' : 'ko');
    var btn = box.querySelector('[data-vid-load]');
    if (btn) btn.hidden = true;
    box.appendChild(f);
  }
  function unloadFrame() {
    if (!box) return;
    var f = box.querySelector('iframe');
    if (f) box.removeChild(f);
    var btn = box.querySelector('[data-vid-load]');
    if (btn) btn.hidden = false;
  }

  function open(trigger) {
    lastFocus = trigger || null;
    if (box) { dlg.showModal(); loadFrame(); return; }
    var src = vid.getAttribute('data-src');
    if (src && !vid.getAttribute('src')) vid.setAttribute('src', src);
    dlg.showModal();
    if (src && typeof vid.play === 'function') {
      var p = vid.play();
      if (p && typeof p.catch === 'function') p.catch(function () { /* 자동 재생이 막히면 재생 버튼을 누르면 됩니다 */ });
    }
  }
  function stop() {
    try { if (vid) vid.pause(); } catch (x) { /* 무시 */ }
    unloadFrame();
  }
  // 닫힘(close) 이벤트는 화면이 그려질 때까지 늦게 올 수 있어, 닫기 버튼·배경 클릭에서는 바로 멈춥니다.
  function close() { if (dlg.open) dlg.close(); stop(); }

  doc.addEventListener('click', function (e) {
    var b = e.target.closest('[data-vid-open]');
    if (b) { open(b); return; }
    if (e.target.closest('[data-vid-load]')) { loadFrame(); return; }
    if (e.target.closest('[data-vid-close]')) { close(); return; }
    if (e.target === dlg) close();            // 바깥(배경) 클릭
  });
  // 주소 뒤에 #video 를 붙이면(예: 제안 메일 링크) 영상 창이 바로 열립니다. 이때는 '영상 재생'을 눌러야 불러옵니다.
  if (location.hash === '#video') {
    var t = doc.querySelector('[data-vid-open]');
    if (t) { dlg.showModal(); lastFocus = t; }
  }
  dlg.addEventListener('close', function () {      // Esc 키로 닫은 경우도 여기서 멈춥니다
    stop();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  });
})();
