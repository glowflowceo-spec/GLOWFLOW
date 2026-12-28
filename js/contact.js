/* 문의 페이지 — 입력 확인, 관심 주제 미리 선택, 전송 */
(function () {
  'use strict';
  var doc = document;
  var form = doc.getElementById('inquiryForm');
  if (!form) return;
  var statusBox = doc.getElementById('formStatus');
  var success = doc.getElementById('successCard');
  var submitBtn = doc.getElementById('submitBtn');
  var ENDPOINT = 'https://api.web3forms.com/submit';

  function lang() { return doc.documentElement.getAttribute('data-site-lang') === 'en' ? 'en' : 'ko'; }
  var MSG = {
    ko: { required: '필수 항목입니다.', phone: '연락처를 숫자 기준 9자리 이상으로 입력해 주세요.', mobile: '휴대전화 번호 11자리를 모두 입력해 주세요.', email: '이메일 형식을 확인해 주세요.', consent: '개인정보 수집·이용에 동의해 주셔야 접수할 수 있습니다.', fail: '전송 중 문제가 발생했습니다. 아래 이메일이나 전화로 연락 주시면 바로 확인하겠습니다.' },
    en: { required: 'This field is required.', phone: 'Please enter a phone number with at least 9 digits.', mobile: 'Please enter all 11 digits of the mobile number.', email: 'Please check the email format.', consent: 'Please agree to the collection and use of personal information to submit.', fail: 'Something went wrong while sending. Please email or call us below and we will check right away.' }
  };
  function $(id) { return doc.getElementById(id); }

  /* 프로그램 상세에서 넘어온 경우: ?topic=field-cx → 관심 프로그램 선택 + 진행 목적란 첫 줄 */
  try {
    var t = new URLSearchParams(location.search).get('topic');
    var sel = $('program');
    if (t && sel) {
      var opt = sel.querySelector('option[value="' + t + '"]');
      if (opt) sel.value = t;
      else {
        var group = t.split('-')[0];
        var g = sel.querySelector('option[value="' + group + '"]');
        if (g) sel.value = group;
      }
    }
  } catch (e) {}

  function setErr(group, key, on) {
    var g = group.closest ? group.closest('.f-group') : group;
    var errEl = g.querySelector('.f-err');
    var input = g.querySelector('input,select,textarea');
    g.classList.toggle('has-error', !!on);
    if (input && input.type !== 'radio') input.setAttribute('aria-invalid', on ? 'true' : 'false');
    if (errEl) {
      if (on) errEl.textContent = MSG[lang()][key];
      else errEl.textContent = '';
    }
  }
  /* 칸 하나만 확인합니다. 돌려주는 값은 오류 문구의 열쇠이고, 문제가 없으면 빈 값입니다. */
  function problem(el) {
    var v = (el.value || '').trim();
    if (el.id === 'consent') return el.checked ? '' : 'consent';
    if (el.id === 'email') return !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'email';
    if (el.id === 'phone') {
      var d = v.replace(/\D/g, '');
      if (d.indexOf('010') === 0) return d.length === 11 ? '' : 'mobile';
      return d.length >= 9 ? '' : 'phone';
    }
    return v ? '' : 'required';
  }
  function check(id) {
    var el = $(id), key = problem(el);
    setErr(el, key, !!key);
    return !key;
  }
  /* 보내기를 눌렀을 때만 전체를 확인하고, 처음 틀린 칸으로 커서를 옮깁니다. */
  function validate() {
    var first = null;
    ['org', 'name', 'phone', 'purpose', 'email', 'consent'].forEach(function (id) {
      if (!check(id) && !first) first = $(id);
    });
    if (first) first.focus();
    return !first;
  }
  /* 입력하는 동안에는 지금 쓰는 칸의 표시만 바꿉니다(커서는 옮기지 않습니다). */
  ['org', 'name', 'phone', 'purpose', 'email'].forEach(function (id) {
    $(id).addEventListener('input', function () { if ($(id).closest('.f-group').classList.contains('has-error')) check(id); });
  });
  $('consent').addEventListener('change', function () { if (this.checked) setErr(this, 'consent', false); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    statusBox.className = 'form-status';
    statusBox.textContent = '';
    if (form.elements.hp_field && form.elements.hp_field.value) return;       // 스팸 방지 숨김 칸
    if (!validate()) return;

    var fmt = form.querySelector('input[name="format"]:checked');
    var prog = $('program');
    var progLabel = prog && prog.value ? prog.options[prog.selectedIndex].getAttribute('data-ko') : '(미선택)';
    var stamp = new Date().toLocaleString('ko-KR');
    var message = [
      '기관·기업명: ' + $('org').value.trim(),
      '담당자명: ' + $('name').value.trim(),
      '연락처: ' + $('phone').value.trim(),
      '이메일: ' + ($('email').value.trim() || '(미입력)'),
      '관심 프로그램: ' + progLabel,
      '진행 목적과 기대하는 결과물: ' + $('purpose').value.trim(),
      '참여 대상과 인원: ' + ($('target').value.trim() || '(미입력)'),
      '희망 시기: ' + ($('schedule').value.trim() || '(미입력)'),
      '진행 형태: ' + (fmt ? fmt.getAttribute('data-ko') : '(미입력)'),
      '기타 요청 사항: ' + ($('etc').value.trim() || '(미입력)'),
      '개인정보 수집·이용 동의: 동의함 (' + stamp + ')'
    ].join('\n\n');

    var data = new FormData();
    data.set('access_key', form.elements.access_key.value);
    data.set('subject', '[온라인 문의] ' + $('org').value.trim() + ' · ' + $('name').value.trim());
    data.set('from_name', 'GLOWFLOW 홈페이지 문의');
    if ($('email').value.trim()) data.set('email', $('email').value.trim());
    data.set('message', message);

    submitBtn.disabled = true;
    submitBtn.setAttribute('aria-busy', 'true');
    var labels = submitBtn.querySelectorAll('.btn-label');
    var original = [];
    labels.forEach(function (l, i) { original[i] = l.textContent; l.textContent = l.getAttribute('lang') === 'en' ? 'Sending…' : '보내는 중…'; });

    fetch(ENDPOINT, { method: 'POST', headers: { Accept: 'application/json' }, body: data })
      .then(function (res) { if (!res.ok) throw new Error('bad'); return res.json(); })
      .then(function (json) { if (json && (json.success === false || json.success === 'false')) throw new Error('fail'); })
      .then(function () {
        form.style.display = 'none';
        success.classList.add('is-on');
        var h = success.querySelector('h2');
        success.scrollIntoView({ behavior: 'instant', block: 'start' });      // 긴 양식 맨 아래에서 눌러도 접수 안내가 바로 보이게(움직임이 멈추는 환경 대비)
        if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
      })
      .catch(function () {
        statusBox.className = 'form-status is-error';
        statusBox.textContent = MSG[lang()].fail;
        submitBtn.disabled = false;
        labels.forEach(function (l, i) { l.textContent = original[i]; });
        statusBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      })
      .then(function () { submitBtn.removeAttribute('aria-busy'); });
  });
})();
