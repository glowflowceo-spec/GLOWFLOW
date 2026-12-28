/* 수행 사례 페이지 — 고객 탐색(분야 탭), 최근 현장 기록(더 보기), 현장 사진 대화상자(열 때만 사진을 불러옴) */
(function () {
  'use strict';
  var doc = document;

  /* 더 보기: '전체'에서는 앞의 것만 보이고, 영역을 고르면 해당 건을 모두 보여 줌 */
  doc.querySelectorAll('[data-more]').forEach(function (more) {
    var id = more.getAttribute('data-more');
    var list = doc.querySelector(id);
    var tabs = doc.querySelector('[data-filter-target="' + id + '"]');
    if (!list) return;
    var filtered = false;
    function sync() { more.hidden = filtered || list.classList.contains('is-open'); }
    if (tabs) tabs.addEventListener('click', function (e) {
      var b = e.target.closest('[data-filter]');
      if (!b) return;
      filtered = b.getAttribute('data-filter') !== 'all';
      list.classList.toggle('is-filtered', filtered);
      sync();
    });
    more.addEventListener('click', function () {
      var first = Array.prototype.filter.call(list.children, function (it) { return !it.offsetWidth; })[0];
      list.classList.add('is-open');
      sync();
      var go = first && first.querySelector('a,button');
      if (go) go.focus({ preventScroll: true });
    });
    sync();
  });

  var dataEl = doc.getElementById('galData');
  var dlg = doc.getElementById('galDialog');
  if (!dataEl || !dlg || typeof dlg.showModal !== 'function') return;
  var data = {};
  try { data = JSON.parse(dataEl.textContent); } catch (e) { return; }
  var title = doc.getElementById('galTitle');
  var desc = doc.getElementById('galDesc');
  var grid = doc.getElementById('galGrid');
  var lastFocus = null;

  function open(client, trigger) {
    var p = data[client];
    if (!p) return;
    lastFocus = trigger || null;
    var en = doc.documentElement.lang === 'en';
    title.textContent = (en && p.name_en) || p.name;
    if (desc) {
      desc.textContent = ((en && p.desc_en) || p.desc) || '';
      desc.hidden = !desc.textContent;
    }
    grid.textContent = '';
    /* 사진이 홀수면 가로 사진 한 장을 맨 뒤에 넓게 놓아 빈 칸이 생기지 않게 함(첫 장은 그대로) */
    var list = p.imgs.slice();
    if (list.length % 2) {
      for (var i = list.length - 1; i > 0; i--) {
        if (list[i].w >= list[i].h && list[i].w / list[i].h <= 1.9) { list.push(list.splice(i, 1)[0]); break; }
      }
    }
    list.forEach(function (im, n) {
      var img = doc.createElement('img');
      img.alt = (en && im.alt_en) || im.alt;
      img.width = im.w; img.height = im.h;
      img.decoding = 'async';
      /* 세로 사진과 가로로 긴 화면 갈무리는 잘리지 않게 전체를 보여 줌 */
      if (im.h > im.w || im.w / im.h > 1.9) img.className = 'whole';
      if (n === list.length - 1 && list.length % 2) img.classList.add('wide-ph');
      img.src = im.src;
      grid.appendChild(img);
    });
    dlg.showModal();
    grid.scrollTop = 0;
  }
  function close() { if (dlg.open) dlg.close(); }

  doc.addEventListener('click', function (e) {
    var chip = e.target.closest('[data-client]');
    if (chip) { open(chip.getAttribute('data-client'), chip); return; }
    if (e.target.closest('.gal-close')) { close(); return; }
    if (e.target === dlg) close();            // 바깥(배경) 클릭
  });
  dlg.addEventListener('close', function () {
    if (dlg.open) return;                     // 닫자마자 다른 사진을 연 경우
    grid.textContent = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  });

})();
