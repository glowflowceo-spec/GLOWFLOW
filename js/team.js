/* 강사진: 협력 강사 카드를 누르면 상세 프로필 창 열기 (2026-12-09) */
(function () {
  var doc = document;
  var opener = null;

  function open(id, from) {
    var d = doc.getElementById(id);
    if (!d || d.open) return;
    opener = from || null;
    if (typeof d.showModal === 'function') d.showModal();
    else d.setAttribute('open', '');
    doc.documentElement.classList.add('modal-open');
    var sc = d.querySelector('.tm-d-scroll');
    if (sc) sc.scrollTop = 0;
  }

  function closed(d) {
    doc.documentElement.classList.remove('modal-open');
    if (location.hash === '#' + d.id) history.replaceState(null, '', location.pathname + location.search);
    if (opener) opener.focus({ preventScroll: true });
    opener = null;
  }

  doc.querySelectorAll('.tm-open').forEach(function (b) {
    b.addEventListener('click', function () { open(b.getAttribute('data-dialog'), b); });
  });
  doc.querySelectorAll('.tm-dialog').forEach(function (d) {
    d.addEventListener('click', function (e) {
      /* 창 바깥(어두운 배경)이나 닫기 단추를 누르면 닫음 */
      if (e.target === d || (e.target.closest && e.target.closest('.tm-close'))) {
        if (typeof d.close === 'function') d.close();
        else { d.removeAttribute('open'); closed(d); }
      }
    });
    d.addEventListener('close', function () { closed(d); });
  });

  /* 주소 끝에 #tm-… 이 있으면 그 강사 창을 열어 둠(링크로 바로 보여 줄 때) */
  function fromHash() {
    var id = (location.hash || '').slice(1);
    if (id.indexOf('tm-') === 0) open(id, null);
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
