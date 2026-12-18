(function () {
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Entrada das seções */
  var items = [].slice.call(document.querySelectorAll('[data-reveal]'));
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  /* Malha de pontos animada no painel de abertura */
  var cv = document.getElementById('grid'), ctx = cv.getContext('2d');
  var W = 0, H = 0, dpr = 1, mx = -999, my = -999, running = false, raf = 0, GAP = 26;
  function size() {
    var r = cv.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!running) draw(0);
  }
  function draw(ms) {
    var t = ms / 1000;
    ctx.clearRect(0, 0, W, H);
    for (var y = GAP / 2; y < H; y += GAP) {
      for (var x = GAP / 2; x < W; x += GAP) {
        var wave = Math.sin(x * 0.012 + t * 0.9) + Math.cos(y * 0.018 - t * 0.7) + Math.sin((x + y) * 0.008 + t * 0.5);
        var k = (wave + 3) / 6;
        var dx = x - mx, dy = y - my, near = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 150);
        var rad = 0.7 + k * 1.9 + near * 3;
        var lime = k > 0.72 || near > 0.15;
        ctx.fillStyle = lime ? 'rgba(185,252,1,' + (0.35 + k * 0.5 + near * 0.3).toFixed(2) + ')' : 'rgba(255,255,255,' + (0.1 + k * 0.28).toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(x, y - k * 5, rad, 0, 6.2832); ctx.fill();
      }
    }
  }
  function loop(ms) { draw(ms); if (running) raf = requestAnimationFrame(loop); }
  function start() { if (!running && !reduce) { running = true; raf = requestAnimationFrame(loop); } }
  function stop() { running = false; cancelAnimationFrame(raf); }
  var hero = cv.parentElement;
  hero.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  hero.addEventListener('pointerleave', function () { mx = my = -999; });
  window.addEventListener('resize', size);
  size();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es[0].isIntersecting ? start() : stop(); }).observe(cv);
  } else { start(); }
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });

  /* Troca de telas nos projetos */
  [].forEach.call(document.querySelectorAll('.shot.tabs'), function (box) {
    var imgs = box.querySelectorAll('img'), tabs = box.querySelectorAll('.tabbar button');
    [].forEach.call(tabs, function (t, i) {
      t.addEventListener('click', function () {
        [].forEach.call(tabs, function (o, j) { o.classList.toggle('on', i === j); o.setAttribute('aria-pressed', i === j); imgs[j].classList.toggle('on', i === j); });
      });
    });
  });

  /* Copiar telefone */
  (function () {
    var b = document.getElementById('copy-tel'), t = document.getElementById('tel');
    b.addEventListener('click', function () {
      var ok = function () { b.textContent = 'Copiado'; setTimeout(function () { b.textContent = 'Copiar'; }, 1800); };
      var sel = function () { var r = document.createRange(); r.selectNodeContents(t); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); };
      try { navigator.clipboard.writeText(t.textContent.trim()).then(ok, sel); } catch (e) { sel(); }
    });
  })();

  /* Copiar e-mail */
  var btn = document.getElementById('copy-email');
  var email = document.getElementById('email');
  btn.addEventListener('click', function () {
    var done = function () { btn.textContent = 'Copiado'; setTimeout(function () { btn.textContent = 'Copiar'; }, 1800); };
    var select = function () {
      var r = document.createRange(); r.selectNodeContents(email);
      var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
    };
    try { navigator.clipboard.writeText(email.textContent.trim()).then(done, select); }
    catch (e) { select(); }
  });
})();

(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function onSeen(el, fn) {
    if (!('IntersectionObserver' in window) || reduce) return;
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); fn(); } }, { threshold: .3 });
    io.observe(el);
  }

  /* Barra de progresso da leitura e brilho que segue o mouse */
  var prog = $('#progress'), glow = $('#glow');
  function onScroll() {
    var max = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')';
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    glow.classList.add('on'); glow.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
  }, { passive: true });

  /* Foco de luz e inclinação nos cartões */
  $$('.card, .project').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--px', (x * 100).toFixed(1) + '%'); el.style.setProperty('--py', (y * 100).toFixed(1) + '%');
      if (!reduce && el.classList.contains('card')) { el.style.setProperty('--ry', ((x - .5) * 8).toFixed(2) + 'deg'); el.style.setProperty('--rx', ((.5 - y) * 8).toFixed(2) + 'deg'); }
    });
    el.addEventListener('pointerleave', function () { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
  });

  /* Números que contam até o valor */
  $$('[data-count]').forEach(function (el) {
    var end = +el.getAttribute('data-count'), plain = el.hasAttribute('data-plain');
    var fmt = function (v) { return plain ? String(v) : v.toLocaleString('pt-BR'); };
    onSeen(el, function () {
      var t0 = performance.now(), from = plain ? end - 40 : 0;
      (function tick(now) {
        var k = Math.min(1, (now - t0) / 1400), e = 1 - Math.pow(1 - k, 3);
        el.textContent = fmt(Math.round(from + (end - from) * e));
        if (k < 1) requestAnimationFrame(tick);
      })(t0);
    });
  });

  /* Títulos que se decodificam ao aparecer */
  var GL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ01#/<>_';
  $$('.head h2').forEach(function (el) {
    var txt = el.textContent;
    onSeen(el, function () {
      var f = 0, total = 22;
      var id = setInterval(function () {
        f++;
        var keep = Math.floor(txt.length * f / total), s = txt.slice(0, keep);
        for (var i = keep; i < txt.length; i++) s += txt[i] === ' ' ? ' ' : GL[(Math.random() * GL.length) | 0];
        el.textContent = s;
        if (f >= total) { clearInterval(id); el.textContent = txt; }
      }, 32);
    });
  });

  /* Terminal que digita os comandos */
  (function () {
    var body = $('#term .term-body'); if (!body || reduce) return;
    var lines = $$('p', body), last = lines[lines.length - 1];
    var cmds = lines.filter(function (l) { return l.classList.contains('cmd') && l !== last; });
    var texts = cmds.map(function (c) { return c.textContent; });
    lines.forEach(function (l) { l.style.visibility = 'hidden'; });
    cmds.forEach(function (c) { c.textContent = ''; });
    var i = 0;
    function next() {
      if (i >= lines.length) return;
      var l = lines[i++]; l.style.visibility = 'visible';
      var ci = cmds.indexOf(l);
      if (ci < 0) { setTimeout(next, l === last ? 0 : 320); return; }
      var t = texts[ci], n = 0;
      (function type() { l.textContent = t.slice(0, ++n); if (n < t.length) setTimeout(type, 55); else setTimeout(next, 260); })();
    }
    setTimeout(next, 900);
  })();

  /* Painel da Doca: demonstração com dados fictícios */
  (function () {
    var demo = $('#doca-demo'); if (!demo) return;
    var body = $('#fila-body'), uid = 0, atendidos = 12, t0 = Date.now();
    var DOCAS = ['Recebimento A', 'Recebimento B', 'Expedição A', 'Expedição B'];
    var rows = [
      { h: '08:12', nome: 'Lucas Prado', forn: 'Alfa Aços', tipo: 'Descarga', st: 'doca', doca: 'Recebimento A', min: 46 },
      { h: '08:35', nome: 'Bruna Teixeira', forn: 'Beta Plásticos', tipo: 'Coleta', st: 'caminho', doca: 'Expedição B', min: 38 },
      { h: '08:51', nome: 'Caio Ramos', forn: 'Gama Química', tipo: 'Descarga', st: 'bolsao', min: 27 },
      { h: '09:04', nome: 'Helena Duarte', forn: 'Delta Têxtil', tipo: 'Coleta', st: 'bolsao', min: 14 },
      { h: '09:17', nome: 'Sérgio Antunes', forn: 'Alfa Aços', tipo: 'Descarga', st: 'bolsao', min: 6 }
    ];
    rows.forEach(function (r) { r.id = ++uid; r.born = t0 - r.min * 60000; });
    var ST = { bolsao: ['No bolsão', 'Chamar'], caminho: ['A caminho', 'Chegou na doca'], doca: ['Na doca', 'Finalizar'] };
    function wait(r) { var s = Math.floor((Date.now() - r.born) / 1000), m = Math.floor(s / 60); s %= 60; return (m >= 60 ? Math.floor(m / 60) + 'h ' + (m % 60) + 'm' : m + 'm ' + (s < 10 ? '0' : '') + s + 's'); }
    function cell(tr, txt, cls) { var td = document.createElement('td'); if (cls) td.className = cls; td.textContent = txt; tr.appendChild(td); return td; }
    function render(newId) {
      body.textContent = '';
      rows.forEach(function (r) {
        var tr = document.createElement('tr'); tr.setAttribute('data-id', r.id); if (r.id === newId) tr.className = 'new';
        cell(tr, r.h, 'c-opt'); cell(tr, r.nome); cell(tr, r.forn, 'c-opt'); cell(tr, r.tipo, 'c-opt');
        var st = cell(tr, ''), pill = document.createElement('span'); pill.className = 'pill ' + r.st; pill.textContent = ST[r.st][0] + (r.doca ? ' · ' + r.doca : ''); st.appendChild(pill);
        cell(tr, wait(r), 'wait');
        var a = cell(tr, ''), b = document.createElement('button'); b.type = 'button'; b.className = 'act' + (r.st === 'bolsao' ? '' : ' sec'); b.textContent = ST[r.st][1]; a.appendChild(b);
        b.addEventListener('click', function () { step(r, tr); });
        body.appendChild(tr);
      });
      if (!rows.length) { var tr = document.createElement('tr'), td = cell(tr, 'Fila vazia. Adicione um motorista na aba Motorista.'); td.colSpan = 7; body.appendChild(tr); }
      kpis();
    }
    function step(r, tr) {
      if (r.st === 'bolsao') { r.st = 'caminho'; r.doca = DOCAS[r.id % DOCAS.length]; render(r.id); }
      else if (r.st === 'caminho') { r.st = 'doca'; render(r.id); }
      else { tr.classList.add('out'); atendidos++; setTimeout(function () { rows = rows.filter(function (x) { return x !== r; }); render(); }, 380); }
    }
    function kpis() {
      $('#k-aguard').textContent = rows.filter(function (r) { return r.st === 'bolsao'; }).length;
      $('#k-doca').textContent = rows.filter(function (r) { return r.st !== 'bolsao'; }).length;
      $('#k-atend').textContent = atendidos;
      var mx = rows.reduce(function (m, r) { return Math.max(m, Date.now() - r.born); }, 0), mm = Math.floor(mx / 60000);
      $('#k-maior').textContent = mm >= 60 ? Math.floor(mm / 60) + 'h ' + (mm % 60) + 'm' : mm + 'm';
    }
    setInterval(function () {
      $$('tr[data-id]', body).forEach(function (tr) { var r = rows.filter(function (x) { return x.id == tr.getAttribute('data-id'); })[0]; if (r) $('.wait', tr).textContent = wait(r); });
    }, 1000);

    var HOURS = [['06', 3], ['07', 9], ['08', 18], ['09', 26], ['10', 21], ['11', 17], ['12', 11], ['13', 14], ['14', 12], ['15', 8], ['16', 5], ['17', 2]];
    function bars() {
      var box = $('#bars'), max = 26; box.textContent = '';
      HOURS.forEach(function (hv, i) {
        var d = document.createElement('div'); d.className = 'bar' + (hv[1] === max ? ' peak' : '');
        var em = document.createElement('em'); em.textContent = hv[1];
        var b = document.createElement('i'); b.style.height = (hv[1] / max * 6.6).toFixed(2) + 'rem'; b.style.animationDelay = (i * 45) + 'ms';
        var s = document.createElement('span'); s.textContent = hv[0] + 'h';
        d.appendChild(em); d.appendChild(b); d.appendChild(s); box.appendChild(d);
      });
    }
    function show(tab) {
      $$('.demo-tabs button', demo).forEach(function (b) { var on = b.getAttribute('data-tab') === tab; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      $$('.pane', demo).forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-pane') === tab); });
      if (tab === 'dash') { kpis(); bars(); }
    }
    $$('.demo-tabs button', demo).forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-tab')); }); });
    var tipos = $$('#m-tipos button');
    tipos.forEach(function (b) { b.addEventListener('click', function () { tipos.forEach(function (o) { o.classList.toggle('on', o === b); o.setAttribute('aria-pressed', o === b); }); }); });
    $('#mform').addEventListener('submit', function (e) {
      e.preventDefault();
      var inp = $('#m-nome'), nome = inp.value.trim().slice(0, 28) || 'Motorista visitante', d = new Date();
      var r = { id: ++uid, h: ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2), nome: nome, forn: 'Visitante', tipo: $('#m-tipos .on').textContent, st: 'bolsao', born: Date.now() };
      rows.push(r); inp.value = ''; show('fila'); render(r.id);
    });
    render(); bars();
  })();
})();

(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  /* Anel que segue o mouse */
  var ring = document.getElementById('ring'), rx = 0, ry = 0, tx = 0, ty = 0, live = false;
  addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    tx = e.clientX; ty = e.clientY;
    if (!live) { live = true; rx = tx; ry = ty; ring.classList.add('on'); requestAnimationFrame(follow); }
    ring.classList.toggle('hot', !!(e.target.closest && e.target.closest('a, button, .card, input')));
  }, { passive: true });
  function follow() { rx += (tx - rx) * .18; ry += (ty - ry) * .18; ring.style.transform = 'translate(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px)'; requestAnimationFrame(follow); }

  /* Constelação de fundo em toda a página */
  var cv = document.getElementById('space'), ctx = cv.getContext('2d'), W = 0, H = 0, pts = [], raf = 0, on = false;
  function size() {
    var d = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    var n = Math.max(18, Math.min(70, Math.round(W * H / 26000)));
    pts = []; for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .28, vy: (Math.random() - .5) * .28, l: Math.random() < .18 });
  }
  function frame() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i]; a.x += a.vx; a.y += a.vy;
      if (a.x < -20) a.x = W + 20; if (a.x > W + 20) a.x = -20; if (a.y < -20) a.y = H + 20; if (a.y > H + 20) a.y = -20;
      for (var j = i + 1; j < pts.length; j++) {
        var b = pts[j], dx = a.x - b.x, dy = a.y - b.y, q = dx * dx + dy * dy;
        if (q < 19600) { ctx.strokeStyle = 'rgba(120,150,255,' + (.22 * (1 - q / 19600)).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      ctx.fillStyle = a.l ? 'rgba(185,252,1,.85)' : 'rgba(159,179,255,.7)';
      ctx.beginPath(); ctx.arc(a.x, a.y, a.l ? 2 : 1.4, 0, 6.2832); ctx.fill();
    }
    if (on) raf = requestAnimationFrame(frame);
  }
  function start() { if (!on) { on = true; raf = requestAnimationFrame(frame); } }
  function stop() { on = false; cancelAnimationFrame(raf); }
  addEventListener('resize', size); size(); start();
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
})();

(function () {
  var box = document.querySelector('.sk-filter'), grid = document.getElementById('sk-grid'); if (!box || !grid) return;
  var btns = [].slice.call(box.querySelectorAll('button')), tiles = [].slice.call(grid.querySelectorAll('.sk'));
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-f'), j = 0;
      btns.forEach(function (o) { o.classList.toggle('on', o === b); o.setAttribute('aria-pressed', o === b); });
      tiles.forEach(function (t) {
        var ok = f === 'all' || t.getAttribute('data-c') === f;
        t.classList.remove('show'); t.classList.toggle('hide', !ok);
        if (ok) { t.style.setProperty('--j', j++); void t.offsetWidth; t.classList.add('show'); }
      });
    });
  });
})();

(function () {
  var track = document.getElementById('pj-track'); if (!track) return;
  var slides = [].slice.call(track.children), tabs = [].slice.call(document.querySelectorAll('.pj-tabs button'));
  var prev = document.getElementById('pj-prev'), next = document.getElementById('pj-next'), count = document.getElementById('pj-count'), cur = -1;
  var smooth = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var bar = document.getElementById('pj-bar');
  function paint() {
    var x = track.scrollLeft + slides[0].offsetLeft, w = track.clientWidth || 1;
    slides.forEach(function (s) { var d = Math.max(-1, Math.min(1, (s.offsetLeft - x) / (w + 24))); if (Math.abs(d) < .05) d = 0; s.style.setProperty('--d', d.toFixed(3)); s.style.setProperty('--a', Math.abs(d).toFixed(3)); });
    var step = slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : w;
    if (bar) bar.style.transform = 'translateX(' + (track.scrollLeft / step * 100).toFixed(2) + '%)';
  }
  function fit() { if (cur >= 0) track.style.height = (slides[cur].offsetHeight + 46) + 'px'; }
  function mark(i) {
    if (i === cur) return; cur = i;
    tabs.forEach(function (t, j) { t.classList.toggle('on', i === j); t.setAttribute('aria-pressed', i === j); });
    slides.forEach(function (s, j) { s.classList.toggle('pj-on', i === j); });
    count.textContent = (i + 1) + ' / ' + slides.length; prev.disabled = i === 0; next.disabled = i === slides.length - 1; fit();
  }
  function go(i) { i = Math.max(0, Math.min(slides.length - 1, i)); track.scrollTo({ left: slides[i].offsetLeft - slides[0].offsetLeft, behavior: smooth ? 'smooth' : 'auto' }); }
  var tick = false, lock = false;
  track.addEventListener('scroll', function () {
    paint();
    if (tick || lock) return; tick = true;
    requestAnimationFrame(function () {
      tick = false; if (lock) return; var x = track.scrollLeft + slides[0].offsetLeft, best = 0, d = Infinity;
      slides.forEach(function (s, i) { var q = Math.abs(s.offsetLeft - x); if (q < d) { d = q; best = i; } });
      mark(best);
    });
  }, { passive: true });
  tabs.forEach(function (t, i) { t.addEventListener('click', function () { go(i); }); });
  prev.addEventListener('click', function () { go(cur - 1); });
  next.addEventListener('click', function () { go(cur + 1); });
  if ('ResizeObserver' in window) { var ro = new ResizeObserver(fit); slides.forEach(function (s) { ro.observe(s); }); }
  addEventListener('resize', function () {
    var i = Math.max(cur, 0); lock = true; track.scrollLeft = slides[i].offsetLeft - slides[0].offsetLeft; fit();
    setTimeout(function () { track.scrollLeft = slides[i].offsetLeft - slides[0].offsetLeft; lock = false; paint(); }, 200);
  });
  mark(0); paint();
})();

(function () {
  var d = document.getElementById('cert-dlg'), o = document.getElementById('open-cert-wms');
  if (!d || !o) return;
  o.addEventListener('click', function () { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); });
  document.getElementById('cert-close').addEventListener('click', function () { d.close ? d.close() : d.removeAttribute('open'); });
  d.addEventListener('click', function (e) { if (e.target === d && d.close) d.close(); });
})();
