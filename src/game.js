'use strict';

/* ----- round building ----- */
function weightedSample(words, count) {
  const out = [];
  let pool = [];
  let guard = 0;
  while (out.length < count && guard++ < 500) {
    if (!pool.length) {
      pool = words.slice();
    }
    const ws = pool.map(w => 4 - Math.min(3, S.mastery[w.key] || 0));
    let r = Math.random() * ws.reduce((a, c) => a + c, 0), idx = 0;
    for (; idx < pool.length; idx++) {
      r -= ws[idx];
      if (r <= 0) {
        break;
      }
    }
    idx = Math.min(idx, pool.length - 1);
    const w = pool.splice(idx, 1)[0];
    if (out.length && out[out.length - 1] === w && pool.length) {
      pool.push(w);
      continue;
    }
    out.push(w);
  }
  return out;
}
const PICKS = {
  feelings:['f_see', 'f_de2en', 'f_en2de'],
  numbers:['n_read', 'n_readrev', 'n_seq'],
  body:['b_label'],
  school:['s_see', 's_de2en', 's_en2de'],
  colors:['c_see', 'c_de2en', 'c_en2de'],
  clothes:['k_see', 'k_de2en', 'k_en2de'],
  positions:['p_see', 'p_de2en', 'p_en2de']
};
const PHRASE_Q = ['ph_gap', 'ph_tiles', 'ph_de2en', 'ph_en2de'];
function makeQ(word, kind) {
  if (kind === 'tiles') {
    return { type:'w_tiles', word };
  }
  if (kind === 'type') {
    return { type:'w_type', word, face:Math.random() < .5 };
  }
  if (kind === 'phrases') {
    return { type:pick(PHRASE_Q), word };
  }
  return { type:pick(PICKS[word.world]), word };
}
function kindsFor(playMode, n) {
  if (playMode !== 'mix') {
    return Array(n).fill(playMode);
  }
  return [...Array(n - 4).fill('pick'), 'tiles', 'tiles', 'type', 'type'];
}
function buildRound(world, playMode) {
  if (playMode === 'phrases') {
    const pool = world === 'mix' ? PHRASES : PHRASES_BY_W[world];
    return weightedSample(pool, Math.min(8, Math.max(pool.length, 6))).map(w => makeQ(w, 'phrases'));
  }
  const words = world === 'mix'
    ? shuffle([...weightedSample(FEEL, 2), ...weightedSample(NUMS, 2), ...weightedSample(BODY, 2), ...weightedSample(SCHOOL, 2), ...weightedSample(COLORS, 2), ...weightedSample(CLOTHES, 2), ...weightedSample(POSITIONS, 2)]).slice(0, 10)
    : weightedSample(W[world].words, 8);
  const kinds = kindsFor(playMode, words.length);
  return words.map((w, i) => makeQ(w, kinds[i]));
}

/* ----- play ----- */
function startRound(world, playMode) {
  const qs = buildRound(world, playMode);
  R = { world, mode:playMode, queue:qs.slice(), total:qs.length, done:0, first:0, combo:0, xp:0, newW:[], startXp:S.xp };
  view.innerHTML = `
  <div class="phead">
    <button class="btn small" data-act="quit" aria-label="Beenden">✕</button>
    <div class="prog"><div class="bar" role="progressbar" aria-label="Fortschritt in dieser Runde" aria-valuemin="0" aria-valuemax="${R.total}" aria-valuenow="0" id="pbar"><i style="width:0%"></i></div><div class="combo" id="combo"></div></div>
    <div class="zp" id="zp">${zippo('fine', LV(S.xp))}</div>
  </div>
  <div id="qwrap"></div>`;
  nextQ();
}
const setZ = m => {
  const z = $('#zp');
  if (z) {
    z.innerHTML = zippo(m, LV(S.xp));
    if (m === 'happy') {
      const s = $('svg', z); s && s.classList.add('bounce');
    }
  }
};
function progress() {
  const p = $('#pbar');
  if (!p) {
    return;
  }
  p.setAttribute('aria-valuenow', R.done);
  $('i', p).style.width = (R.done / R.total * 100) + '%';
  $('#combo').textContent = R.combo >= 2 ? 'Combo x' + R.combo : '';
}
function nextQ() {
  clearTimeout(timer);
  if (!R.queue.length) {
    return endRound();
  }
  const q = R.queue.shift();
  cur = { q, done:false, failed:false, tries:0, hint:false, kind:'choice', locked:false };
  setZ('fine');
  renderQ();
}
function optsHtml(list, sent = false) {
  return `<div class="answers">${shuffle(list).map(t => `<button class="btn ans${sent ? ' sent' : ''}" data-act="ans" data-val="${esc(t)}">${esc(t)}</button>`).join('')}</div>`;
}
function setupPuzzle(o) {
  let tiles = shuffle([...o.tokens, ...(o.extra || [])]);
  if (o.tokens.length > 1) {
    let g = 0;
    while (tiles.slice(0, o.tokens.length).join(o.sep) === o.target && g++ < 20) {
      tiles = shuffle([...o.tokens, ...(o.extra || [])]);
    }
  }
  cur.puzzle = {
    target:o.target, tokens:o.tokens, tiles:tiles.map(v => ({ v, used:false })), slots:[],
    sep:o.sep, slotSel:o.slotSel, slotPrefix:o.slotPrefix, tileCls:o.tileCls
  };
  cur.kind = o.kind;
}
function writePhraseParts(p) {
  const words = p.en.split(' ');
  const extra = shuffle((p.opts || []).filter(o => !words.includes(o))).slice(0, 2);
  setupPuzzle({ target:p.en, tokens:words, extra, sep:' ', slotSel:'#wslots', slotPrefix:'#wsl', tileCls:'.wtile', kind:'phrasewrite' });
  return {
    slots:`<div class="wslots" id="wslots">${words.map((_, i) => `<div class="wslot" id="wsl${i}"></div>`).join('')}</div>`,
    below:`<div class="wtiles" id="wtiles">${cur.puzzle.tiles.map((t, i) => `<button class="wtile" data-act="wtile" data-i="${i}">${esc(t.v)}</button>`).join('')}</div>
      <div class="tools"><button class="btn small" data-act="wback">Zurück</button><button class="btn small" data-act="whint">Tipp</button></div>`
  };
}
function writeParts(target) {
  const flat = target.replace(/ /g, ''), letters = [...flat];
  setupPuzzle({ target:flat, tokens:letters, sep:'', slotSel:'#slots', slotPrefix:'#sl', tileCls:'.tile', kind:'write' });
  let idx = 0;
  const words = target.split(' ').map(wd => `<div class="sword">${[...wd].map(() => `<div class="slot" id="sl${idx++}"></div>`).join('')}</div>`).join('');
  return {
    slots:`<div class="slots" id="slots">${words}</div>`,
    below:`<div class="tiles" id="tiles">${cur.puzzle.tiles.map((t, i) => `<button class="tile" data-act="tile" data-i="${i}">${t.v}</button>`).join('')}</div>
      <div class="tools"><button class="btn small" data-act="back">Zurück</button><button class="btn small" data-act="hint">Tipp</button></div>`
  };
}
const lenText = w => w.en.split(' ').map(x => x.length).join(' + ') + ' Buchstaben';
function writePrompt(q, w, isType) {
  const alt = isType && !q.face;
  const de = small => `<div class="qbig${small ? ' sm' : ''}">${esc(w.de)}</div>`;
  if (w.world === 'feelings') {
    if (!isType) {
      return `<div class="qface">${zippo(w.id)}</div><div class="qhint">Schreibe auf Englisch:</div>${de(true)}`;
    }
    return alt ? `<div class="qhint">Schreibe auf Englisch:</div>${de(false)}` : `<div class="qface">${zippo(w.id)}</div><div class="qhint">Wie fühlt sich Zippo? Schreibe das englische Wort:</div>`;
  }
  if (w.world === 'school') {
    if (!isType) {
      return `<div class="qface">${schoolIcon(w.id)}</div><div class="qhint">Schreibe auf Englisch:</div>${de(true)}`;
    }
    return alt ? `<div class="qhint">Schreibe auf Englisch:</div>${de(false)}` : `<div class="qface">${schoolIcon(w.id)}</div><div class="qhint">Was ist das? Schreibe das englische Wort:</div>`;
  }
  if (w.world === 'clothes') {
    if (!isType) {
      return `<div class="qface">${clothesIcon(w.id)}</div><div class="qhint">Schreibe auf Englisch:</div>${de(true)}`;
    }
    return alt ? `<div class="qhint">Schreibe auf Englisch:</div>${de(false)}` : `<div class="qface">${clothesIcon(w.id)}</div><div class="qhint">Was ist das? Schreibe das englische Wort:</div>`;
  }
  if (w.world === 'colors') {
    if (!isType) {
      return `<div class="qface">${swatch(w.hex)}</div><div class="qhint">Schreibe auf Englisch:</div>${de(true)}`;
    }
    return alt ? `<div class="qhint">Schreibe auf Englisch:</div>${de(false)}` : `<div class="qface">${swatch(w.hex)}</div><div class="qhint">Welche Farbe ist das? Schreibe das englische Wort:</div>`;
  }
  if (w.world === 'positions') {
    if (!isType) {
      return `<div class="qface">${posIcon(w.id)}</div><div class="qhint">Schreibe auf Englisch:</div>${de(true)}`;
    }
    return alt ? `<div class="qhint">Schreibe auf Englisch:</div>${de(false)}` : `<div class="qface">${posIcon(w.id)}</div><div class="qhint">Wo ist der Ball? Schreibe auf Englisch:</div>`;
  }
  if (w.world === 'numbers') {
    if (alt) {
      return `<div class="qhint">Schreibe die Zahl auf Englisch:</div><div class="qbig">${w.n}</div>`;
    }
    return `<div class="qhint">Zähle die Sterne. Schreibe die Zahl auf Englisch:</div><div class="starrow">${Array.from({ length:w.n }, () => starSvg(true)).join('')}</div>`;
  }
  return `${figure('', { arrow:w.id })}<div class="qhint">Schreibe das Wort auf Englisch:</div>`;
}
function addArrow(id) {
  const svg = $('#qwrap .fig');
  if (!svg) {
    return;
  }
  $$('.pointer', svg).forEach(n => n.remove());
  const els = $$('.part', svg).filter(el => (el.dataset.parts || '').split(',').includes(id));
  if (!els.length) {
    return;
  }
  const sr = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, k = vb.width / sr.width;
  const rects = els.map(el => el.getBoundingClientRect()).sort((a, b) => a.left - b.left);
  const r = rects[0];
  const tx = (r.left - sr.left) * k - 4, ty = (r.top + r.height / 2 - sr.top) * k;
  const ns = 'http://www.w3.org/2000/svg', g = document.createElementNS(ns, 'g');
  g.setAttribute('class', 'pointer');
  g.innerHTML = `<g transform="translate(${tx.toFixed(1)},${ty.toFixed(1)})"><path d="M0 0 L-16 -13 L-16 -5 L-42 -5 L-42 5 L-16 5 L-16 13Z" fill="#ff4d6d" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g>`;
  svg.style.overflow = 'visible';
  svg.appendChild(g);
}
const PICK_CFG = {
  f:{ list:FEEL,      icon:w => zippo(w.id),      see:'Wie fühlt sich Zippo? Wähle das englische Wort.', de:'Wie heißt das auf Englisch?',        sm:false },
  s:{ list:SCHOOL,    icon:w => schoolIcon(w.id), see:'Was ist das? Wähle das englische Wort.',          de:'Wie heißt das auf Englisch?',        sm:true  },
  k:{ list:CLOTHES,   icon:w => clothesIcon(w.id), see:'Was ist das? Wähle das englische Wort.',         de:'Wie heißt das auf Englisch?',        sm:true  },
  c:{ list:COLORS,    icon:w => swatch(w.hex),    see:'Welche Farbe ist das? Wähle das englische Wort.', de:'Wie heißt die Farbe auf Englisch?',  sm:false },
  p:{ list:POSITIONS, icon:w => posIcon(w.id),    see:'Wo ist der rote Ball? Wähle das englische Wort.', de:'Wie heißt das auf Englisch?',        sm:true  }
};
function renderQ() {
  const q = cur.q, w = q.word;
  let prompt = '', below = '';
  const opt4 = (list, key) => optsHtml([w[key], ...others(list, w, 3).map(x => x[key])]);
  switch (q.type) {
    case 'w_tiles': {
      const p = writeParts(w.en);
      prompt = writePrompt(q, w, false) + p.slots;
      below = p.below;
      break;
    }
    case 'w_type': {
      cur.kind = 'type';
      prompt = writePrompt(q, w, true);
      below = `<form class="typeform" id="tf" autocomplete="off">
          <input class="tinput" id="ti" type="text" enterkeyhint="done" autocapitalize="none" autocorrect="off" autocomplete="off" spellcheck="false" maxlength="18" aria-label="Englisches Wort">
          <button class="btn primary" type="submit">Prüfen</button></form>
        <div class="tools"><button class="btn small" type="button" data-act="thint">Tipp</button></div>`;
      break;
    }
    case 'n_read':
      cur.answer = w.de;
      prompt = `<div class="qhint">Welche Zahl ist das?</div><div class="qbig">${w.en}</div>${speakBtn(w.en)}`;
      below = opt4(NUMS, 'de'); break;
    case 'n_readrev':
      cur.answer = w.en;
      prompt = `<div class="qhint">Wie schreibt man diese Zahl auf Englisch?</div><div class="qbig">${w.n}</div>`;
      below = opt4(NUMS, 'en'); break;
    case 'n_seq': {
      cur.answer = w.en;
      const lo = Math.max(1, w.n - 3), hi = Math.min(w.n, 7), s0 = lo + rnd(hi - lo + 1);
      const chips = [0, 1, 2, 3].map(i => { const v = s0 + i; return v === w.n ? '<span class="chip gap">?</span>' : `<span class="chip">${NUMW[v - 1]}</span>`; }).join('');
      prompt = `<div class="qhint">Welches Wort fehlt?</div><div class="chips">${chips}</div>`;
      below = opt4(NUMS, 'en'); break;
    }
    case 'b_label':
      cur.answer = w.en;
      prompt = `<div class="qhint">Wie heißt dieser Körperteil auf Englisch?</div>${figure('', { arrow:w.id })}`;
      below = opt4(BODY, 'en'); break;
    case 'ph_gap': {
      const [pre, ans, post] = w.gap;
      cur.answer = ans;
      const chip = s => s.trim() ? `<span class="chip">${esc(s.trim())}</span>` : '';
      prompt = `<div class="qhint">${esc(w.de)}</div><div class="chips">${chip(pre)}<span class="chip gap">?</span>${chip(post)}</div>`;
      below = optsHtml([ans, ...w.opts]); break;
    }
    case 'ph_tiles': {
      const p = writePhraseParts(w);
      prompt = `<div class="qhint">Lege den Satz auf Englisch:</div><div class="qbig sm">${esc(w.de)}</div>` + p.slots;
      below = p.below; break;
    }
    case 'ph_de2en':
      cur.answer = w.en;
      prompt = `<div class="qhint">Wie sagt man das auf Englisch?</div><div class="qbig sm">${esc(w.de)}</div>`;
      below = optsHtml([w.en, ...others(PHRASES_BY_W[w.world], w, 3).map(x => x.en)], true); break;
    case 'ph_en2de':
      cur.answer = w.de;
      prompt = `<div class="qhint">Was bedeutet dieser Satz?</div><div class="qbig sm">${esc(w.en)}</div>${speakBtn(w.en)}`;
      below = optsHtml([w.de, ...others(PHRASES_BY_W[w.world], w, 3).map(x => x.de)], true); break;
    default: {
      const m = q.type.match(/^([fscpk])_(see|de2en|en2de)$/), cfg = m && PICK_CFG[m[1]];
      if (!cfg) {
        break;
      }
      const sm = cfg.sm ? ' sm' : '';
      if (m[2] === 'see') {
        cur.answer = w.en;
        prompt = `<div class="qface">${cfg.icon(w)}</div><div class="qhint">${cfg.see}</div>`;
        below = opt4(cfg.list, 'en');
      } else if (m[2] === 'de2en') {
        cur.answer = w.en;
        prompt = `<div class="qhint">${cfg.de}</div><div class="qbig${sm}">${esc(w.de)}</div>`;
        below = opt4(cfg.list, 'en');
      } else {
        cur.answer = w.de;
        prompt = `<div class="qhint">Was heißt das auf Deutsch?</div><div class="qbig${sm}">${esc(w.en)}</div>${speakBtn(w.en)}`;
        below = opt4(cfg.list, 'de');
      }
    }
  }
  $('#qwrap').innerHTML = `<div class="qcard">${prompt}</div>${below}<div class="fb idle" id="fb" aria-live="polite"></div>`;
  const af = $('#qwrap .fig[data-arrow]');
  if (af) {
    addArrow(af.dataset.arrow);
  }
  progress();
  const ti = $('#ti');
  if (ti) {
    ti.focus({ preventScroll:true });
  }
}
function showFb(kind, html, withBtn) {
  const fb = $('#fb');
  if (!fb) {
    return;
  }
  fb.className = 'fb ' + kind;
  fb.innerHTML = `<div class="fbt">${html}</div>${withBtn ? '<button class="btn primary small" data-act="next">Weiter</button>' : ''}`;
  if (withBtn) {
    const b = $('[data-act=next]', fb); b && b.focus({ preventScroll:true });
  }
}
const pair = w => `<b>${esc(w.en)}</b> = ${esc(w.de)}`;
function requeue() {
  if (!cur.q.retry) {
    R.queue.push({ ...cur.q, retry:true });
  }
}

function onCorrect(anchor) {
  if (cur.done) {
    return;
  }
  cur.done = true;
  const q = cur.q, w = q.word;
  const first = !cur.failed && !cur.hint && !q.retry;
  let gain;
  if (first) {
    gain = 10 + Math.min(R.combo, 5) * 2;
    R.combo++; R.first++;
    const m = S.mastery[w.key] || 0;
    if (m < 3) {
      S.mastery[w.key] = m + 1;
      if (m + 1 === 3 && !w.isPhrase) {
        R.newW.push(w);
      }
    }
  } else {
    gain = (cur.hint && !cur.failed && !q.retry) ? 5 : 3;
    R.combo = 0;
  }
  if (!q.retry) {
    R.done++;
  }
  if (cur.failed) {
    requeue();
  }
  S.xp += gain; R.xp += gain; S.today++;
  save();
  sfx.ok(); setZ('happy'); say(w.en);
  floatText('+' + gain + ' XP', anchor || $('.qcard'));
  progress();
  if (cur.kind === 'write') {
    $('#slots') && $('#slots').classList.add('done');
  }
  if (cur.kind === 'phrasewrite') {
    $('#wslots') && $('#wslots').classList.add('done');
  }
  if (cur.kind === 'type') {
    const ti = $('#ti');
    if (ti) {
      ti.disabled = true; ti.classList.add('ok');
    }
  }
  showFb('good', `Richtig! ${pair(w)}`, true);
  timer = setTimeout(() => {
    if (mode === 'play' && cur && cur.done) {
      nextQ();
    }
  }, 1700);
}
function onWrongFinal() {
  if (cur.done) {
    return;
  }
  cur.done = true; cur.failed = true;
  const w = cur.q.word;
  R.combo = 0;
  if (!cur.q.retry) {
    R.done++;
  }
  requeue();
  sfx.no(); setZ('sad'); say(w.en);
  progress();
  showFb('bad', `Fast! Richtig ist ${pair(w)}`, true);
}
function softMiss(msg) {
  if (!cur.failed) {
    cur.failed = true; R.combo = 0; progress();
  }
  sfx.no(); setZ('sad');
  showFb('bad', msg || 'Fast! Probier es nochmal.', false);
}

/* free typing (keyboard) */
const ALT = { okay:['ok'], gray:['grey'] };
function checkType() {
  if (!cur || cur.done || cur.kind !== 'type') {
    return;
  }
  const ti = $('#ti');
  if (!ti) {
    return;
  }
  const val = ti.value.toLowerCase().replace(/[^a-z]/g, '');
  if (!val) {
    ti.focus();
    return;
  }
  const w = cur.q.word;
  if (val === w.en.replace(/ /g, '') || (ALT[w.en] || []).includes(val)) {
    ti.value = w.en; onCorrect(ti);
    return;
  }
  cur.tries++;
  if (cur.tries === 1) {
    softMiss(`Fast! Das Wort hat ${lenText(w)}. Probier es nochmal.`);
    ti.classList.add('no', 'shake');
    setTimeout(() => { ti.classList.remove('no', 'shake'); ti.select(); }, 600);
  } else {
    ti.value = w.en; ti.disabled = true; ti.classList.add('ok');
    onWrongFinal();
  }
}
function typeHint() {
  if (!cur || cur.done || cur.kind !== 'type') {
    return;
  }
  cur.hint = true;
  const w = cur.q.word;
  showFb('', `Es beginnt mit <b>${esc(w.en[0])}</b>. Das Wort hat ${lenText(w)}.`, false);
  const ti = $('#ti'); ti && ti.focus();
}

/* choice */
function onAns(btn) {
  if (!cur || cur.done || cur.kind !== 'choice') {
    return;
  }
  const ok = btn.dataset.val === cur.answer;
  $$('.ans').forEach(b => {
    b.disabled = true;
    if (b.dataset.val === cur.answer) {
      b.classList.add('ok');
    }
  });
  if (ok) {
    onCorrect(btn);
  } else {
    btn.classList.add('no'); onWrongFinal();
  }
}

/* tile puzzle (letters & phrase words) */
const isPuzzle = () => cur && (cur.kind === 'write' || cur.kind === 'phrasewrite') && cur.puzzle;
function updatePuzzle() {
  const pz = cur.puzzle;
  pz.tokens.forEach((_, i) => {
    const s = $(pz.slotPrefix + i);
    if (s) {
      s.textContent = pz.slots[i] !== undefined ? pz.tiles[pz.slots[i]].v : '';
    }
  });
  $$(pz.tileCls).forEach((b, i) => { b.disabled = pz.tiles[i].used || cur.done; });
}
function pushPuzzleTile(i) {
  if (!isPuzzle() || cur.done || cur.locked) {
    return;
  }
  const pz = cur.puzzle, t = pz.tiles[i];
  if (!t || t.used || pz.slots.length >= pz.tokens.length) {
    return;
  }
  t.used = true; pz.slots.push(i);
  updatePuzzle();
  if (pz.slots.length === pz.tokens.length) {
    checkPuzzle();
  }
}
function typeLetter(ch) {
  if (!cur || cur.kind !== 'write' || !cur.puzzle || cur.done || cur.locked) {
    return;
  }
  const i = cur.puzzle.tiles.findIndex(t => !t.used && t.v === ch);
  if (i >= 0) {
    pushPuzzleTile(i);
  }
}
function backPuzzle() {
  if (!isPuzzle() || cur.done || cur.locked || !cur.puzzle.slots.length) {
    return;
  }
  cur.puzzle.tiles[cur.puzzle.slots.pop()].used = false;
  updatePuzzle();
}
function hintPuzzle() {
  if (!isPuzzle() || cur.done || cur.locked) {
    return;
  }
  const pz = cur.puzzle, t = pz.tokens;
  if (cur.kind === 'write') {
    if (cur.hint) {
      return;
    }
    cur.hint = true;
    const hb = $('[data-act="hint"]');
    if (hb) {
      hb.disabled = true;
    }
    pz.tiles.forEach(x => { x.used = false; });
    pz.slots = [];
    const i = pz.tiles.findIndex(x => x.v === t[0]);
    if (i >= 0) {
      pz.tiles[i].used = true; pz.slots.push(i);
    }
    updatePuzzle();
    if (pz.slots.length === t.length) {
      checkPuzzle();
    }
    return;
  }
  if (cur.hint) {
    return;
  }
  cur.hint = true;
  const wb = $('[data-act="whint"]');
  if (wb) {
    wb.disabled = true;
  }
  let k = 0;
  while (k < pz.slots.length && pz.tiles[pz.slots[k]].v === t[k]) k++;
  pz.slots.slice(k).forEach(i => { pz.tiles[i].used = false; });
  pz.slots = pz.slots.slice(0, k);
  if (k < t.length) {
    const i = pz.tiles.findIndex(x => !x.used && x.v === t[k]);
    if (i >= 0) {
      pz.tiles[i].used = true; pz.slots.push(i);
    }
  }
  updatePuzzle();
  if (pz.slots.length === t.length) {
    checkPuzzle();
  }
}
function checkPuzzle() {
  const pz = cur.puzzle;
  const s = pz.slots.map(i => pz.tiles[i].v).join(pz.sep);
  if (s === pz.target) {
    updatePuzzle(); onCorrect($(pz.slotSel));
    return;
  }
  cur.tries++;
  const sl = $(pz.slotSel);
  if (cur.tries === 1) {
    cur.locked = true;
    softMiss();
    sl.classList.add('shake');
    setTimeout(() => {
      if (!cur || cur.done) {
        return;
      }
      sl.classList.remove('shake');
      pz.tiles.forEach(t => { t.used = false; }); pz.slots = []; cur.locked = false;
      updatePuzzle();
    }, 650);
  } else {
    pz.tiles.forEach(t => { t.used = false; }); pz.slots = [];
    pz.tokens.forEach(tok => {
      const i = pz.tiles.findIndex(t => !t.used && t.v === tok);
      if (i >= 0) {
        pz.tiles[i].used = true; pz.slots.push(i);
      }
    });
    updatePuzzle();
    onWrongFinal();
  }
}

/* end of round */
const ACCNAME = { 2:'einen Partyhut', 3:'eine Sonnenbrille', 4:'eine Krone', 5:'eine Fliege' };
function endRound() {
  const errors = R.total - R.first;
  const stars = errors <= 1 ? 3 : errors <= 3 ? 2 : 1;
  let bonus = 0;
  if (stars === 3) {
    bonus = 20; S.xp += bonus; R.xp += bonus;
  }
  const sk = R.world + '.' + R.mode;
  S.stars[sk] = Math.max(S.stars[sk] || 0, stars);
  const t = todayKey();
  if (S.last !== t) {
    S.streak = (S.last === yKey()) ? S.streak + 1 : 1; S.last = t;
  }
  save();
  const before = LV(R.startXp), after = LV(S.xp);
  const titles = { 3:'Perfekt! Zippo ist pappsatt.', 2:'Super! Zippo ist satt.', 1:'Gut gemacht! Zippo hat noch etwas Hunger.' };
  const goalMsg = (S.today >= GOAL && !S.claimed) ? `<div class="newbox"><b>Tagesziel geschafft!</b> Auf dem Startbildschirm wartet eine Schatzkiste.</div>` : '';
  const lvExtras = [];
  if (after > before) {
    for (let l = before + 1; l <= after; l++) {
      if (ACCNAME[l]) {
        lvExtras.push('Zippo bekommt ' + ACCNAME[l] + '.');
      }
      const nb = BGS.find(b => b.lv === l);
      if (nb) {
        lvExtras.push('Neuer Hintergrund: ' + nb.name + '!');
      }
      const np = PETS.find(p => p.lv === l);
      if (np) {
        lvExtras.push('Neues Haustier: ' + np.name + '!');
      }
    }
  }
  const lvMsg = after > before ? `<div class="newbox"><b>Level ${after}!</b> ${lvExtras.length ? lvExtras.join(' ') : 'Zippo wird immer stärker.'}</div>` : '';
  const newMsg = R.newW.length ? `<div class="newbox"><b>Neu im Album:</b> ${R.newW.map(w => `<span class="wchip">${esc(w.en)}</span>`).join('')}</div>` : '';
  mode = 'result';
  window.scrollTo(0, 0);
  view.innerHTML = `<section class="result">
    <div class="rz">${zippo(stars >= 2 ? 'happy' : 'fine', after, true)}</div>
    <h1 class="rtitle">${titles[stars]}</h1>
    <div class="bigstars" aria-label="${stars} von 3 Sternen">${[1, 2, 3].map(i => `<span>${starSvg(i <= stars, i <= stars ? 'on' : '')}</span>`).join('')}</div>
    <p class="rline"><b>${R.first}</b> von ${R.total} gleich richtig · <b>+${R.xp} XP</b>${bonus ? ` (mit ${bonus} Bonus für fast fehlerfrei)` : ''}</p>
    ${newMsg}${lvMsg}${goalMsg}
    <div class="rbtns"><button class="btn primary" data-act="play" data-world="${R.world}" data-mode="${R.mode}">Nochmal</button>${R.world !== 'mix' ? `<button class="btn" data-act="topic" data-world="${R.world}">Anderer Modus</button>` : ''}<button class="btn" data-act="home">Zum Start</button></div>
  </section>`;
  $$('.bigstars svg.on').forEach((s, i) => { s.style.animationDelay = (i * .25) + 's'; });
  sfx.win();
  if (stars >= 2 || after > before) {
    confetti();
  }
}
