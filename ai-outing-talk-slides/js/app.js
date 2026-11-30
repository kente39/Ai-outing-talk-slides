(() => {
  const D = window.DECK, S = window.SLIDES;
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const DOTS = '<span class="dots"><i></i><i></i><i></i></span>';
  const PHONE_OPS = new Set(['clock', 'sys', 'msg', 'read']);

  const stage = $('#stage'), right = $('.right'), chat = $('.chat'), clk = $('#clk');
  const prog = $('.prog'), pn = $('.pn'), foot = $('.foot'), notes = $('#notes');
  $('.chead .nm').textContent = D.phoneName;
  $('.foot .nm').textContent = D.footer;
  document.title = D.title;

  /* ---------- 화면 크기 맞춤 ---------- */
  const fit = () => {
    const k = Math.min(innerWidth / 1024, innerHeight / 768);
    stage.style.transform = `translate(-50%,-50%) scale(${k})`;
  };
  addEventListener('resize', fit); fit();

  /* ---------- 오른쪽 화면 그리기 ---------- */
  const header = s => s.kind === 'real' || s.kind === 'explain'
    ? `<div class="top"><span class="kind ${s.kind}">${s.kind === 'real' ? '실사용 화면' : '설명'}</span><span>${esc(s.label || '')}</span></div>`
    : (s.label ? `<div class="top"><span>${esc(s.label)}</span></div>` : '');

  const visual = v => {
    if (!v) return '';
    if (v.type === 'app') return `
      <div class="browser"><div class="burl"><span class="d"><i></i><i></i><i></i></span><b>ai-outing-talk.onrender.com</b></div>
      <div class="app"><div class="ahd">AI 외출톡</div><div class="abd">
        <div class="fld"><span class="tx"></span><span class="cur"></span></div>
        <div class="btn">알림 만들기</div>
        <div class="st"></div>
        ${v.card ? `<div class="card bx"><span class="bg">${esc(v.card.badge)}</span><b>${esc(v.card.title)}</b>
          <div class="sub">${esc(v.card.sub)}</div>${v.card.chips.map(c => `<span class="chip">${esc(c)}</span>`).join('')}</div>` : ''}
      </div></div></div>`;
    if (v.type === 'compare') return `<div class="compare">
      <div class="col"><h3>지금까지</h3><ol>${v.before.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
      <div class="col after"><h3>AI 외출톡</h3><ol>${v.after.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div></div>`;
    if (v.type === 'steps') return `<div class="steps">${v.items.map((it, i) =>
      `<div class="step" style="transition-delay:${150 + i * 140}ms"><i>${i + 1}</i><div><b>${esc(it[0])}</b><span>${esc(it[1])}</span></div></div>`).join('')}</div>`;
    if (v.type === 'flow') return `<div class="flow">${v.nodes.map(n => `<span>${esc(n)}</span>`).join('<em>→</em>')}</div>
      <div class="shot"><img src="${esc(v.shot)}" alt="n8n 워크플로 화면"
        onerror="this.parentNode.innerHTML='n8n 캡처를 넣을 자리<br>${esc(v.shot)}'"></div>`;
    if (v.type === 'bars') return `<div class="bars">${v.items.map(([l, n, m]) =>
      `<div class="bar${n / m < .6 ? ' lo' : ''}"><div class="l"><span>${esc(l)}</span><b>${n} / ${m}</b></div>
       <div class="tr"><div class="fl" data-w="${(n / m * 100).toFixed(1)}"></div></div></div>`).join('')}</div>`;
    return '';
  };

  const pageHTML = s => {
    if (s.kind === 'cover') return `
      <div class="eyebrow">${esc(s.eyebrow)}</div><h1>${esc(s.title)}</h1><p class="lead">${esc(s.lead)}</p>
      <div class="team">${s.team.map(([n, r, me]) => `<b>${esc(n)}</b><span>${esc(r)}${me ? `<span class="me">${esc(me)}</span>` : ''}</span>`).join('')}</div>`;
    if (s.kind === 'end') return `${header(s)}<h2>${esc(s.title)}</h2>
      <div class="retro">${s.retro.map(([k, v]) => `<div><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</div>
      <div class="qrs">${s.qr.map(([src, cap]) => `<figure><img src="${esc(src)}" alt="${esc(cap)} QR">${esc(cap)}</figure>`).join('')}</div>`;
    return `${header(s)}<h2>${esc(s.title)}</h2>${s.lead ? `<p class="lead">${esc(s.lead)}</p>` : ''}${visual(s.visual)}${s.note ? `<p class="note">${esc(s.note)}</p>` : ''}`;
  };

  const pages = S.map(s => { const p = el('section', 'page' + (s.kind === 'cover' ? ' cover' : '')); right.appendChild(p); return p; });
  S.forEach(() => prog.appendChild(el('i')));

  /* ---------- 재생 엔진 ---------- */
  let cur = -1, runId = 0, skipping = false, animating = false, waiters = [];
  const sleep = ms => new Promise(r => {
    if (skipping) return r();
    const t = setTimeout(done, ms); function done() { clearTimeout(t); waiters = waiters.filter(f => f !== done); r(); }
    waiters.push(done);
  });
  const show = e => requestAnimationFrame(() => requestAnimationFrame(() => e.classList.add('on')));
  const addChat = (html, cls, fast) => {
    const d = el('div', 'bx ' + cls, html); chat.appendChild(d);
    fast ? d.classList.add('on') : show(d);
    while (chat.children.length > 7) chat.firstElementChild.remove();
    return d;
  };

  async function exec(st, page, fast, id) {
    const s = S[cur] || {};
    const v = s.visual || {};
    switch (st.op) {
      case 'wait': if (!fast) await sleep(st.ms); break;
      case 'clock': clk.textContent = st.t; break;
      case 'sys': {
        const d = addChat((!fast && st.dots ? DOTS + ' ' : '') + esc(st.text), 'sys', fast);
        if (!fast && st.dots) { await sleep(st.dots); d.querySelector('.dots')?.remove(); }
        break;
      }
      case 'msg': {
        addChat(`<div class="meta"><span class="u">1</span><span>${esc(st.time || clk.textContent)}</span></div>
          <div class="c"><div class="h">AI 외출톡</div><div class="t">${esc(st.text)}${st.ai ? '<span class="ai">(AI가 작성한 메시지)</span>' : ''}</div>
          <div class="lk">AI 외출톡 열기</div></div>`, 'msg', fast);
        break;
      }
      case 'read': chat.querySelectorAll('.msg .u').forEach(u => u.style.opacity = 0); break;
      case 'type': {
        const tx = $('.tx', page), full = v.input;
        if (fast || skipping) { tx.textContent = full; break; }
        for (let i = 1; i <= full.length; i++) {
          if (id !== runId) return; if (skipping) { tx.textContent = full; break; }
          tx.textContent = full.slice(0, i); await sleep(38);
        }
        break;
      }
      case 'press': { const b = $('.btn', page); b.classList.add('pr'); await sleep(150); b.classList.remove('pr'); $('.cur', page)?.remove(); break; }
      case 'loading': {
        const stl = $('.st', page);
        if (!fast) { stl.innerHTML = 'AI가 계획을 정리하고 있습니다 ' + DOTS; await sleep(st.ms); }
        stl.textContent = ''; break;
      }
      case 'card': { const c = $('.card', page); c && (fast ? c.classList.add('on') : show(c)); break; }
      case 'error': { const stl = $('.st', page); stl.className = 'st err'; stl.textContent = v.error; break; }
    }
  }

  function resetPhone() {
    chat.classList.add('fast');
    chat.innerHTML = ''; clk.textContent = D.startClock;
    addChat('오늘', 'sys', true);
  }

  async function go(n, instant) {
    n = Math.max(0, Math.min(S.length - 1, n));
    const id = ++runId; skipping = true; waiters.slice().forEach(f => f()); skipping = false;
    cur = n;
    const s = S[n], page = pages[n];

    // 휴대폰: 이전 화면들의 알림을 바로 채워 넣어 흐름을 이어 줌
    resetPhone();
    for (let i = 0; i < n; i++) for (const st of S[i].steps) if (PHONE_OPS.has(st.op)) await exec(st, null, true, id);
    chat.offsetHeight; chat.classList.remove('fast');

    // 오른쪽
    pages.forEach((p, i) => p.classList.toggle('on', i === n));
    page.innerHTML = pageHTML(s);
    requestAnimationFrame(() => requestAnimationFrame(() =>
      page.querySelectorAll('.fl').forEach(f => f.style.width = f.dataset.w + '%')));

    // 푸터 · 진행
    foot.classList.toggle('hide', s.kind === 'cover' || s.kind === 'end');
    [...prog.children].forEach((b, i) => b.className = i < n ? 'done' : i === n ? 'cur' : '');
    pn.textContent = `${n + 1} / ${S.length}`;
    notes.textContent = s.say || '';
    history.replaceState(null, '', '#' + (n + 1));

    animating = true;
    for (const st of s.steps) {
      if (id !== runId) return;
      await exec(st, page, instant, id);
    }
    if (id === runId) animating = false;
  }

  function skip() { skipping = true; waiters.slice().forEach(f => f()); }

  const next = () => animating ? skip() : go(cur + 1);
  const prev = () => go(cur - 1);

  addEventListener('keydown', e => {
    const k = e.key;
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); prev(); }
    else if (k === 'Home') go(0);
    else if (k === 'End') go(S.length - 1);
    else if (k === 'r' || k === 'R') go(cur);
    else if (k === 'n' || k === 'N') notes.classList.toggle('on');
    else if (k === 'f' || k === 'F') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
  });
  // 클릭: 휴대폰 쪽 = 이전, 오른쪽 = 다음
  stage.addEventListener('click', e => {
    const r = stage.getBoundingClientRect();
    (e.clientX - r.left) < r.width * (389 / 1024) ? prev() : next();
  });

  go((parseInt(location.hash.slice(1), 10) || 1) - 1);
})();
