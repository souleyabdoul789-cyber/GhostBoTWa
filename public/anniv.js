/* Décor du 1er janvier (heure de Niamey). Aperçu : ?anniv=1. Disparaît seul le 2. */
(function () {
  var day = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Niamey', day: '2-digit', month: '2-digit' }).format(new Date());
  if (day !== '01/01' && !/[?&]anniv=1/.test(location.search)) return;
  var css = document.createElement('style');
  css.textContent = ':root{--bg:#0b0a12!important;--panel:#15121f!important;--ink:#fdf6ec!important;--mut:#c9bfd4!important;--line:#322a44!important;--acc:#e9c46a!important;--acc-ink:#1a1205!important;--acc-soft:#2a2238!important;--bubble:#221c31!important}body{background:#0b0a12!important}'
    + '#an{position:relative;text-align:center;padding:64px 20px 44px;color:#fdf6ec;background:radial-gradient(ellipse at 50% 0,#3a2a52,#0b0a12 72%)}#an h2{font:800 clamp(34px,9vw,68px)/1.08 Georgia,serif;margin:0 0 12px;background:linear-gradient(100deg,#f6e3a1,#fff,#e9a6c1,#f6e3a1);background-size:300%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:anS 7s linear infinite}@keyframes anS{to{background-position:300%}}'
    + '#an .b{border:0;border-radius:99px;padding:15px 26px;font:700 16px system-ui;background:#e9c46a;color:#1a1205;cursor:pointer;margin:8px}#an input,#an textarea{box-sizing:border-box;display:block;width:100%;max-width:420px;margin:10px auto;padding:13px;border-radius:12px;border:1px solid #4a3d66;background:#15121f;color:#fdf6ec;font:16px system-ui}#an ul{list-style:none;padding:0;max-width:520px;margin:24px auto}#an li{background:#15121fcc;border:1px solid #322a44;border-radius:14px;padding:14px;margin:10px 0;animation:anU .8s both}@keyframes anU{from{opacity:0;transform:translateY(20px)}}#anC{position:fixed;inset:0;pointer-events:none;z-index:50}';
  document.head.appendChild(css);
  var box = document.createElement('section'); box.id = 'an';
  box.innerHTML = '<h2>Joyeux anniversaire,<br>Ghost</h2><p>Ce 1er janvier est le sien. Offre-lui une fleur et un mot.</p><button class="b" id="anF">Offrir une fleur</button><p id="anN"></p><input id="anW" maxlength="30" placeholder="Ton nom"><textarea id="anT" maxlength="200" rows="3" placeholder="Ton message pour Ghost"></textarea><button class="b" id="anE">Envoyer mes vœux</button><p id="anM" role="status"></p><ul id="anL"></ul>';
  document.body.insertBefore(box, document.body.firstChild);
  var c = document.createElement('canvas'); c.id = 'anC'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
  var x = c.getContext('2d'), P = [], colors = ['#f4a6c0', '#ffd1dc', '#f6e3a1', '#fff', '#e58aac'];
  var size = function () { c.width = innerWidth; c.height = innerHeight; }; size(); addEventListener('resize', size);
  function petal(burst) { return { x: burst ? innerWidth / 2 : Math.random() * innerWidth, y: burst ? innerHeight * .55 : -20 - Math.random() * innerHeight, vx: burst ? (Math.random() - .5) * 9 : (Math.random() - .5), vy: burst ? -Math.random() * 9 - 2 : .6 + Math.random(), r: 4 + Math.random() * 7, a: Math.random() * 6, s: (Math.random() - .5) * .05, c: colors[Math.random() * colors.length | 0], burst: burst }; }
  for (var i = 0; i < 55; i++) P.push(petal());
  var still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  (function draw() {
    x.clearRect(0, 0, c.width, c.height);
    for (var i = P.length - 1; i >= 0; i--) {
      var p = P[i]; p.a += p.s; p.x += p.vx + Math.sin(p.a) * .6; p.y += p.vy; if (p.burst) p.vy += .12;
      if (p.y > c.height + 30) { if (p.burst) { P.splice(i, 1); continue; } P[i] = petal(); P[i].y = -20; }
      x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.globalAlpha = .85; x.beginPath(); x.ellipse(0, 0, p.r, p.r * .55, 0, 0, 7); x.fill(); x.restore();
    }
    if (!still) requestAnimationFrame(draw);
  })();
  var $ = function (i) { return document.getElementById(i); };
  $('anF').onclick = function () { for (var i = 0; i < 70; i++) P.push(petal(true)); this.textContent = 'Fleur offerte'; };
  function load() { fetch('/api/pay?a=wishes').then(function (r) { if (!r.ok) return fetch('/api/pay/wishes'); return r; }).then(function (r) { return r.json(); }).then(function (d) {
    $('anN').textContent = d.count ? d.count + (d.count > 1 ? ' vœux déjà reçus' : ' vœu déjà reçu') : ''; $('anL').textContent = '';
    (d.wishes || []).forEach(function (w) { var li = document.createElement('li'); li.textContent = w.text + ' — ' + w.name; $('anL').appendChild(li); }); }).catch(function () {}); }
  load();
  $('anE').onclick = function () {
    var body = JSON.stringify({ name: $('anW').value, text: $('anT').value }), o = { method: 'POST', headers: { 'content-type': 'application/json' }, body: body };
    fetch('/api/pay?a=wishes', o).then(function (r) { return r.status === 404 ? fetch('/api/pay/wishes', o) : r; }).then(function (r) { return r.json(); }).then(function (d) {
      $('anM').textContent = d.ok ? 'Merci. Tes vœux sont bien arrivés.' : d.error; if (d.ok) { $('anT').value = ''; $('anF').click(); load(); } }).catch(function () { $('anM').textContent = 'Réessaie dans un instant.'; });
  };
})();
