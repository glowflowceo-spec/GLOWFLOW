/* GLOWFLOW 공통 스크립트 — 언어 전환, 메뉴, 등장 효과, 하단 문의 바, 탭, 필터, FAQ */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var KEY = 'glowflow-lang';

  /* ---------- 옛 주소(#cases 등)로 들어온 방문자를 새 페이지로 안내 ---------- */
  (function legacyHash() {
    var p = location.pathname;
    if (!(p === '/' || /\/index\.html$/.test(p) || /\/$/.test(p))) return;
    var map = {
      '#about': 'about.html', '#facilitation': 'about.html#what', '#rep': 'team.html',
      '#services': 'programs.html', '#how': 'about.html#how', '#cases': 'cases.html',
      '#faq': 'contact.html#faq', '#contact': 'contact.html'
    };
    if (map[location.hash]) location.replace(map[location.hash]);
  })();

  /* ---------- 맨 아래 연도: 해가 바뀌면 저절로 올라감 ---------- */
  doc.querySelectorAll('[data-year]').forEach(function (el) {
    var y = new Date().getFullYear();
    if (y > +el.textContent) el.textContent = y;
  });

  /* ---------- 언어 전환 ---------- */
  var titleEl = doc.querySelector('title');
  if (titleEl && !titleEl.dataset.ko) titleEl.dataset.ko = titleEl.textContent;

  function applyLang(lang, persist) {
    root.setAttribute('data-site-lang', lang);
    root.lang = lang;
    doc.querySelectorAll('.lang-btn').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false');
    });
    doc.querySelectorAll('[data-ph-ko]').forEach(function (el) {
      el.setAttribute('placeholder', el.getAttribute(lang === 'en' ? 'data-ph-en' : 'data-ph-ko') || '');
    });
    doc.querySelectorAll('[data-alt-en]').forEach(function (el) {
      if (!el.dataset.altKo) el.dataset.altKo = el.getAttribute('alt') || '';
      el.setAttribute('alt', lang === 'en' ? el.getAttribute('data-alt-en') : el.dataset.altKo);
    });
    doc.querySelectorAll('[data-aria-en]').forEach(function (el) {
      if (!el.dataset.ariaKo) el.dataset.ariaKo = el.getAttribute('aria-label') || '';
      el.setAttribute('aria-label', lang === 'en' ? el.getAttribute('data-aria-en') : el.dataset.ariaKo);
    });
    doc.querySelectorAll('[data-en-text]').forEach(function (el) {
      el.textContent = el.getAttribute(lang === 'en' ? 'data-en-text' : 'data-ko-text');
    });
    doc.querySelectorAll('[data-en-label]').forEach(function (el) {
      el.setAttribute('label', el.getAttribute(lang === 'en' ? 'data-en-label' : 'data-ko-label'));
    });
    if (titleEl) titleEl.textContent = lang === 'en' && titleEl.dataset.en ? titleEl.dataset.en : titleEl.dataset.ko;
    if (persist) { try { localStorage.setItem(KEY, lang); } catch (e) {} }
    doc.dispatchEvent(new CustomEvent('glowflow:lang', { detail: lang }));
  }
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  applyLang(saved === 'en' ? 'en' : 'ko', false);
  doc.querySelectorAll('.lang-btn').forEach(function (b) {
    b.addEventListener('click', function () { applyLang(b.getAttribute('data-lang'), true); });
  });

  /* ---------- 헤더 / 모바일 메뉴 ---------- */
  var header = doc.querySelector('.site-header');
  var nav = doc.getElementById('primaryNav');
  var toggle = doc.querySelector('.nav-toggle');
  function closeNav() {
    if (!nav || !toggle) return;
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) closeNav(); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(); });
    window.matchMedia('(min-width: 981px)').addEventListener('change', closeNav);
  }

  /* ---------- 스크롤 상태(헤더 그림자·숨김, 하단 문의 바, 떠 있는 단추) ---------- */
  var sticky = doc.querySelector('.sticky-cta');
  var fab = doc.querySelector('.fab');
  var hideEls = doc.querySelectorAll('[data-hide-cta]');
  var visibleHide = new Set();
  var lastY = window.scrollY || 0;
  function hideHeader(h) {
    if (!header) return;
    header.classList.toggle('is-hidden', h);
    root.classList.toggle('header-hidden', h);
  }
  function update() {
    var y = window.scrollY || root.scrollTop;
    if (header) header.classList.toggle('is-scrolled', y > 8);
    var navOpen = nav && nav.classList.contains('is-open');
    if (navOpen || y <= 360) hideHeader(false);
    else if (y > lastY + 6) hideHeader(true);        /* 아래로 읽는 중이면 헤더를 숨김 */
    else if (y < lastY - 6) hideHeader(false);       /* 위로 올리면 다시 */
    if (Math.abs(y - lastY) > 6) lastY = y;
    if (sticky) sticky.classList.toggle('is-on', y > 420 && visibleHide.size === 0);
    if (fab) {
      fab.classList.toggle('is-on', y > 700);
      fab.classList.toggle('no-ask', visibleHide.size > 0);
    }
  }
  if (fab) {
    var topBtn = fab.querySelector('.fab-top');
    if (topBtn) topBtn.addEventListener('click', function () {
      var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
      hideHeader(false);
    });
  }
  if (hideEls.length && 'IntersectionObserver' in window) {
    var hio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) visibleHide.add(en.target); else visibleHide.delete(en.target);
      });
      update();
    });
    hideEls.forEach(function (el) { hio.observe(el); });
  }
  window.addEventListener('scroll', update, { passive: true });
  update();

  /* ---------- 등장 효과 ---------- */
  var reveals = doc.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    reveals.forEach(function (el) {
      var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      if (el.hasAttribute('data-stagger')) el.style.setProperty('--d', Math.min(sib, 6) * 0.07 + 's');
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* 가로로 넘기는 줄(프로그램 바로가기·휴대폰의 과정 탭)은 지금 고른 항목이 보이도록 옆으로만 맞춤 */
  function revealInRow(row, el) {
    if (!row || !el || row.scrollWidth <= row.clientWidth) return;
    var a = el.getBoundingClientRect(), b = row.getBoundingClientRect();
    if (a.left < b.left + 8 || a.right > b.right - 8) row.scrollLeft += a.left - b.left - 20;
  }
  doc.querySelectorAll('.prog-switch ul').forEach(function (ul) { revealInRow(ul, ul.querySelector('[aria-current="page"]')); });

  /* ---------- 세부 프로그램 탭(스크립트가 없으면 전부 펼쳐 보임) ---------- */
  var layout = doc.getElementById('topicLayout');
  if (layout) {
    var tabs = Array.prototype.slice.call(layout.querySelectorAll('[role="tab"]'));
    var panels = Array.prototype.slice.call(layout.querySelectorAll('.topic-panel'));
    layout.classList.add('is-tabs');
    var show = function (id, updateHash) {
      var found = panels.some(function (p) { return p.id === id; });
      if (!found) id = panels[0].id;
      panels.forEach(function (p) { p.hidden = p.id !== id; });
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-target') === id;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        if (on) revealInRow(t.parentNode, t);
      });
      if (updateHash && history.replaceState) history.replaceState(null, '', '#' + id);
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () {
        show(t.getAttribute('data-target'), true);
        if (window.innerWidth <= 980) {
          layout.querySelector('.topic-panels').scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (n) { e.preventDefault(); n.focus(); n.click(); }
      });
    });
    var fromHash = function () { return (location.hash || '').replace('#', ''); };
    show(fromHash(), false);
    window.addEventListener('hashchange', function () {
      var p = panels.filter(function (x) { return x.id === fromHash(); })[0];
      if (!p) return;
      show(p.id, false);
      p.scrollIntoView({ block: 'start' });   /* 같은 쪽 안의 링크로 고른 경우: 숨어 있던 설명이 열린 뒤 그 자리로 */
    });
  }

  /* ---------- 영역 고르기(OD · T&D · CD · 코칭 · 행사) 큰 사진 카드. 스크립트가 없으면 모든 영역이 펼쳐짐 ---------- */
  doc.querySelectorAll('.dom-switch').forEach(function (sw) {
    var tabs = Array.prototype.slice.call(sw.querySelectorAll('.dom-tab'));
    var panels = Array.prototype.slice.call(sw.querySelectorAll('.dom'));
    if (!tabs.length) return;
    sw.classList.add('is-tabs');
    var select = function (k) {
      if (!tabs.some(function (t) { return t.getAttribute('data-dom') === k; })) k = tabs[0].getAttribute('data-dom');
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-dom') === k;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
      });
      panels.forEach(function (p) { p.hidden = p.id !== 'dom-' + k; });
    };
    sw.gfSelect = select;
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t.getAttribute('data-dom')); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (n) { e.preventDefault(); n.focus(); n.click(); }
      });
    });
    var fromHash = function () {
      var m = /^#(?:kw|dom)-(od|td|cd|coaching|event)(?:-|$)/.exec(location.hash || '');
      return m ? m[1] : '';
    };
    select(fromHash() || tabs[0].getAttribute('data-dom'));
    window.addEventListener('hashchange', function () { var k = fromHash(); if (k) select(k); });
  });

  /* ---------- 함께한 기업·기관 띠: 멈춤/다시 흐름 ---------- */
  var mq = doc.querySelector('.mq-toggle');
  if (mq) {
    var track = doc.querySelector('.marquee-track');
    mq.addEventListener('click', function () {
      var on = mq.getAttribute('aria-pressed') !== 'true';
      mq.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (track) track.classList.toggle('is-paused', on);
    });
  }

  /* ---------- 숫자 올라가기(화면에 들어올 때 한 번) ---------- */
  var counts = doc.querySelectorAll('[data-count]');
  var calmMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (counts.length && 'IntersectionObserver' in window && !calmMotion) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, to = parseInt(el.getAttribute('data-count'), 10), t0 = null;
        cio.unobserve(el);
        var step = function (t) {
          if (t0 === null) t0 = t;
          var p = Math.min((t - t0) / 1000, 1);
          el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        setTimeout(function () { el.textContent = to; }, 1600);   /* 화면이 뒤에 있어 그리기가 멈춰도 최종 숫자는 보이게 */
      });
    }, { threshold: 0.6 });
    counts.forEach(function (el) { cio.observe(el); });
  }

  /* ---------- 영역별 키워드: 누르면 세부 설명이 열림(스크립트가 없으면 설명이 모두 펼쳐져 보임) ---------- */
  var kwAll = doc.querySelectorAll('.kw');
  if (kwAll.length) {
    var kwPanel = function (b) { return doc.getElementById(b.getAttribute('aria-controls')); };
    var kwSet = function (b, on) {
      var p = kwPanel(b);
      b.setAttribute('aria-expanded', on ? 'true' : 'false');
      if (p) p.classList.toggle('is-open', on);
    };
    var kwJump = function (dy) {   /* 부드러운 이동 없이 바로 보정 */
      if (!dy) return;
      var prev = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      window.scrollBy(0, dy);
      root.style.scrollBehavior = prev;
    };
    var kwOpen = function (b) {
      var card = b.closest('.dom');
      if (card && card.hidden) {                    /* 다른 영역에 있는 키워드(메뉴·주소로 들어온 경우) */
        var sw = card.closest('.dom-switch');
        if (sw && sw.gfSelect) sw.gfSelect(card.id.replace('dom-', ''));
      }
      var y0 = b.getBoundingClientRect().top;
      if (card) card.querySelectorAll('.kw[aria-expanded="true"]').forEach(function (o) { if (o !== b) kwSet(o, false); });
      kwSet(b, true);
      kwJump(b.getBoundingClientRect().top - y0);   /* 앞쪽에서 닫힌 설명 때문에 눌린 칩이 밀려 올라가지 않게 */
      var p = kwPanel(b);
      if (!p) return;
      var r = p.getBoundingClientRect();
      var topEdge = header ? header.getBoundingClientRect().bottom : 0;
      if (r.top < topEdge + 8 || r.top > window.innerHeight * 0.55) p.scrollIntoView({ block: 'start' });
    };
    kwAll.forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.getAttribute('aria-expanded') === 'true') kwSet(b, false); else kwOpen(b);
      });
    });
    doc.querySelectorAll('.kw-close').forEach(function (c) {
      c.addEventListener('click', function () {
        var p = c.closest('.kw-panel');
        var b = p && doc.getElementById(p.getAttribute('aria-labelledby'));
        if (b) { kwSet(b, false); b.focus({ preventScroll: true }); }
      });
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var card = doc.activeElement && doc.activeElement.closest ? doc.activeElement.closest('.dom') : null;
      var open = card && card.querySelector('.kw[aria-expanded="true"]');
      if (open) { kwSet(open, false); open.focus({ preventScroll: true }); }
    });
    var kwFromHash = function () {   /* 주소 끝에 #kw-… 가 있으면 그 키워드를 열어 둠 */
      var id = (location.hash || '').replace('#', '');
      var b = id.indexOf('kw-') === 0 ? doc.getElementById(id) : null;
      if (b && b.classList.contains('kw')) kwOpen(b);
    };
    kwFromHash();
    window.addEventListener('hashchange', kwFromHash);
  }

  /* ---------- 목록 필터(분야 탭, 강사진 영역 탭) ---------- */
  doc.querySelectorAll('[data-filter-target]').forEach(function (group) {
    var target = doc.querySelector(group.getAttribute('data-filter-target'));
    var attr = group.getAttribute('data-filter-attr');
    var token = group.getAttribute('data-filter-mode') === 'token';
    if (!target) return;
    var items = Array.prototype.slice.call(target.children);
    group.querySelectorAll('[data-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.getAttribute('data-filter');
        group.querySelectorAll('[data-filter]').forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        items.forEach(function (it) {
          var v = it.getAttribute(attr) || '';
          it.hidden = !(f === 'all' || (token ? v.split(' ').indexOf(f) !== -1 : v === f));
        });
      });
    });
  });

  /* ---------- FAQ: 하나를 열면 나머지는 닫힘 ---------- */
  doc.querySelectorAll('.faq-list[data-single]').forEach(function (list) {
    var items = Array.prototype.slice.call(list.querySelectorAll('details'));
    items.forEach(function (it) {
      it.addEventListener('toggle', function () {
        if (it.open) items.forEach(function (o) { if (o !== it) o.open = false; });
      });
    });
  });

  /* ---------- 첫 화면 사진: 천천히 바뀜. 멈춤 단추·번호 점, '움직임 줄이기' 설정이면 자동으로 넘기지 않음 ---------- */
  (function heroSlides() {
    var box = doc.querySelector('[data-slides]'), ctrl = doc.querySelector('.hero-ctrl');
    if (!box || !ctrl) return;
    var slides = Array.prototype.slice.call(box.querySelectorAll('.hero-slide'));
    if (slides.length < 2) return;
    var dots = Array.prototype.slice.call(ctrl.querySelectorAll('.hc-dot'));
    var playBtn = ctrl.querySelector('.hc-play');
    var DWELL = 7000, FADE = 1800;
    var cur = 0, want = 0, timer = 0, inView = true;
    var playing = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var ready = [Promise.resolve()];

    function load(i) {   // 사진 주소는 차례가 올 때 붙입니다
      if (ready[i]) return ready[i];
      var pic = slides[i], img = pic.querySelector('img');
      ready[i] = new Promise(function (ok, no) {
        img.addEventListener('load', function () { if (img.decode) img.decode().then(ok, ok); else ok(); }, { once: true });
        img.addEventListener('error', no, { once: true });
        pic.querySelectorAll('source[data-srcset]').forEach(function (s) { s.srcset = s.getAttribute('data-srcset'); });
        img.src = img.getAttribute('data-src');
      });
      ready[i].catch(function () { ready[i] = null; });
      return ready[i];
    }
    function restartFill() {
      var d = dots[cur];
      d.removeAttribute('aria-current');
      void d.offsetWidth;
      d.setAttribute('aria-current', 'true');
    }
    function schedule() {
      clearTimeout(timer);
      if (playing && inView && !doc.hidden) timer = setTimeout(function () { show(cur + 1); }, DWELL);
    }
    function show(i) {
      want = i = (i + slides.length) % slides.length;
      if (i === cur) { schedule(); return; }
      load(i).then(function () {
        if (want !== i) return;
        var prev = slides[cur];
        prev.classList.remove('is-active');
        prev.classList.add('is-prev');
        prev.setAttribute('aria-hidden', 'true');
        setTimeout(function () { prev.classList.remove('is-prev'); }, FADE + 100);
        slides[i].classList.remove('is-prev');
        slides[i].classList.add('is-active');
        slides[i].removeAttribute('aria-hidden');
        dots[cur].removeAttribute('aria-current');
        dots[i].setAttribute('aria-current', 'true');
        cur = i;
        schedule();
        load((i + 1) % slides.length).catch(function () {});
      }, schedule);
    }
    function setPlaying(on) {
      playing = on;
      ctrl.classList.toggle('is-paused', !on);
      var ko = on ? '사진 넘김 멈추기' : '사진 넘김 다시 시작', en = on ? 'Pause the slideshow' : 'Resume the slideshow';
      playBtn.dataset.ariaKo = ko;
      playBtn.setAttribute('data-aria-en', en);
      playBtn.setAttribute('aria-label', root.lang === 'en' ? en : ko);
      if (on) restartFill();
      schedule();
    }

    dots.forEach(function (d, k) {
      d.addEventListener('click', function () { if (k === cur) restartFill(); show(k); });
    });
    playBtn.addEventListener('click', function () { setPlaying(!playing); });
    doc.addEventListener('visibilitychange', function () { if (!doc.hidden) restartFill(); schedule(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        var seen = entries[entries.length - 1].isIntersecting;
        if (seen === inView) return;
        inView = seen;
        if (seen) restartFill();
        schedule();
      }, { threshold: 0.15 }).observe(box);
    }
    ctrl.hidden = false;
    setPlaying(playing);
    var first = function () { load(1).catch(function () {}); };
    if (doc.readyState === 'complete') first(); else window.addEventListener('load', first);
  })();
})();
