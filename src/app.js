'use strict';

/* ---------- views ---------- */
const view = $('#view');
let mode = 'home', R = null, cur = null, timer = null;

function go(v, arg) {
  clearTimeout(timer);
  mode = v;
  window.scrollTo(0, 0);
  if (v === 'home') {
    renderHome();
  } else if (v === 'album') {
    renderAlbum();
  } else if (v === 'modes') {
    renderModes(arg);
  } else if (v === 'play') {
    startRound(arg.world, arg.mode);
  }
}

function homeBubble() {
  if (S.mood) {
    const w = FEEL.find(x => x.id === S.mood);
    return { en:`I am ${w.en}.`, de:`${w.sent} Danke, dass du es mir sagst!` };
  }
  return S.xp > 0
    ? { en:'Welcome back!', de:'Schön, dass du da bist. Ich habe wieder Hunger auf Wörter!' }
    : { en:"Hi! I'm Zippo.", de:'Ich habe großen Hunger auf englische Wörter. Hilfst du mir?' };
}

function renderHome() {
  rollDay();
  applyBg();
  const { lv, into, need, pct } = lvInfo(S.xp);
  const pet = activePet();
  const got = ALLW.filter(mastered).length;
  const b = homeBubble();
  const goalDone = S.today >= GOAL;
  const totalStars = WORLD_KEYS.reduce((a, k) => a + MODES.reduce((b, m) => b + starsFor(k, m.id), 0), 0) + starsFor('mix', 'mix');
  const worldCard = k => {
    const w = W[k];
    const ico = k === 'feelings' ? zippo('happy') : k === 'school' ? schoolIcon('schoolbag') : k === 'colors' ? colorsIcon : k === 'clothes' ? clothesIcon('tshirt') : k === 'positions' ? posIcon('on') : k === 'numbers' ? '<div class="num">1<br>2<br>3</div>' : figure('', { mini:true });
    const have = w.words.filter(mastered).length;
    const best = Math.max(...MODES.map(m => starsFor(k, m.id)));
    return `<button class="world" style="background:${w.color}" data-act="topic" data-world="${k}">
      <div class="ico">${ico}</div>
      <div><div class="t">${w.title}</div><div class="s">${w.de} · ${have} von ${w.words.length} gesammelt</div>${starsRow(best)}</div></button>`;
  };
  view.innerHTML = `
  <div class="topbar">
    <div class="lvl"><div class="lrow"><b>Level ${lv}</b><span>${into} / ${need} XP</span></div>
      <div class="bar" role="progressbar" aria-label="Fortschritt bis zum nächsten Level" aria-valuemin="0" aria-valuemax="${need}" aria-valuenow="${into}"><i style="width:${pct}%"></i></div></div>
    <button class="btn small" data-act="openStyle">Welt</button>
    <button class="btn small" data-act="sound" aria-pressed="${S.sound}">Ton ${S.sound ? 'an' : 'aus'}</button>
  </div>
  <section class="hero">
    <div class="hero-fig">${zippo(S.mood || 'happy', lv, true)}${pet ? `<button class="petbtn" data-act="petSay" aria-label="${esc(pet.name)} antippen">${pet.svg}</button>` : ''}</div>
    <div class="bubble"><div class="en">${esc(b.en)}</div><div class="de">${esc(b.de)}</div></div>
  </section>
  <section class="card mood">
    <h2>How do you feel today?</h2>
    <p>Wie geht es dir heute? Tippe auf ein Gesicht. Zippo fühlt mit dir.</p>
    <div class="moodrow">${FEEL.map(w => `<button data-act="mood" data-id="${w.id}" aria-pressed="${S.mood === w.id}">${zippo(w.id)}<span>${w.en}</span></button>`).join('')}</div>
  </section>
  <section class="stats">
    ${goalDone && !S.claimed
      ? `<div class="stat chest"><div><b>Tagesziel geschafft!</b><br><span>Zippo hat eine Schatzkiste für dich.</span></div><button class="btn primary" data-act="claim">Öffnen</button></div>`
      : `<div class="stat"><b>${Math.min(S.today, GOAL)}/${GOAL}</b><span>${goalDone ? 'Tagesziel geschafft' : 'richtige Antworten heute'}</span><div class="bar"><i style="width:${Math.min(100, S.today / GOAL * 100)}%"></i></div></div>`}
    <div class="stat"><b>${streakNow()}</b><span>${streakNow() === 1 ? 'Tag in Folge' : 'Tage in Folge'}</span></div>
    <div class="stat"><b>${totalStars}</b><span>Sterne</span></div>
  </section>
  <section class="worlds">
    ${WORLD_KEYS.map(worldCard).join('')}
    <button class="world mixw" data-act="play" data-world="mix" data-mode="mix">
      <div class="ico">${zippo('happy', 5)}</div>
      <div><div class="t">Challenge</div><div class="s">Alle Themen gemischt: 10 Aufgaben für Zippos Riesenhunger</div>${starsRow(starsFor('mix', 'mix'))}</div></button>
  </section>
  <button class="btn primary" style="width:100%" data-act="album">Wörter-Album: ${got} von ${ALLW.length}</button>
  <div class="foot"><span>Dein Fortschritt wird in diesem Browser gespeichert. Mit Export und Import nimmst du ihn auf ein anderes Gerät mit.</span>
    <div class="row2"><button class="btn small" data-act="exportOpen">Exportieren</button><button class="btn small" data-act="importOpen">Importieren</button><button class="btn small" data-act="resetAsk">Löschen</button></div></div>`;
}

function renderModes(world) {
  const w = W[world];
  view.innerHTML = `
  <div class="ahead"><h1>${w.title}</h1><button class="btn small" data-act="home">Zurück</button></div>
  <p class="asub">${w.de}. Wie möchtest du üben?</p>
  <div class="worlds">${MODES.map(m => `<button class="world" style="background:${w.color}" data-act="play" data-world="${world}" data-mode="${m.id}">
    <div class="ico">${m.id === 'mix' ? zippo('happy') : MODE_ICON[m.id]}</div>
    <div><div class="t">${m.title}</div><div class="s">${m.desc}</div>${starsRow(starsFor(world, m.id))}</div></button>`).join('')}</div>`;
}

function renderAlbum() {
  const card = w => {
    const m = Math.min(3, S.mastery[w.key] || 0), on = m >= 3;
    const pic = w.world === 'feelings' ? zippo(w.id) : w.world === 'school' ? schoolIcon(w.id) : w.world === 'colors' ? swatch(w.hex) : w.world === 'clothes' ? clothesIcon(w.id) : w.world === 'positions' ? posIcon(w.id) : w.world === 'numbers' ? `<div class="numpic">${w.n}</div>` : figure(w.id, { mini:true });
    return `<button class="acard ${on ? 'on' : 'off'}" ${on ? `data-act="say" data-say="${esc(w.en)}"` : 'disabled'}>
      <div class="apic">${pic}</div><div class="aname">${on ? esc(w.en) : '???'}</div>
      <div class="adots" aria-label="${m} von 3">${[0, 1, 2].map(i => `<i class="${i < m ? 'f' : ''}"></i>`).join('')}</div></button>`;
  };
  const sec = k => `<h2 class="asec">${W[k].title}<span>${W[k].words.filter(mastered).length} von ${W[k].words.length}</span></h2><div class="agrid">${W[k].words.map(card).join('')}</div>`;
  view.innerHTML = `
  <div class="ahead"><h1>Wörter-Album</h1><button class="btn small" data-act="home">Zurück</button></div>
  <p class="asub">Beantworte ein Wort dreimal gleich richtig, dann leuchtet seine Karte auf. Tippe auf eine Karte, um das Wort zu hören.</p>
  ${WORLD_KEYS.map(sec).join('')}`;
}

/* ---------- export / import ---------- */
const CODE_PREFIX = 'ZIPPO1:';
const payload = () => ({ app:'zippo-hunger', v:1, exported:new Date().toISOString(), data:S });
const b64 = t => btoa(Array.from(new TextEncoder().encode(t), b => String.fromCharCode(b)).join(''));
const unb64 = t => new TextDecoder().decode(Uint8Array.from(atob(t), c => c.charCodeAt(0)));
const exportCode = () => CODE_PREFIX + b64(JSON.stringify(payload()));
const int = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.floor(+v) || 0));
const dayOk = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? String(v) : '';
function parseProgress(txt) {
  txt = String(txt || '').trim();
  if (!txt) {
    throw new Error('Füge zuerst einen Code ein oder wähle eine Datei.');
  }
  let json = txt;
  if (txt.startsWith(CODE_PREFIX)) {
    json = unb64(txt.slice(CODE_PREFIX.length).replace(/\s+/g, ''));
  }
  const o = JSON.parse(json);
  const d = o && o.data ? o.data : o;
  if (!d || typeof d !== 'object' || typeof d.xp !== 'number') {
    throw new Error('Das ist kein Zippo-Fortschritt.');
  }
  const keys = new Set([...ALLW, ...PHRASES].map(w => w.key)), mastery = {}, stars = {};
  Object.entries(d.mastery || {}).forEach(([k, v]) => {
    if (keys.has(k)) {
      mastery[k] = int(v, 0, 3);
    }
  });
  Object.entries(d.stars || {}).forEach(([k, v]) => {
    if (/^[a-z]+(\.[a-z]+)?$/.test(k)) {
      stars[k] = int(v, 0, 3);
    }
  });
  return Object.assign(defState(), {
    xp:int(d.xp, 0, 1e7), mastery, stars, day:dayOk(d.day), today:int(d.today, 0, 1e5), claimed:!!d.claimed,
    mood:FEEL.some(f => f.id === d.mood) ? d.mood : '', streak:int(d.streak, 0, 1e5), last:dayOk(d.last), sound:d.sound !== false,
    bg:BGS.some(b => b.id === d.bg) ? d.bg : 'paper', pet:PETS.some(p => p.id === d.pet) ? d.pet : ''
  });
}
const setMsg = (t, err) => {
  const m = $('#xmsg');
  if (m) {
    m.textContent = t; m.className = 'xmsg' + (err ? ' err' : '');
  }
};
async function saveFile() {
  const text = JSON.stringify(payload(), null, 1), name = 'zippo-fortschritt-' + todayKey() + '.json';
  let dl = null;
  try { dl = window.claude && window.claude.use ? await window.claude.use('downloads') : null; } catch (e) {}
  try {
    if (dl) {
      try { await dl.save({ filename:name, data:text }); }
      catch (e1) { await dl.save({ filename:name, data:new Blob([text], { type:'application/json' }) }); }
    } else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type:'application/json' }));
      a.download = name; document.body.appendChild(a); a.click(); a.remove();
    }
    setMsg('Datei wird gespeichert.');
  } catch (e) { setMsg('Speichern hat nicht geklappt. Kopiere stattdessen den Code.', true); }
}
async function copyCode() {
  const ta = $('#codebox');
  if (!ta) {
    return;
  }
  ta.focus(); ta.select();
  let ok = false;
  try { await navigator.clipboard.writeText(ta.value); ok = true; } catch (e) {}
  if (!ok) {
    try { ok = document.execCommand('copy'); } catch (e) {}
  }
  setMsg(ok ? 'Code kopiert.' : 'Der Code ist markiert. Kopiere ihn mit Strg+C oder halte ihn gedrückt.', !ok);
}
let pendingImport = null;
function openExport() {
  modal(`<h2>Fortschritt exportieren</h2>
    <p>Kopiere den Code oder speichere die Datei. Auf einem anderen Gerät kannst du beides wieder importieren.</p>
    <textarea id="codebox" readonly aria-label="Exportcode">${esc(exportCode())}</textarea>
    <div class="row"><button class="btn small primary" data-act="copyCode">Code kopieren</button><button class="btn small" data-act="saveFile">Als Datei speichern</button></div>
    <div class="xmsg" id="xmsg" aria-live="polite"></div>
    <div class="rbtns"><button class="btn" data-act="closeModal">Fertig</button></div>`);
}
function openImport() {
  modal(`<h2>Fortschritt importieren</h2>
    <p>Füge den Code ein oder wähle die gespeicherte Datei.</p>
    <textarea id="codebox" placeholder="ZIPPO1:..." aria-label="Importcode" spellcheck="false" autocapitalize="none" autocorrect="off"></textarea>
    <div class="row"><label class="btn small" for="fileIn">Datei wählen</label><input type="file" id="fileIn" accept=".json,.txt,application/json,text/plain" hidden></div>
    <div class="xmsg" id="xmsg" aria-live="polite"></div>
    <div class="rbtns"><button class="btn" data-act="closeModal">Abbrechen</button><button class="btn primary" data-act="importCheck">Weiter</button></div>`);
}
function checkImport() {
  const ta = $('#codebox');
  try {
    const n = parseProgress(ta ? ta.value : '');
    pendingImport = n;
    const got = ALLW.filter(w => (n.mastery[w.key] || 0) >= 3).length;
    modal(`<h2>Ersetzen?</h2>
      <p><b>Import:</b> Level ${LV(n.xp)}, ${got} von ${ALLW.length} Wörtern im Album.</p>
      <p><b>Jetzt:</b> Level ${LV(S.xp)}, ${ALLW.filter(mastered).length} von ${ALLW.length} Wörtern im Album.</p>
      <p>Der jetzige Fortschritt wird durch den Import ersetzt.</p>
      <div class="rbtns"><button class="btn" data-act="closeModal">Abbrechen</button><button class="btn primary" data-act="importApply">Ja, ersetzen</button></div>`);
  } catch (e) {
    setMsg(e instanceof SyntaxError || e.name === 'InvalidCharacterError' ? 'Der Code ist nicht lesbar. Ist er vollständig kopiert?' : e.message, true);
  }
}
document.addEventListener('change', e => {
  if (e.target && e.target.id === 'fileIn' && e.target.files && e.target.files[0]) {
    const r = new FileReader();
    r.onload = () => {
      const ta = $('#codebox');
      if (ta) {
        ta.value = String(r.result || '');
      }
      setMsg('Datei geladen. Tippe auf Weiter.');
    };
    r.onerror = () => setMsg('Die Datei konnte nicht gelesen werden.', true);
    r.readAsText(e.target.files[0]);
  }
});

/* ---------- modal ---------- */
function modal(html) { const m = $('#modal'); m.innerHTML = `<div class="mcard" role="dialog" aria-modal="true">${html}</div>`; m.hidden = false; const b = $('#modal .btn'); b && b.focus(); }
const closeModal = () => { $('#modal').hidden = true; };
function openStyle() {
  const lv = LV(S.xp), curPet = activePet();
  const bgs = BGS.map(b => {
    const ok = lv >= b.lv, on = S.bg === b.id;
    return `<button class="pickitem ${ok ? (on ? 'on' : '') : 'off'}" ${ok ? `data-act="setBg" data-id="${b.id}"` : 'disabled'}>
      <span class="sw" style="background:${b.col}"></span><b>${b.name}</b><span>${ok ? (on ? 'aktiv' : 'wählen') : 'ab Lv ' + b.lv}</span></button>`;
  }).join('');
  const pets = PETS.map(p => {
    const ok = lv >= p.lv, on = curPet && curPet.id === p.id;
    return `<button class="pickitem ${ok ? (on ? 'on' : '') : 'off'}" ${ok ? `data-act="setPet" data-id="${p.id}"` : 'disabled'}>
      ${p.svg}<b>${p.name}</b><span>${ok ? (on ? 'aktiv' : 'wählen') : 'ab Lv ' + p.lv}</span></button>`;
  }).join('');
  modal(`<h2>Welt &amp; Haustier</h2>
    <div class="picksec">Hintergrund (alle 5 Level)</div><div class="pickgrid">${bgs}</div>
    <div class="picksec">Haustier (alle 7 Level)</div><div class="pickgrid">${pets}</div>
    <div class="rbtns"><button class="btn primary" data-act="closeModal">Fertig</button></div>`);
}

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]');
  if (!t || t.disabled) {
    return;
  }
  switch (t.dataset.act) {
    case 'play': closeModal(); go('play', { world:t.dataset.world, mode:t.dataset.mode || 'mix' }); break;
    case 'topic': closeModal(); go('modes', t.dataset.world); break;
    case 'home': closeModal(); go('home'); break;
    case 'album': go('album'); break;
    case 'quit': go('home'); break;
    case 'ans': onAns(t); break;
    case 'tile': case 'wtile': pushPuzzleTile(+t.dataset.i); break;
    case 'back': case 'wback': backPuzzle(); break;
    case 'hint': case 'whint': hintPuzzle(); break;
    case 'thint': typeHint(); break;
    case 'next':
      if (cur && cur.done) {
        nextQ();
      }
      break;
    case 'say': say(t.dataset.say); break;
    case 'openStyle': openStyle(); break;
    case 'setBg': S.bg = t.dataset.id; save(); applyBg(); openStyle(); break;
    case 'setPet':
      S.pet = t.dataset.id; save(); openStyle();
      if (mode === 'home') {
        renderHome();
      }
      break;
    case 'petSay': {
      const p = activePet();
      if (!p) {
        break;
      }
      const line = pick(p.lines);
      say(line); floatText(line, t);
      const s = $('svg', t);
      if (s) {
        s.classList.remove('bounce'); void s.offsetWidth; s.classList.add('bounce');
      }
      break;
    }
    case 'sound': S.sound = !S.sound; save(); renderHome(); break;
    case 'mood': {
      const w = FEEL.find(x => x.id === t.dataset.id);
      if (!w) {
        break;
      }
      if (!S.mood) {
        S.xp += 5;
      }
      S.mood = w.id; save();
      say('I am ' + w.en);
      renderHome();
      break;
    }
    case 'claim':
      S.xp += 50; S.claimed = true; save();
      sfx.win(); confetti();
      renderHome();
      modal(`<h2>Schatzkiste!</h2><p>Zippo schenkt dir <b>50 XP</b>. Danke fürs Üben heute!</p><div class="rbtns"><button class="btn primary" data-act="closeModal">Super</button></div>`);
      break;
    case 'exportOpen': openExport(); break;
    case 'importOpen': openImport(); break;
    case 'copyCode': copyCode(); break;
    case 'saveFile': saveFile(); break;
    case 'importCheck': checkImport(); break;
    case 'importApply':
      if (pendingImport) {
        S = pendingImport; pendingImport = null; save();
      }
      closeModal(); go('home');
      break;
    case 'closeModal': closeModal(); break;
    case 'resetAsk':
      modal(`<h2>Alles löschen?</h2><p>Alle Sterne, Level und Album-Karten gehen verloren.</p><div class="rbtns"><button class="btn" data-act="closeModal">Abbrechen</button><button class="btn primary" data-act="resetYes">Ja, löschen</button></div>`);
      break;
    case 'resetYes': S = defState(); save(); closeModal(); go('home'); break;
  }
});
document.addEventListener('submit', e => { e.preventDefault(); checkType(); });
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || mode !== 'play' || !cur) {
    return;
  }
  if (e.key === 'Enter') {
    if (cur.done && document.activeElement && document.activeElement.dataset.act !== 'next') {
      nextQ();
    }
    return;
  }
  if (cur.kind !== 'write') {
    return;
  }
  if (e.key === 'Backspace') {
    e.preventDefault(); backPuzzle();
  } else if (/^[a-zA-Z]$/.test(e.key)) {
    typeLetter(e.key.toLowerCase());
  }
});

rollDay();
go('home');
