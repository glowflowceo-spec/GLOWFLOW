/* 회사 소개: 글로우플로우 탄생 배경(README §77)
   그림이나 이름표를 누르면 그 부품이 켜지며 뜻이 나타나고, 스위치를 누르면 손잡이가 내려가 닿은 자리에서 빛이 전선과 로고의 선을 달려 전구가 켜집니다.
   꺼진 그림과 켜진 그림은 <picture> 그대로 두고, 움직이는 동안만 그 위의 캔버스(.nm-fx)에 그립니다. 좌표는 css/site.css 의 .nm-* 와 같은 칸(넓은 화면 1920×980, 세로 800×1240)입니다.
   이 파일은 _tools/name_scene/mkjs.py 가 lamp.src.js 에 전선과 로고 선의 자리를 채워 만듭니다. 고칠 때는 lamp.src.js 를 고치고 다시 만듭니다. */
(function () {
  'use strict';
  var doc = document, lamp = doc.querySelector('[data-lamp]');
  if (!lamp) return;
  var sec = lamp.closest('section') || lamp.parentNode, view = lamp.querySelector('.nm-view'), cv = lamp.querySelector('.nm-fx'), off = lamp.querySelector('.nm-off img'), lit = lamp.querySelector('.nm-on img');
  var c = cv && cv.getContext ? cv.getContext('2d') : null;
  var calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var wideMQ = window.matchMedia('(min-width:1200px)');
  /* ‘눌러 보세요’가 옮겨 다니는 차례. 스위치는 언제든 누를 수 있고, 켜면 남은 뜻도 빛과 함께 모두 나타납니다. */
  var ORDER = ['battery', 'wire', 'glass', 'filament', 'gas', 'switch'];
  var GOLD = '255,190,92', HOT = '255,241,208', COOL = '150,182,255';
  var SCENE = {
    wide: { name: 'wide', x: 0, y: 30, w: 1920, h: 980, k: 1, bulb: [1150, 140, 430, 662], lin0: 0, src: 'images/web/name-lever-wide.webp', spr: [700, 546, 420, 330],
      feed: [[-60,800],[-41.6,801.3],[-23.2,802.5],[-4.9,803.9],[13.5,805.4],[31.8,807.4],[50,810.3],[68.2,813],[86.6,814.2],[105,814.4],[123.3,812],[139.8,804.2],[153.6,791.9],[166.5,778.8]],
      a: [[491.8,778.8],[503,790],[514.6,800.7],[527.6,809.7],[542.1,815.9],[557.2,820.5],[572.7,824],[588.3,826.4],[604.1,827.7],[619.9,828.1],[635.7,827.5],[651.4,825.8],[666.8,822.2],[681.6,816.8],[696.3,810.8],[711,804.9],[725.4,798.5],[740.4,793.5],[755.9,790.3],[771.5,787.7]], lever: [[770.1,752.9],[973.9,752.9]],
      b: [[984.9,791.7],[999.1,794.6],[1013.2,797.8],[1027,802.3],[1040.2,808.3],[1053.4,814.4],[1066.9,819.5],[1080.7,823.9],[1094.9,827.2],[1109.3,828],[1123.7,826.4],[1137.9,823.3],[1151.8,819.2],[1165.4,814.2],[1178.5,808.1],[1191.2,801],[1203.6,793.5],[1216,786]],
      out: [[1402,786],[1428.8,796.3],[1456.1,805.2],[1484.2,811],[1512.6,815.3],[1541.1,818.6],[1569.7,821.2],[1598.3,823.2],[1627,824.4],[1655.7,825.3],[1684.4,825.8],[1713.2,826],[1741.9,825.8],[1770.6,825.2],[1799.3,824.2],[1828,823],[1856.6,821.7],[1885.3,820.3],[1914,818.8],[1942.7,817.2],[1971.3,815.6],[2000,814]],
      bat: [328, 745, 250, 150], body: [187, 689, 276, 118], end: 18, sw: [896, 770, 250, 150], lev: [906, 742, 192, 56], hit: [974, 751], time: [270, 540, 420], near: 34,
      boxSw: [716, 590, 1090, 852], boxBat: [136, 660, 504, 852],
      at: { battery: [290, 748], wire: [628, 826], 'switch': [1010, 634], glass: [1166, 318], gas: [1258, 532], filament: [1412, 462] } },
    tall: { name: 'tall', x: 560, y: -290, w: 800, h: 1240, k: .84, bulb: [905, -262, 400, 616], lin0: .0834, src: 'images/web/name-lever-tall.webp', spr: [1090, 658, 264, 204],
      feed: null,
      a: [[813.3,794.5],[825.6,807.2],[841.8,814.4],[858.9,819.3],[876.2,823.1],[893.8,825.8],[911.5,827.5],[929.3,828.4],[947,828.8],[964.8,828.9],[982.6,828.7],[1000.4,828.1],[1018.1,827.1],[1035.8,825.2],[1053.3,822.2],[1070.7,818.3],[1087.9,814],[1105.1,809.4],[1121.6,803.1],[1139.1,799.8]], lever: [[1140.9,779],[1261.7,779]],
      b: [[1268.5,802.3],[1289.4,807.1],[1310.4,810.5],[1324.8,795.5],[1332.4,775.3],[1336.9,754.3],[1338.6,732.8],[1338.5,711.3],[1336.3,689.9],[1331.6,668.9],[1324.2,648.7],[1315.1,629.2],[1304.7,610.4],[1293,592.3],[1280,575.1],[1265.1,559.6],[1249.1,545.2],[1232.9,531],[1217.4,516.1],[1203.3,499.8],[1189.5,483.3],[1176.5,466.2],[1164.9,448],[1155.9,428.5],[1150.1,407.8],[1146.1,386.6],[1143.1,365.3],[1140,344]],
      out: [[966,344],[962.4,366.2],[958.3,388.3],[951.4,409.7],[939.7,428.9],[924.8,445.7],[908.2,460.9],[890.6,474.9],[872.2,487.9],[852.9,499.4],[832.8,509.6],[812.4,519],[791.9,528.3],[771.6,538],[751.7,548.5],[731.8,559.1],[712.1,569.9],[692.6,581.1],[673.6,593.1],[655.4,606.5],[638.6,621.5],[623.2,637.8],[609.4,655.6],[597.1,674.5],[587.1,694.6],[580.2,716],[577.1,738.2],[581.1,760],[597.9,774.7],[618.1,783.8]],
      bat: [712, 770, 160, 100], body: [636, 739.5, 157.5, 72], end: 9, sw: [1214, 786, 150, 96], lev: [1222, 772, 116, 36], hit: [1262, 779], time: [350, 520, 480], near: 44,
      boxSw: [1100, 660, 1350, 870], boxBat: [585, 700, 836, 870],
      at: { battery: [700, 770], wire: [964, 828], 'switch': [1284, 707], glass: [1004, -192], gas: [1022, 98], filament: [987, -30] } }
  };
  /* 로고의 선: 끝점에서 밑동을 돌아 유리 테두리 끝까지(전구 칸에 대한 비율) */
  var LOGO_BASE = 0.419, LOGO = [[0.1394,0.9495],[0.1793,0.9474],[0.2192,0.9447],[0.2592,0.9431],[0.2992,0.9415],[0.3392,0.9398],[0.3792,0.9379],[0.4191,0.936],[0.4591,0.934],[0.4991,0.9319],[0.5373,0.9262],[0.5621,0.9063],[0.5619,0.8809],[0.5345,0.8642],[0.4945,0.8648],[0.4546,0.8672],[0.4147,0.8699],[0.3748,0.8724],[0.335,0.8752],[0.2951,0.878],[0.2551,0.8798],[0.2236,0.868],[0.2163,0.843],[0.2344,0.8202],[0.2728,0.8134],[0.3126,0.8103],[0.3525,0.8078],[0.3924,0.8054],[0.4323,0.8028],[0.4722,0.8003],[0.512,0.7977],[0.5519,0.795],[0.5916,0.7914],[0.6246,0.7788],[0.6397,0.7552],[0.627,0.731],[0.5908,0.7252],[0.5508,0.7274],[0.511,0.7304],[0.4712,0.7337],[0.4315,0.7369],[0.3916,0.7399],[0.3518,0.7429],[0.312,0.746],[0.2722,0.7489],[0.2323,0.7514],[0.1966,0.745],[0.1837,0.721],[0.1841,0.6949],[0.1846,0.6689],[0.1851,0.6428],[0.1867,0.6168],[0.1852,0.5908],[0.1663,0.5684],[0.1391,0.5493],[0.1127,0.5297],[0.0883,0.5091],[0.0675,0.4868],[0.0512,0.4631],[0.0404,0.438],[0.0339,0.4123],[0.0309,0.3863],[0.0311,0.3603],[0.0368,0.3345],[0.0445,0.309],[0.054,0.2837],[0.0665,0.2589],[0.0816,0.2348],[0.1,0.2117],[0.1217,0.1898],[0.1449,0.1685],[0.1709,0.1487],[0.199,0.1302],[0.2286,0.1126],[0.26,0.0964],[0.2931,0.0817],[0.3278,0.0687],[0.3639,0.0574],[0.4011,0.0477],[0.4392,0.0396],[0.4782,0.0336],[0.5178,0.0297],[0.5578,0.0279],[0.5978,0.0265],[0.6379,0.0275],[0.6774,0.0318],[0.7161,0.0385],[0.7535,0.0479],[0.7883,0.0607],[0.8206,0.0762],[0.8499,0.0939],[0.8745,0.1144],[0.8941,0.1371],[0.9089,0.1613],[0.9194,0.1864],[0.9255,0.2122],[0.927,0.2382],[0.9245,0.2642],[0.919,0.29],[0.9098,0.3153],[0.897,0.34],[0.8809,0.3638],[0.8615,0.3866],[0.8397,0.4084],[0.8155,0.4292],[0.7899,0.4492],[0.7641,0.4692],[0.7383,0.4891],[0.7163,0.5109],[0.6976,0.5339],[0.6817,0.5577],[0.6664,0.5818],[0.6531,0.6064],[0.6499,0.6322],[0.6253,0.6507],[0.5855,0.654],[0.5457,0.6572],[0.506,0.6603],[0.4662,0.6638],[0.4265,0.6674]];
  /* 손잡이 그림 열여섯 칸: s 는 또렷한 그림, b 는 움직임 잔상 그림(숫자는 각도) */
  var FRAMES = [['s', 0], ['s', 1.5], ['s', 24], ['s', 25.5], ['s', 27], ['s', 28.5], ['s', 30], ['s', 31.5], ['b', 3], ['b', 6], ['b', 9], ['b', 12], ['b', 15], ['b', 18], ['b', 21], ['b', 25.5]];

  /* ---------- 길: 점 목록을 길이로 재어 원하는 만큼만 그리기 ---------- */
  function route(p) {
    var l = [0], i;
    for (i = 1; i < p.length; i++) l[i] = l[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    return { p: p, l: l, n: l[l.length - 1] };
  }
  function point(R, d) {
    var i = 1, q, a, b;
    d = Math.max(0, Math.min(R.n, d));
    while (i < R.l.length - 1 && R.l[i] < d) i++;
    q = (d - R.l[i - 1]) / (R.l[i] - R.l[i - 1] || 1); a = R.p[i - 1]; b = R.p[i];
    return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
  }
  function trace(g, R, d0, d1) {
    var pts, i;
    d0 = Math.max(0, d0); d1 = Math.min(R.n, d1);
    if (d1 - d0 < .5) return false;
    pts = [point(R, d0)];
    for (i = 0; i < R.p.length; i++) if (R.l[i] > d0 && R.l[i] < d1) pts.push(R.p[i]);
    pts.push(point(R, d1));
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
    g.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    return true;
  }
  Object.keys(SCENE).forEach(function (n) {
    var s = SCENE[n], b = s.bulb, logo = LOGO.map(function (p) { return [b[0] + p[0] * b[2], b[1] + p[1] * b[3]]; }), i0 = Math.round(s.lin0 * (logo.length - 1));
    s.logo = route(logo.slice(i0));                                   /* 밑동에서 유리 테두리 끝까지 */
    s.glassAt = Math.max(0, (LOGO_BASE - s.lin0) / (1 - s.lin0)) * s.logo.n;
    s.main = route(s.a.concat(s.lever, s.b));                          /* 전지 → 전선 → 손잡이 → 전선 → 전구 밑동 */
    s.La = route(s.a).n;
    s.back = route((i0 ? logo.slice(0, i0 + 1).reverse() : []).concat(s.out));      /* 전구에서 나가는 선(세로 장면은 전지로 돌아옴) */
    s.pre = s.feed ? route(s.feed) : null;
    s.heart = [b[0] + b[2] * .5, b[1] + b[3] * .36];
  });

  /* ---------- 상태 ---------- */
  var S = null, V = null, power = false, touched = false, opened = {}, el = {}, tw = [], fx = [], raf = 0, last = 27, spr = {}, msk = null, tints = null, mk = doc.createElement('canvas'), m = mk.getContext && mk.getContext('2d'), bt = doc.createElement('canvas'), bc = bt.getContext && bt.getContext('2d');
  function dark() { return { bat: 0, pre: 0, pos: 0, logo: 0, sw: 0, let: 0, gls: 0, back: 0, amb: 0, pw: 1, chg: 0, rim: 0, gas: 0, heat: 0, lev: 27 }; }
  V = dark();
  ORDER.forEach(function (k) { el[k] = { all: [].slice.call(lamp.querySelectorAll('[data-part="' + k + '"]')), btn: lamp.querySelector('.nm-p--' + k + ' .nm-b') }; });
  function mark(k, cls, v) { el[k].all.forEach(function (n) { if (v) n.classList.add(cls); else n.classList.remove(cls); }); }
  function guide() {
    var left = ORDER.filter(function (k) { return !opened[k]; });
    lamp.setAttribute('data-next', power ? '' : (left[0] || 'switch'));
    lamp.classList[left.length < 2 ? 'add' : 'remove']('is-ready');
  }
  function open(k) {
    if (!opened[k]) { opened[k] = true; mark(k, 'is-open', true); if (k !== 'switch') el[k].btn.setAttribute('aria-expanded', 'true'); }
    mark(k, 'is-lit', true); guide();
  }
  function words(flow, glow) { sec.classList[flow ? 'add' : 'remove']('is-flow'); sec.classList[glow ? 'add' : 'remove']('is-glow'); }
  function pressed() { el['switch'].btn.setAttribute('aria-pressed', power ? 'true' : 'false'); }

  /* ---------- 시간 ---------- */
  var E = {
    lin: function (p) { return p; }, in2: function (p) { return p * p; }, in15: function (p) { return Math.pow(p, 1.55); },
    out3: function (p) { return 1 - Math.pow(1 - p, 3); }, io: function (p) { return p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }
  };
  function now() { return performance.now(); }
  function to(k, v, wait, d, e) { tw.push({ k: k, s: now() + wait, d: Math.max(1, d), v: v, e: e || E.out3, a: null }); go(); }
  function when(wait, f) { tw.push({ k: '', s: now() + wait, f: f }); go(); }
  function play(d, f, wait) { fx.push({ s: now() + (wait || 0), d: d, f: f }); go(); }
  function stop(keys) { tw = tw.filter(function (t) { return keys && keys.indexOf(t.k) < 0; }); }
  function go() { if (!raf) raf = requestAnimationFrame(tick); }
  function tick(t) {
    raf = 0; t = Math.max(t, now() - 40);
    var keep = [], run = tw, pos0 = V.pos, back0 = V.back, pre0 = V.pre, logo0 = V.logo; tw = [];
    run.forEach(function (w) {
      if (t < w.s) { keep.push(w); return; }
      if (w.f) { w.f(); return; }
      if (w.a === null) w.a = V[w.k];
      var p = Math.min(1, (t - w.s) / w.d);
      V[w.k] = typeof w.v === 'function' ? w.v(p) : w.a + (w.v - w.a) * w.e(p);
      if (p < 1) keep.push(w);
    });
    tw = keep.concat(tw);
    fx = fx.filter(function (f) { return t < f.s + f.d; });
    paint(t, { pos: V.pos - pos0, back: V.back - back0, pre: V.pre - pre0, logo: V.logo - logo0 });
    if (tw.length || fx.length) go(); else rest();
  }
  function rest() {
    if (power) { lamp.classList.add('is-on'); clear(); }
    else if (!V.bat && !V.pos && !V.let && !V.rim && !V.gas && V.lev === 27) clear();
  }

  /* ---------- 그리기 ---------- */
  function clear() { if (c) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); } }
  function rgba(rgb, a) { return 'rgba(' + rgb + ',' + Math.max(0, Math.min(1, a)).toFixed(3) + ')'; }
  function spot(g, x, y, r, rgb, a) {
    if (a <= .004 || r <= 0) return;
    var h = g.createRadialGradient(x, y, 0, x, y, r);
    h.addColorStop(0, rgba(rgb, a)); h.addColorStop(.22, rgba(rgb, a * .62)); h.addColorStop(.5, rgba(rgb, a * .2)); h.addColorStop(1, rgba(rgb, 0));
    g.fillStyle = h; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function blob(g, o, a) {          /* 가장자리가 부드러운 타원 */
    if (a <= .004) return;
    g.save(); g.translate(o[0], o[1]); g.scale(o[2], o[3]);
    var h = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    h.addColorStop(0, rgba('255,255,255', a)); h.addColorStop(.55, rgba('255,255,255', a * .92)); h.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = h; g.fillRect(-1, -1, 2, 2); g.restore();
  }
  function strokes(g, R, d0, d1, rgb, list, a) {
    if (a <= .004 || !trace(g, R, d0, d1)) return;
    g.lineCap = g.lineJoin = 'round';
    list.forEach(function (w) { g.lineWidth = w[0] * S.k; g.strokeStyle = rgba(rgb, w[1] * a); g.stroke(); });
  }
  var WIRE = [[130, .1], [86, .2], [52, .36], [26, 1]];
  function maskLight() {            /* 켜진 그림에서 지금 보일 만큼만 남기는 가리개(4분의 1 크기로 그려 가장자리가 저절로 부드러움) */
    var b = S.bulb, q = V.pw;
    m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-over'; m.globalAlpha = 1; m.clearRect(0, 0, mk.width, mk.height);
    m.setTransform(.25, 0, 0, .25, -S.x * .25, -S.y * .25); m.globalCompositeOperation = 'lighter';
    if (V.amb > 0) { m.fillStyle = rgba('255,255,255', V.amb); m.fillRect(S.x, S.y, S.w, S.h); }
    blob(m, S.bat, V.bat * q * .9); blob(m, S.sw, V.sw);
    if (S.pre) strokes(m, S.pre, 0, V.pre * S.pre.n, '255,255,255', WIRE, q);
    strokes(m, S.main, 0, V.pos, '255,255,255', WIRE, q);
    strokes(m, S.back, 0, V.back * S.back.n, '255,255,255', WIRE, q);
    if (V.rim > 0) { m.save(); m.translate(b[2] * .028, b[3] * .016); strokes(m, S.logo, S.glassAt, S.glassAt + (S.logo.n - S.glassAt) * V.rim, '255,255,255', [[96, .16], [62, 1]], q); m.restore(); }
    if (V.logo > 0) { m.save(); m.translate(b[2] * .028, b[3] * .016); strokes(m, S.logo, 0, V.logo, '255,255,255', [[96, .16], [62, 1]], q); m.restore(); }
    if (msk) {
      if (V.gls > 0) { m.globalAlpha = Math.min(1, V.gls); m.drawImage(msk, 215, 0, 215, 331, b[0], b[1], b[2], b[3]); m.globalAlpha = Math.min(1, V.gls) * .8; m.drawImage(msk, 0, 0, 215, 331, b[0], b[1], b[2], b[3]); }
      if (V.let > 0) { m.globalAlpha = Math.min(1, V.let); m.drawImage(msk, 430, 0, 215, 331, b[0], b[1], b[2], b[3]); }
      m.globalAlpha = 1;
    }
    /* 손잡이가 올라가 있는 동안에는 켜진 그림 속의 내려간 손잡이가 비치지 않게 */
    if (V.sw < 1) { m.globalCompositeOperation = 'destination-out'; blob(m, S.lev, (1 - V.sw) * 1.2); }
  }
  function comet(R, d, len, a, from) {    /* 앞이 밝고 뒤로 갈수록 가늘게 사라지는 빛 */
    var i, h = point(R, d);
    c.lineCap = c.lineJoin = 'round';
    for (i = 7; i > 0; i--) if (trace(c, R, Math.max(from || 0, d - len * i / 7), d)) { c.lineWidth = 26 * S.k; c.strokeStyle = rgba(GOLD, .075 * a); c.stroke(); c.lineWidth = 9 * S.k; c.strokeStyle = rgba(HOT, .17 * a); c.stroke(); }
    if (d <= R.n) { spot(c, h[0], h[1], 120 * S.k, GOLD, .75 * a); spot(c, h[0], h[1], 34 * S.k, HOT, a); }
  }
  function glow(x, y, r, rgb, a) {  /* 전구 둘레로 크게 번지는 빛. 세로 장면은 그림 위아래에 글과 여백이 있어, 가장자리로 갈수록 사라지게 해 잘린 자국을 없앰 */
    if (a <= .004) return;
    if (S.name === 'wide') { spot(c, x, y, r, rgb, a); return; }
    var fade = function (x0, y0, x1, y1, z) { var h = m.createLinearGradient(x0, y0, x1, y1); [0, z * .5, z, 1 - z, 1 - z * .5, 1].forEach(function (p, i) { h.addColorStop(p, 'rgba(0,0,0,' + [0, .3, 1, 1, .3, 0][i] + ')'); }); m.fillStyle = h; m.fillRect(S.x, S.y, S.w, S.h); };
    m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-over'; m.globalAlpha = 1; m.clearRect(0, 0, mk.width, mk.height);
    m.setTransform(.25, 0, 0, .25, -S.x * .25, -S.y * .25); spot(m, x, y, r, rgb, a);
    m.globalCompositeOperation = 'destination-in'; fade(0, S.y, 0, S.y + S.h, .13); fade(S.x, 0, S.x + S.w, 0, .1);
    c.drawImage(mk, S.x, S.y, S.w, S.h);
  }
  function star(x, y, r, a) {       /* 로고의 네 갈래 별과 같은 모양의 반짝임 */
    if (a <= .01) return;
    var i, k = r * .085, q = [[0, -1], [1, 0], [0, 1], [-1, 0], [0, -1]];
    c.beginPath(); c.moveTo(x, y - r);
    for (i = 0; i < 4; i++) { var sx = (q[i][0] + q[i + 1][0]) * k, sy = (q[i][1] + q[i + 1][1]) * k; c.bezierCurveTo(x + sx + q[i][0] * k, y + sy + q[i][1] * k, x + sx + q[i + 1][0] * k, y + sy + q[i + 1][1] * k, x + q[i + 1][0] * r, y + q[i + 1][1] * r); }
    c.fillStyle = rgba(HOT, a); c.fill(); spot(c, x, y, r * .55, HOT, a * .7);
  }
  function cell(base, band, x) {    /* 전지 안에 차오른 빛: 그림 속 전지를 한 번 더 겹쳐 제 색 그대로 밝힘. band 는 지나가는 빛의 세기, x 는 그 자리(0~1) */
    if (!lit.naturalWidth) return;
    var y = S.body, w = bt.width, h = bt.height, z = w / y[2], e = S.end / y[2] * w, g = bc.createLinearGradient((x - .42) * w, 0, (x + .1) * w, 0);
    bc.globalCompositeOperation = 'source-over'; bc.clearRect(0, 0, w, h); bc.save(); bc.beginPath(); bc.ellipse(e, h / 2, e, h / 2, 0, Math.PI / 2, Math.PI * 1.5); bc.ellipse(w - e, h / 2, e, h / 2, 0, -Math.PI / 2, Math.PI / 2); bc.closePath(); bc.clip();
    bc.drawImage(lit, (S.x - y[0]) * z, (S.y - y[1]) * z, S.w * z, S.h * z); bc.restore();      /* 원본 크기는 화면 배율에 따라 달라 보이므로 그림 전체를 놓고 오려 냄 */
    g.addColorStop(0, rgba(HOT, base)); g.addColorStop(.8, rgba(HOT, Math.max(base, band))); g.addColorStop(1, rgba(HOT, base));
    bc.globalCompositeOperation = 'destination-in'; bc.fillStyle = g; bc.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'lighter'; c.drawImage(bt, y[0], y[1], y[2], y[3]); c.globalAlpha = .55; c.drawImage(bt, y[0], y[1], y[2], y[3]); c.globalAlpha = 1; c.globalCompositeOperation = 'screen';
    if (base) spot(c, y[0] + y[2] * .98, y[1] + y[3] * .5, y[2] * .5, GOLD, base * .55);
  }
  function lever(t) {
    var i = spr[S.name], a = V.lev, d = Math.abs(a - last), best = 0, n = 99, mid = (a + last) / 2;
    last = a;
    if (!i || !i.naturalWidth || (a === 27 && d < .01)) return;
    FRAMES.forEach(function (f, j) {          /* 빠르게 움직일 때는 잔상이 있는 그림, 느릴 때는 또렷한 그림 */
      var fast = f[0] === 'b'; if (fast !== (d > 2.4)) return;
      var e = Math.abs(f[1] - (fast ? mid : a)); if (e < n) { n = e; best = j; }
    });
    var w = i.naturalWidth / 4, h = i.naturalHeight / 4, o = S.spr;
    c.drawImage(i, (best % 4) * w, Math.floor(best / 4) * h, w, h, o[0], o[1], o[2], o[3]);
  }
  function paint(t, move) {
    if (!c || !S) return;
    if (!ready()) { clear(); return; }
    var k = cv.width / S.w, any = V.bat || V.pos || V.logo || V.let || V.gls || V.amb || V.sw || V.back || V.pre, b = S.bulb, on = lamp.classList.contains('is-on');
    clear(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    if (!on) {
      if (any && lit.naturalWidth) {
        c.drawImage(lit, 0, 0, cv.width, cv.height);
        if (V.amb < 1 || V.sw < 1) { maskLight(); c.globalCompositeOperation = 'destination-in'; c.drawImage(mk, 0, 0, cv.width, cv.height); }
      }
      c.setTransform(k, 0, 0, k, -S.x * k, -S.y * k); c.globalCompositeOperation = 'destination-over'; lever(t);
    }
    c.setTransform(k, 0, 0, k, -S.x * k, -S.y * k); c.globalCompositeOperation = 'screen';      /* 더하기로 겹치면 레몬빛이 돌아 screen 으로 */
    if (V.chg > 0) cell(V.chg, 0, 0);
    if (tints) {
      if (V.gas > 0) { c.globalAlpha = Math.min(1, V.gas); c.drawImage(tints.gas, b[0], b[1], b[2], b[3]); c.globalAlpha = 1; }
      if (V.heat > 0) { c.globalAlpha = Math.min(1, V.heat); c.drawImage(tints.let, b[0], b[1], b[2], b[3]); c.globalAlpha = Math.min(1, V.heat) * .35; c.drawImage(tints.let, b[0] - b[2] * .05, b[1] - b[3] * .035, b[2] * 1.1, b[3] * 1.07); c.globalAlpha = 1; glow(S.heart[0], S.heart[1], 430 * S.k, GOLD, V.heat * .55); }
    }
    if (move.pre > 0) comet(S.pre, V.pre * S.pre.n, 200, 1);
    if (move.pos > 0) comet(S.main, V.pos, 230 * S.k, 1);
    if (move.logo > 0) comet(S.logo, V.logo, 420 * S.k, 1);
    if (move.back > 0) comet(S.back, V.back * S.back.n, 260 * S.k, 1);
    fx.forEach(function (f) { if (t >= f.s) f.f((t - f.s) / f.d); });
  }

  /* ---------- 눌렀을 때의 작은 효과 ---------- */
  function ripple(k, rgb) {
    var p = S.at[k];
    play(560, function (q) { var a = Math.pow(1 - q, 1.6); c.beginPath(); c.arc(p[0], p[1], (16 + 74 * E.out3(q)) * S.k, 0, 7); c.lineWidth = (1 - q) * 7 * S.k + .5; c.strokeStyle = rgba(rgb, a * .8); c.stroke(); spot(c, p[0], p[1], 110 * S.k, rgb, a * .5); });
  }
  function sparks(x, y, n, force) {
    var L = [], i, r, v;
    for (i = 0; i < n; i++) { r = (-.5 + (i + .5) / n + (Math.random() - .5) * .12) * Math.PI * 1.25 - Math.PI / 2; v = force * (.45 + Math.random() * .75); L.push([Math.cos(r) * v, Math.sin(r) * v, .55 + Math.random() * .45]); }
    play(480, function (q) {
      var s = q * .48; c.lineCap = 'round';
      L.forEach(function (o) {
        var p = q / o[2], z = Math.max(0, s - .034), f = function (u) { return [x + o[0] * u * S.k, y + (o[1] * u + 1500 * u * u) * S.k]; }, a, b;
        if (p >= 1) return;
        a = f(z); b = f(s); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineWidth = (1 - p) * 4.6 * S.k + .6; c.strokeStyle = rgba(HOT, (1 - p) * .95); c.stroke();
      });
    });
  }
  function flash(x, y, r, d) { play(d, function (q) { var a = Math.pow(1 - q, 1.9); spot(c, x, y, r * (1.1 + .9 * q) * S.k, GOLD, a * .9); spot(c, x, y, r * .5 * S.k, HOT, a); star(x, y, r * (.86 - .5 * q) * S.k, a); }); }
  function glints() { [[.79, .185, 88, 0], [.615, .212, 60, 90]].forEach(function (g) { play(560, function (q) { var b = S.bulb; star(b[0] + g[0] * b[2], b[1] + g[1] * b[3], g[2] * S.k * Math.sin(Math.PI * Math.min(1, q * 1.15)), Math.sin(Math.PI * q)); }, g[3]); }); }
  function sweep() {                /* 전지: 빛이 왼쪽 끝에서 오른쪽 끝으로 차오름 */
    play(520, function (q) { cell(0, 1, -.1 + 1.5 * E.io(q)); });
  }
  function rim() { play(900, function (q) { var L = S.logo.n - S.glassAt, h = S.glassAt + L * 1.3 * E.io(q); if (h - 420 * S.k < S.logo.n) comet(S.logo, h, 420 * S.k, Math.min(1, (S.logo.n + 420 * S.k - h) / (420 * S.k)), S.glassAt); if (!power) V.rim = Math.max(V.rim, Math.min(1, (h - S.glassAt) / L)); }); }
  function kick(frames, d) { if (view.animate) view.animate(frames, { duration: d, easing: 'ease-out' }); }
  function shake() { kick([{ transform: 'none' }, { transform: 'translate(1px,4px)' }, { transform: 'translate(-1px,-2px)' }, { transform: 'translate(0,1px)' }, { transform: 'none' }], 190); }
  function through(from) {          /* 켜진 뒤에 누르면 그 자리에서 전구까지 빛이 한 번 더 달려감 */
    var a = S.main, z = S.logo, d0 = from, n = a.n - d0 + z.n, T = 620;
    play(T, function (q) { var d = d0 + n * E.in15(q); if (d < a.n) comet(a, d, 260 * S.k, .95); else comet(z, d - a.n, 420 * S.k, .95); });
    to('heat', function (p) { return p < .12 ? p / .12 * .85 : .85 * Math.pow(1 - (p - .12) / .88, 2); }, T - 60, 760); setTimeout(function () { if (power) glints(); }, T);
  }
  var act = {
    battery: function () { ripple('battery', GOLD); sweep(); if (power) { through(0); return; } to('bat', 1, 60, 300); to('chg', function (p) { return p < .35 ? p / .35 : 1 - (p - .35) / .65 * .5; }, 150, 900); },
    wire: function () {
      ripple('wire', GOLD); words(true, sec.classList.contains('is-glow'));
      if (power) { through(0); return; }
      to('bat', 1, 0, 160); stop(['pos']); V.pos = 0; to('pos', S.La * .95, 40, 480, E.io);
      /* 스위치가 끊겨 있어 그 앞에서 멈춤 */
      when(520, function () { var p = point(S.main, S.La * .95); flash(p[0], p[1], 62, 260); sparks(p[0], p[1], 6, 330); });
    },
    glass: function () { ripple('glass', COOL); rim(); },
    gas: function () {              /* 천천히 두 번 숨 쉬듯 차오름 */
      ripple('gas', COOL);
      if (power) to('heat', function (p) { return Math.pow(Math.sin(Math.PI * p), 2) * .7; }, 0, 1500);
      else to('gas', function (p) { return p < .3 ? E.io(p / .3) : .68 + .32 * Math.cos((p - .3) / .7 * Math.PI * 2) - (p > .65 ? (p - .65) / .35 * .32 : 0); }, 0, 2600);
    },
    filament: function () {
      ripple('filament', GOLD); words(sec.classList.contains('is-flow'), true); glints();
      if (power) { to('heat', function (p) { return .9 * Math.pow(1 - p, 2); }, 0, 900); return; }
      to('let', function (p) { return p < .12 ? p / .12 * .8 : p < .26 ? .25 : p < .4 ? .95 : .95 - (p - .4) / .6 * .33; }, 0, 620);
      to('heat', function (p) { return p < .4 ? .3 * p / .4 : .3 * (1 - (p - .4) / .6); }, 60, 760);
    }
  };

  /* ---------- 스위치 ---------- */
  function powerOn() {
    var hit = S.hit, t0 = V.lev > 3 ? 115 : 0, t1 = t0 + S.time[0], t2 = t1 + S.time[1], t3 = t2 + 190, far = S.main.n, start = Math.max(V.pos, 0), from = route(S.a.concat([S.lever[0]])).n;
    power = true; stop(); pressed(); guide(); sec.classList.remove('is-off'); V.pw = 1;
    lamp.classList.add('is-busy');
    to('lev', 0, 0, t0 || 1, E.in2);
    to('bat', 1, 0, 120); to('chg', 0, 0, 500); if (S.pre) to('pre', 1, 0, t0 + 60, E.lin);
    V.pos = start; to('pos', from, 0, Math.max(40, t0 - 5), E.in2);
    when(20, function () { open('battery'); }); when(t0 * .6, function () { open('wire'); });
    when(t0, function () {
      flash(hit[0], hit[1], 128, 340); sparks(hit[0], hit[1], 15, 620); shake(); open('switch'); words(true, false);
      if (touchLast && navigator.vibrate) try { navigator.vibrate(12); } catch (e) {}
    });
    to('sw', 1, t0, 60, E.lin); to('amb', .2, t0, 110);
    to('pos', far, t0 + 8, S.time[0] - 8, E.in15); to('logo', S.logo.n, t1, S.time[1], E.in15);
    to('amb', .34, t1, S.time[1], E.lin); to('gas', 0, t1, 300);
    to('let', function (p) { return p < .22 ? .9 * p / .22 : p < .55 ? .22 : .22 + .78 * (p - .55) / .45; }, t2 - 40, 230);
    when(t2 - 40, function () { open('filament'); });
    when(t3, function () {          /* 전구가 확 켜지는 순간 */
      var h = S.heart; lamp.classList.add('is-lit'); lamp.classList.remove('is-burst'); void lamp.offsetWidth; lamp.classList.add('is-burst'); words(true, true); glints();
      play(1000, function (q) { glow(h[0], h[1], (420 + 520 * E.out3(q)) * S.k, GOLD, .85 * Math.pow(1 - q, 2.2)); });
      kick([{ transform: 'none' }, { transform: 'scale(1.016)' }, { transform: 'none' }], 560);
    });
    to('heat', function (p) { return p < .1 ? p / .1 : Math.pow(1 - (p - .1) / .9, 1.8); }, t3 - 40, 1250);
    to('gls', 1, t3 - 20, 120, E.lin); to('amb', 1, t3, 260); to('back', 1, t3 + 20, S.time[2], E.lin);
    when(t3 + 120, function () { open('gas'); }); when(t3 + 230, function () { open('glass'); lamp.classList.remove('is-busy'); });
  }
  function powerOff() {
    power = false; stop(); fx = []; pressed(); words(false, false);
    lamp.classList.remove('is-lit', 'is-burst', 'is-busy');
    V = { bat: 1, pre: 1, pos: S.main.n, logo: S.logo.n, sw: 1, let: 1, gls: 1, back: 1, amb: 1, pw: 1, chg: 0, rim: 0, gas: 0, heat: .5, lev: 0 }; last = 0;
    paint(now(), {}); lamp.classList.remove('is-on');
    flash(S.hit[0], S.hit[1], 80, 200); sparks(S.hit[0], S.hit[1], 6, 380);
    to('sw', 0, 0, 45, E.lin); to('lev', 31.5, 0, 125); to('lev', 25.5, 130, 95, E.io); to('lev', 28.5, 230, 90, E.io); to('lev', 27, 325, 80, E.io);
    to('pw', 0, 30, 170, E.lin); to('amb', 0, 20, 260); to('heat', 0, 0, 420); to('gls', 0, 40, 340);
    to('let', function (p) { return p < .15 ? 1 - p / .15 * .45 : .55 * Math.pow(1 - (p - .15) / .85, 1.5); }, 0, 900);       /* 필라멘트에 남은 빛 */
    ORDER.forEach(function (k) { mark(k, 'is-lit', false); });
    when(905, function () { var l = V.lev; V = dark(); V.lev = l; });
    guide();
  }

  /* ---------- 준비 ---------- */
  function size() {
    var n = wideMQ.matches ? 'wide' : 'tall', d = Math.min(window.devicePixelRatio || 1, n === 'wide' ? 1.5 : 2), w = view.clientWidth;
    if (!w) return;
    var change = !S || S.name !== n, W = Math.round(Math.min(2200, w * d));
    if (!change && cv.width === W) return;          /* 휴대폰 주소창이 접히고 펴질 때마다 불리므로, 폭이 그대로면 그림을 지우지 않음 */
    S = SCENE[n]; cv.width = W; cv.height = Math.round(cv.width * S.h / S.w); mk.width = S.w / 4; mk.height = S.h / 4; bt.width = Math.round(S.body[2] * cv.width / S.w); bt.height = Math.round(S.body[3] * cv.width / S.w);
    if (change) { stop(); fx = []; V.pos = opened.wire && !power && V.pos ? S.La * .95 : power ? S.main.n : 0; if (power) V.logo = S.logo.n; }
    load();
    if (!raf && !power) paint(now(), {});
  }
  function load() {
    if (!near) return;
    if (!spr[S.name]) { spr[S.name] = new Image(); spr[S.name].src = S.src; }
    if (!msk) {
      var i = new Image();
      i.onload = function () {
        msk = i; tints = {};
        ['let', 'gas'].forEach(function (k) {
          var t = doc.createElement('canvas'), g = t.getContext('2d'), h; t.width = 215; t.height = 331;
          if (k === 'let') g.fillStyle = 'rgb(255,216,150)';
          else { h = g.createRadialGradient(108, 150, 10, 108, 140, 170); h.addColorStop(0, 'rgba(176,202,255,.75)'); h.addColorStop(.6, 'rgba(130,165,255,.42)'); h.addColorStop(1, 'rgba(110,150,255,.16)'); g.fillStyle = h; }
          g.fillRect(0, 0, 215, 331); g.globalCompositeOperation = 'destination-in'; g.drawImage(i, k === 'let' ? 430 : 215, 0, 215, 331, 0, 0, 215, 331);
          if (k === 'gas') { g.globalCompositeOperation = 'destination-out'; g.drawImage(i, 430, 0, 215, 331, 0, 0, 215, 331); }          /* 글자는 물들지 않게 도려냄 */
          tints[k] = t;
        });
      };
      i.src = 'images/web/name-parts.webp';
    }
  }
  /* 켜기 전과 켠 뒤의 그림이 모두 와서 펼쳐진 다음에만 빛을 그림. 그 전에 누르면 뜻만 바로 나옴 */
  var decoded = false;
  function ready() { return decoded && off.naturalWidth > 0 && lit.naturalWidth > 0; }
  function fetchAll() {
    var n = 2;
    [off, lit].forEach(function (i) {
      var done = function () { if (!--n) { decoded = true; warm(); } }, go2 = function () { if (i.decode) i.decode().then(done, done); else done(); };
      i.loading = 'eager'; if (i.complete && i.naturalWidth) go2(); else i.addEventListener('load', go2, { once: true });
    });
  }
  function warm() {                 /* 처음 누를 때 멈칫하지 않도록, 쓸 그림을 보이지 않게 한 번씩 미리 그려 둠 */
    if (!c || !S || raf || power || !ready()) return;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = .003; c.drawImage(lit, 0, 0, cv.width, cv.height);
    if (spr[S.name] && spr[S.name].naturalWidth) c.drawImage(spr[S.name], 0, 0, 64, 64);
    if (tints) { c.drawImage(tints.let, 0, 0, 64, 64); c.drawImage(tints.gas, 0, 0, 64, 64); m.drawImage(msk, 0, 0, 64, 64); }
    c.globalAlpha = 1; paint(now(), {});
  }
  function press(k) {
    touched = true;
    if (!c || calm || !S || !ready()) {      /* 움직임을 줄여 달라고 한 화면이나 그림이 아직 덜 온 때에는 바로 바꿈 */
      if (k !== 'switch') { open(k); return; }
      power = !power; pressed(); lamp.classList[power ? 'add' : 'remove']('is-on'); lamp.classList[power ? 'add' : 'remove']('is-lit'); words(power, power);
      ORDER.forEach(function (n) { if (power) open(n); else mark(n, 'is-lit', false); }); guide(); return;
    }
    if (k === 'switch') { if (power) powerOff(); else powerOn(); } else { open(k); act[k](); }
  }
  /* 누른 자리가 어느 부품인지 */
  function where(e) {
    if (!S) return '';
    var r = view.getBoundingClientRect(), x = S.x + (e.clientX - r.left) / r.width * S.w, y = S.y + (e.clientY - r.top) / r.height * S.h, b = S.bulb, inBox = function (o) { return x > o[0] && y > o[1] && x < o[2] && y < o[3]; }, d, i, p, best = '', n = 1e9;
    if (inBox(S.boxSw)) return 'switch';
    if (inBox(S.boxBat)) return 'battery';
    if (inBox([b[0] - 8, b[1] - 8, b[0] + b[2] + 8, b[1] + b[3] - 30])) { ['glass', 'gas', 'filament'].forEach(function (k) { p = S.at[k]; d = Math.hypot(x - p[0], y - p[1]); if (d < n) { n = d; best = k; } }); return best; }
    for (i = 0; i < S.main.p.length; i++) if (Math.hypot(x - S.main.p[i][0], y - S.main.p[i][1]) < S.near) return 'wire';
    for (i = 0; i < S.back.p.length; i++) if (Math.hypot(x - S.back.p[i][0], y - S.back.p[i][1]) < S.near) return 'wire';
    return '';
  }
  var hover = '', touchLast = false;
  function over(k) {
    if (k === hover) return;
    if (hover) mark(hover, 'is-hover', false);
    if (k) mark(k, 'is-hover', true);
    if (c && !power && !calm && S && ready() && (k === 'switch' || hover === 'switch')) { stop(['lev']); to('lev', k === 'switch' ? 24 : 27, 0, 130); }      /* 손잡이가 살짝 따라 내려옴 */
    hover = k; lamp.style.cursor = k ? 'pointer' : '';
  }
  lamp.addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') { var b = e.target.closest && e.target.closest('.nm-p'); over(b ? b.getAttribute('data-part') : where(e)); } });
  lamp.addEventListener('pointerenter', warm);
  lamp.addEventListener('pointerleave', function () { over(''); });
  lamp.addEventListener('pointerdown', function (e) { touchLast = e.pointerType === 'touch'; });
  lamp.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.nm-b'), k = b ? b.parentNode.parentNode.getAttribute('data-part') : where(e);
    if (k) press(k);
  });

  var near = false;
  sec.classList.add('is-live');
  ORDER.forEach(function (k) { if (k !== 'switch') el[k].btn.setAttribute('aria-expanded', 'false'); });
  pressed(); guide();
  if (calm || !c) { press('switch'); touched = false; return; }
  size();
  window.addEventListener('resize', size);
  if (!('IntersectionObserver' in window)) { near = true; load(); fetchAll(); return; }
  var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); near = true; load(); fetchAll(); } }, { rootMargin: '900px 0px' });
  io.observe(lamp);
  /* 화면에 들어오면 필라멘트가 두 번 깜박여 ‘켤 수 있다’는 것을 알림 */
  var seen = new IntersectionObserver(function (es) {
    if (!es.some(function (e) { return e.isIntersecting; })) return;
    seen.disconnect(); setTimeout(warm, 150);
    when(500, function tease() {
      if (touched) return;
      if (!ready() || !msk) { setTimeout(function () { when(0, tease); }, 400); return; }      /* 그림이 늦게 오면 기다렸다가 */
      to('let', function (p) { return p < .1 ? p * 3.4 : p < .3 ? .06 : p < .42 ? .4 : p < 1 ? .4 * Math.pow(1 - (p - .42) / .58, 2) : 0; }, 0, 1100);
      to('lev', 25.5, 0, 90); to('lev', 28.5, 95, 90, E.io); to('lev', 27, 190, 110, E.io);
    });
  }, { threshold: .45 });
  seen.observe(lamp);
  /* 장면이 화면 가운데에 있는 동안 ‘맨 위로’ 단추를 숨김(휴대폰에서 스위치 설명을 가림) */
  new IntersectionObserver(function (es) { document.documentElement.classList.toggle('nm-inview', es[es.length - 1].isIntersecting); }, { rootMargin: '-35% 0px' }).observe(lamp);
})();
