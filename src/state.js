'use strict';

/* ---------- state ---------- */
const KEY = 'zippo-hunger-v1';
const defState = () => ({ xp:0, mastery:{}, stars:{}, day:'', today:0, claimed:false, mood:'', streak:0, last:'', sound:true, bg:'paper', pet:'' });
let S = defState();
try {
  const j = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (j && typeof j === 'object') {
    S = Object.assign(defState(), j, { stars:Object.assign(defState().stars, j.stars || {}) });
  }
} catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const dkey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const todayKey = () => dkey(new Date());
const yKey = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dkey(d); };
function rollDay() {
  const t = todayKey();
  if (S.day !== t) {
    S.day = t; S.today = 0; S.claimed = false; S.mood = ''; save();
  }
}
function lvInfo(xp) {
  let lv = 1, need = 100, rem = Math.max(0, Math.floor(xp));
  while (rem >= need) { rem -= need; lv++; need = Math.round(need * 1.2); }
  return { lv, into:rem, need, pct:Math.min(100, Math.round(rem / need * 100)) };
}
const LV = xp => lvInfo(xp).lv;
const BGS = [
  { id:'paper',  lv:1,  name:'Papier',   col:'#fff4dc' },
  { id:'meadow', lv:5,  name:'Wiese',    col:'#e6f8e2' },
  { id:'ocean',  lv:10, name:'Meer',     col:'#dff3ff' },
  { id:'space',  lv:15, name:'Sterne',   col:'#ebe6ff' },
  { id:'sunset', lv:20, name:'Abendrot', col:'#ffe8e2' }
];
const PETS = [
  { id:'star',  lv:7,  name:'Sunny', lines:['You are a star!', 'Keep going!', 'Well done!'],
    svg:`<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4l8.5 18 19.5 2.5-14.2 13.5 3.6 19.5L32 48l-17.4 9.5 3.6-19.5L4 24.5 23.5 22z" fill="#ffc933" stroke="#1f1a3d" stroke-width="3.5" stroke-linejoin="round"/><circle cx="25" cy="31" r="2.8" fill="#1f1a3d"/><circle cx="39" cy="31" r="2.8" fill="#1f1a3d"/><path d="M27 38q5 5 10 0" fill="none" stroke="#1f1a3d" stroke-width="3" stroke-linecap="round"/></svg>` },
  { id:'chick', lv:14, name:'Pip',   lines:['You can do it!', 'Awesome job!', 'I believe in you!'],
    svg:`<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="36" r="21" fill="#ffd21f" stroke="#1f1a3d" stroke-width="3.5"/><path d="M29 15q3-8 7-3q3-5 5 2" fill="none" stroke="#1f1a3d" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="32" r="2.8" fill="#1f1a3d"/><circle cx="40" cy="32" r="2.8" fill="#1f1a3d"/><path d="M28 38l4 6 4-6z" fill="#ff9a2e" stroke="#1f1a3d" stroke-width="2.5" stroke-linejoin="round"/></svg>` },
  { id:'dino',  lv:21, name:'Rex',   lines:['Super power!', 'You are amazing!', 'Great work!'],
    svg:`<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 52V28q0-18 18-18q14 0 16 14l6 4-6 5v19z" fill="#46dba8" stroke="#1f1a3d" stroke-width="3.5" stroke-linejoin="round"/><path d="M22 14l4-6 5 4M32 10l5-5 4 6" fill="#ffc933" stroke="#1f1a3d" stroke-width="2.5" stroke-linejoin="round"/><circle cx="38" cy="24" r="3" fill="#1f1a3d"/><path d="M40 34q6 2 10-1" fill="none" stroke="#1f1a3d" stroke-width="3" stroke-linecap="round"/></svg>` },
  { id:'bot',   lv:28, name:'Beep',  lines:['Fantastic!', 'Way to go!', 'Super smart!'],
    svg:`<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 14V6" stroke="#1f1a3d" stroke-width="3.5" stroke-linecap="round"/><circle cx="32" cy="6" r="4" fill="#ff6b78" stroke="#1f1a3d" stroke-width="2.5"/><rect x="12" y="16" width="40" height="36" rx="10" fill="#5cc8ff" stroke="#1f1a3d" stroke-width="3.5"/><rect x="19" y="24" width="26" height="14" rx="5" fill="#fff" stroke="#1f1a3d" stroke-width="2.5"/><circle cx="26" cy="31" r="2.8" fill="#1f1a3d"/><circle cx="38" cy="31" r="2.8" fill="#1f1a3d"/><path d="M24 44h16" stroke="#1f1a3d" stroke-width="3" stroke-linecap="round"/></svg>` }
];
function applyBg() {
  const lv = LV(S.xp);
  const bg = BGS.find(b => b.id === S.bg && lv >= b.lv) ? S.bg : 'paper';
  if (bg !== S.bg) {
    S.bg = bg; save();
  }
  document.body.className = bg === 'paper' ? '' : 'bg-' + bg;
}
function activePet() {
  const lv = LV(S.xp);
  if (S.pet) {
    const p = PETS.find(x => x.id === S.pet && lv >= x.lv);
    if (p) {
      return p;
    }
  }
  return PETS.filter(x => lv >= x.lv).slice(-1)[0] || null;
}
const streakNow = () => (S.last === todayKey() || S.last === yKey()) ? S.streak : 0;
const mastered = w => (S.mastery[w.key] || 0) >= 3;
const starsFor = (world, mode) => Math.max(S.stars[world + '.' + mode] || 0, mode === 'mix' ? (S.stars[world] || 0) : 0, (world === 'feelings' && mode === 'type') ? (S.stars.typing || 0) : 0);

/* ---------- sound, speech, confetti ---------- */
let AC;
function tone(seq, type = 'triangle') {
  if (!S.sound) {
    return;
  }
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = AC.currentTime;
    seq.forEach(([f, d], i) => {
      const o = AC.createOscillator(), g = AC.createGain(), s = t0 + i * .12;
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, s);
      g.gain.exponentialRampToValueAtTime(.12, s + .02);
      g.gain.exponentialRampToValueAtTime(.0001, s + d);
      o.connect(g); g.connect(AC.destination);
      o.start(s); o.stop(s + d + .03);
    });
  } catch (e) {}
}
const sfx = {
  ok:  () => tone([[660, .12], [990, .22]]),
  no:  () => tone([[220, .18], [165, .28]], 'sawtooth'),
  win: () => tone([[523, .15], [659, .15], [784, .15], [1047, .4]])
};
function say(t) {
  try {
    if (!('speechSynthesis' in window)) {
      return;
    }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t);
    u.lang = 'en-GB'; u.rate = .85;
    speechSynthesis.speak(u);
  } catch (e) {}
}
const cv = $('#fx'), cx = cv.getContext('2d');
function confetti() {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }
  cv.width = innerWidth; cv.height = innerHeight;
  const cols = ['#ffc933', '#ff6b78', '#5cc8ff', '#46dba8', '#a98bff'];
  const P = Array.from({ length:110 }, () => ({ x:Math.random() * cv.width, y:-20 - Math.random() * cv.height * .5, vx:(Math.random() - .5) * 3, vy:2 + Math.random() * 4, r:6 + Math.random() * 8, c:pick(cols), a:Math.random() * 6, va:(Math.random() - .5) * .3 }));
  let f = 0;
  (function tick() {
    cx.clearRect(0, 0, cv.width, cv.height);
    P.forEach(p => { p.x += p.vx; p.y += p.vy; p.a += p.va; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = p.c; cx.fillRect(-p.r / 2, -p.r / 3, p.r, p.r * .6); cx.restore(); });
    if (++f < 160) {
      requestAnimationFrame(tick);
    } else {
      cx.clearRect(0, 0, cv.width, cv.height);
    }
  })();
}
function floatText(txt, el) {
  const r = (el || document.body).getBoundingClientRect();
  const d = document.createElement('div');
  d.className = 'float'; d.textContent = txt;
  d.style.left = (r.left + r.width / 2) + 'px'; d.style.top = Math.max(60, r.top) + 'px';
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 1000);
}
