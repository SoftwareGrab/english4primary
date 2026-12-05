'use strict';

/* ---------- Zippo (mascot, also the feeling faces) ---------- */
const INK = '#1f1a3d';
const LN = `fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"`;
const BODY_D = 'M60 8 C96 8 114 38 112 70 C110 100 90 114 60 114 C30 114 10 100 8 70 C6 38 24 8 60 8Z';
const eye = (cx, cy, r, px = 0, py = 0, pr = 4.5) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${cx + px}" cy="${cy + py}" r="${pr}" fill="${INK}"/>`;
const FACES = {
  happy:{ tint:null, svg:`<path d="M33 56 Q44 40 55 56M65 56 Q76 40 87 56" ${LN}/><path d="M38 76 Q60 108 82 76Z" fill="#7a1f3d" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><ellipse cx="60" cy="89" rx="9" ry="4.5" fill="#ff8aa0"/><circle cx="26" cy="72" r="6" fill="#ff8aa0" opacity=".7"/><circle cx="94" cy="72" r="6" fill="#ff8aa0" opacity=".7"/>` },
  sad:{ tint:'#5cc8ff', svg:`${eye(44, 54, 9, 0, 3)}${eye(76, 54, 9, 0, 3)}<path d="M32 40 L54 46M88 40 L66 46" ${LN}/><path d="M46 92 Q60 78 74 92" ${LN}/><path d="M36 68 Q31 76 36 81 Q41 76 36 68Z" fill="#5cc8ff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` },
  okay:{ tint:null, svg:`${eye(44, 54, 9)}${eye(76, 54, 9)}<path d="M46 86 L74 84" ${LN}/>` },
  tired:{ tint:'#a98bff', svg:`<path d="M33 54 Q44 66 55 54M65 54 Q76 66 87 54" ${LN}/><ellipse cx="60" cy="88" rx="7" ry="6" fill="#7a1f3d" stroke="${INK}" stroke-width="3"/><text x="90" y="16" font-family="Lilita One,sans-serif" font-size="16" fill="#a98bff" stroke="${INK}" stroke-width=".8">z</text><text x="99" y="2" font-family="Lilita One,sans-serif" font-size="22" fill="#a98bff" stroke="${INK}" stroke-width=".8">Z</text>` },
  scared:{ tint:null, svg:`<circle cx="44" cy="52" r="13" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="76" cy="52" r="13" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="44" cy="52" r="3.5" fill="${INK}"/><circle cx="76" cy="52" r="3.5" fill="${INK}"/><path d="M30 33 Q44 25 57 33M63 33 Q76 25 90 33" ${LN}/><path d="M38 90 Q44 82 50 90 T62 90 T74 90 T86 90" ${LN}/><path d="M102 30 Q96 42 102 48 Q108 42 102 30Z" fill="#5cc8ff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` },
  fine:{ tint:null, svg:`${eye(44, 54, 9)}${eye(76, 54, 9)}<path d="M44 80 Q60 94 76 80" ${LN}/>` },
  angry:{ tint:'#ff6b78', svg:`${eye(44, 57, 7, 2, 0, 3.5)}${eye(76, 57, 7, -2, 0, 3.5)}<path d="M30 38 L54 50M90 38 L66 50" ${LN} stroke-width="5"/><path d="M44 95 Q60 80 76 95" ${LN}/><path d="M16 24 q-7 -6 0 -13M104 24 q7 -6 0 -13" ${LN} stroke-width="3"/>` },
  sick:{ tint:'#b8e06a', svg:`<path d="M36 51 L52 61M52 51 L36 61M68 51 L84 61M84 51 L68 61" ${LN}/><path d="M42 90 Q48 82 54 90 T66 90 T78 88" ${LN}/><path d="M92 30 q6 6 0 12 q-6 -6 0 -12Z" fill="#b8e06a" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` },
  bored:{ tint:null, svg:`<path d="M34 55 A10 10 0 0 0 54 55Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M66 55 A10 10 0 0 0 86 55Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="44" cy="58" r="3" fill="${INK}"/><circle cx="76" cy="58" r="3" fill="${INK}"/><path d="M32 55 L56 55M64 55 L88 55" ${LN}/><path d="M48 90 L72 88" ${LN}/>` },
  excited:{ tint:'#ffd34d', svg:`<circle cx="44" cy="52" r="11" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="76" cy="52" r="11" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="44" cy="52" r="5" fill="${INK}"/><circle cx="76" cy="52" r="5" fill="${INK}"/><path d="M36 76 Q60 112 84 76Z" fill="#7a1f3d" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M10 22 L12 28 L18 30 L12 32 L10 38 L8 32 L2 30 L8 28Z" fill="#ffd34d" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M108 18 L110 24 L116 26 L110 28 L108 34 L106 28 L100 26 L106 24Z" fill="#ffd34d" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>` },
  relaxed:{ tint:'#8fe3c0', svg:`<path d="M33 56 Q44 64 55 56M65 56 Q76 64 87 56" ${LN}/><path d="M44 80 Q60 94 76 80" ${LN}/><ellipse cx="30" cy="72" rx="6" ry="4" fill="#ff8aa0" opacity=".7"/><ellipse cx="90" cy="72" rx="6" ry="4" fill="#ff8aa0" opacity=".7"/>` }
};
function accFor(level) {
  if (level >= 5) {
    return ['crown', 'shades', 'bow'];
  }
  if (level === 4) {
    return ['crown', 'shades'];
  }
  if (level === 3) {
    return ['hat', 'shades'];
  }
  if (level === 2) {
    return ['hat'];
  }
  return [];
}
const ACC = {
  hat:`<path d="M42 16 L60 -20 L78 16Z" fill="#ffc933" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M49 2 L71 2" stroke="#ff6b78" stroke-width="5"/><circle cx="60" cy="-21" r="6" fill="#ff6b78" stroke="${INK}" stroke-width="3"/>`,
  crown:`<path d="M36 16 L36 -6 L49 6 L60 -14 L71 6 L84 -6 L84 16Z" fill="#ffc933" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="60" cy="2" r="4" fill="#ff6b78" stroke="${INK}" stroke-width="2"/>`,
  shades:`<rect x="29" y="43" width="28" height="18" rx="7" fill="${INK}"/><rect x="63" y="43" width="28" height="18" rx="7" fill="${INK}"/><path d="M57 49 H63" stroke="${INK}" stroke-width="4"/><path d="M33 47 L40 47M67 47 L74 47" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`,
  bow:`<path d="M60 111 L42 102 L42 121Z M60 111 L78 102 L78 121Z" fill="#ff6b78" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="60" cy="111" r="5" fill="#ffc933" stroke="${INK}" stroke-width="3"/>`
};
function zippo(mood, level = 0, idle = false) {
  const f = FACES[mood] || FACES.happy;
  const acc = level ? accFor(level) : [];
  return `<svg class="zippo${idle ? ' idle' : ''}" viewBox="-4 -26 128 152" role="img" aria-label="Zippo, ${esc(mood)}">
    <ellipse cx="40" cy="113" rx="15" ry="8" fill="#ff6b78" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="80" cy="113" rx="15" ry="8" fill="#ff6b78" stroke="${INK}" stroke-width="4"/>
    <circle cx="8" cy="50" r="10" fill="#ff6b78" stroke="${INK}" stroke-width="4"/>
    <circle cx="112" cy="50" r="10" fill="#ff6b78" stroke="${INK}" stroke-width="4"/>
    <path d="${BODY_D}" fill="#46dba8" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    ${f.tint ? `<path d="${BODY_D}" fill="${f.tint}" opacity=".35"/>` : ''}
    <ellipse cx="60" cy="94" rx="30" ry="17" fill="#b9f3dc" opacity=".85"/>
    ${f.svg}
    ${acc.map(a => ACC[a]).join('')}
  </svg>`;
}

/* ---------- body figure ---------- */
function figure(hl, o = {}) {
  const c = (...ids) => `class="part${ids.includes(hl) ? ' hl' : ''}" data-parts="${ids.join(',')}"`;
  const SK = '#ffd9b8', SH = '#4cc9f0';
  return `<svg class="fig${o.mini ? ' mini' : ''}"${o.arrow ? ` data-arrow="${o.arrow}"` : ''} viewBox="0 0 200 320" role="img" aria-label="Ein Kind">
  <g transform="translate(5.5,0) scale(1.5)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
    <g ${c('legs')}><rect class="s" x="48" y="164" width="12" height="26" rx="5" fill="${SK}"/></g>
    <g ${c('legs')}><rect class="s" x="66" y="164" width="12" height="26" rx="5" fill="${SK}"/></g>
    <g ${c('feet')}><ellipse class="s" cx="52" cy="196" rx="14" ry="7" fill="#ff5d73"/></g>
    <g ${c('feet')}><ellipse class="s" cx="74" cy="196" rx="14" ry="7" fill="#ff5d73"/></g>
    <g ${c('arms')}><rect class="s" x="24" y="116" width="13" height="28" rx="6" fill="${SK}"/><rect class="s" x="22" y="100" width="16" height="20" rx="7" fill="${SH}"/></g>
    <g ${c('arms')}><rect class="s" x="89" y="116" width="13" height="28" rx="6" fill="${SK}"/><rect class="s" x="88" y="100" width="16" height="20" rx="7" fill="${SH}"/></g>
    <rect x="40" y="96" width="46" height="54" rx="16" fill="${SH}"/>
    <line x1="45" y1="118" x2="81" y2="118" stroke="#fff" stroke-width="4"/><line x1="45" y1="128" x2="81" y2="128" stroke="#fff" stroke-width="4"/>
    <rect x="42" y="140" width="42" height="26" rx="9" fill="#ffb347"/>
    <g ${c('knee')}><circle class="s" cx="54" cy="178" r="6" fill="${SK}"/><circle class="s" cx="72" cy="178" r="6" fill="${SK}"/></g>
    <g ${c('shoulders')}><circle class="s" cx="30" cy="104" r="8" fill="#2fb0dd"/><circle class="s" cx="96" cy="104" r="8" fill="#2fb0dd"/></g>
    <g ${c('hands')}><circle class="s" cx="30" cy="148" r="8" fill="${SK}"/></g>
    <g ${c('hands')}><circle class="s" cx="96" cy="148" r="8" fill="${SK}"/></g>
    <g ${c('fingers')}><ellipse class="s" cx="26" cy="157" rx="2.6" ry="4.5" fill="${SK}"/><ellipse class="s" cx="30" cy="158" rx="2.6" ry="4.5" fill="${SK}"/><ellipse class="s" cx="34" cy="157" rx="2.6" ry="4.5" fill="${SK}"/></g>
    <g ${c('fingers')}><ellipse class="s" cx="92" cy="157" rx="2.6" ry="4.5" fill="${SK}"/><ellipse class="s" cx="96" cy="158" rx="2.6" ry="4.5" fill="${SK}"/><ellipse class="s" cx="100" cy="157" rx="2.6" ry="4.5" fill="${SK}"/></g>
    <g ${c('ears')}><circle class="s" cx="24" cy="58" r="9" fill="${SK}"/><circle class="s" cx="102" cy="58" r="9" fill="${SK}"/></g>
    <g ${c('face')}><circle class="s" cx="63" cy="54" r="40" fill="${SK}"/></g>
    <g ${c('hair')}><path class="s" d="M25 50 Q22 12 63 12 Q104 12 101 50 Q90 30 70 34 Q64 24 52 32 Q36 32 25 50Z" fill="#5a3a2a"/></g>
    <g ${c('eyes')}><rect x="36" y="48" width="54" height="26" fill="transparent" stroke="none"/><circle class="s" cx="47" cy="60" r="9" fill="#fff"/><circle class="s" cx="79" cy="60" r="9" fill="#fff"/><circle cx="48" cy="61" r="4" fill="${INK}" stroke="none"/><circle cx="80" cy="61" r="4" fill="${INK}" stroke="none"/></g>
    <g ${c('nose')}><ellipse cx="63" cy="70" rx="7" ry="7" fill="transparent" stroke="none"/><ellipse class="s" cx="63" cy="70" rx="4" ry="5" fill="#f0a574"/></g>
    <g ${c('mouth')}><path class="s" d="M48 77 Q63 96 78 77Z" fill="#e5384f"/></g>
    <g ${c('teeth')}><rect class="s" x="55" y="78" width="7" height="6" rx="1.5" fill="#fff" stroke-width="1.6"/><rect class="s" x="63" y="78" width="7" height="6" rx="1.5" fill="#fff" stroke-width="1.6"/></g>
  </g></svg>`;
}

/* ---------- school & position icons ---------- */
const SICON = {
  ruler:`<g transform="rotate(-25 50 50)"><rect x="6" y="36" width="88" height="28" rx="5" fill="#ffd34d"/><path d="M18 36v11M30 36v7M42 36v11M54 36v7M66 36v11M78 36v7" fill="none"/></g>`,
  folder:`<path d="M8 24 H38 L46 32 H92 V82 Q92 88 86 88 H14 Q8 88 8 82Z" fill="#5cc8ff"/><rect x="18" y="26" width="64" height="28" rx="2" fill="#fffdf8"/><path d="M8 46 H92 V82 Q92 88 86 88 H14 Q8 88 8 82Z" fill="#8fdcff"/>`,
  gluestick:`<rect x="34" y="8" width="32" height="30" rx="7" fill="#5cc8ff"/><rect x="30" y="34" width="40" height="56" rx="8" fill="#ff6b78"/><rect x="30" y="54" width="40" height="18" fill="#fffdf8"/>`,
  scissors:`<circle cx="34" cy="72" r="12" fill="#ff6b78"/><circle cx="34" cy="72" r="5" fill="#fffdf8"/><circle cx="66" cy="72" r="12" fill="#ff6b78"/><circle cx="66" cy="72" r="5" fill="#fffdf8"/><path d="M24 12 L34 8 L62 56 L54 64Z" fill="#e3e9f2"/><path d="M76 12 L66 8 L38 56 L46 64Z" fill="#e3e9f2"/><circle cx="50" cy="58" r="4" fill="#ffd34d"/>`,
  sharpener:`<rect x="12" y="26" width="76" height="50" rx="12" fill="#ffd34d"/><circle cx="66" cy="51" r="11" fill="#1f1a3d"/><rect x="22" y="46" width="26" height="8" rx="4" fill="#dfe6ee"/><path d="M22 86 q8 -12 18 -2 q8 8 16 -2" fill="none" stroke="#e0a800"/>`,
  rubber:`<g transform="rotate(-20 50 50)"><rect x="10" y="32" width="80" height="36" rx="8" fill="#ff9aa5"/><path d="M18 32 H44 V68 H18 Q10 68 10 60 V40 Q10 32 18 32Z" fill="#5cc8ff"/></g>`,
  pencil:`<g transform="rotate(-35 50 50)"><rect x="24" y="38" width="50" height="24" fill="#ffd34d"/><path d="M24 38 L6 50 L24 62Z" fill="#f2c9a0"/><path d="M6 50 L12 46 L12 54Z" fill="#1f1a3d"/><rect x="74" y="38" width="8" height="24" fill="#c0c8d4"/><rect x="82" y="38" width="12" height="24" rx="5" fill="#ff9aa5"/><path d="M24 50 H74" fill="none" stroke="#e0a800" stroke-width="3"/></g>`,
  pen:`<g transform="rotate(35 50 50)"><rect x="22" y="41" width="62" height="18" rx="7" fill="#5cc8ff"/><path d="M22 41 L6 50 L22 59Z" fill="#dfe6ee"/><path d="M50 41 V33 H70 V41" fill="none"/><rect x="84" y="44" width="8" height="12" rx="3" fill="#ff6b78"/></g>`,
  book:`<rect x="18" y="10" width="64" height="80" rx="6" fill="#a98bff"/><path d="M18 16 Q18 10 24 10 H34 V90 H24 Q18 90 18 84Z" fill="#7a63e8"/><rect x="42" y="24" width="30" height="20" rx="3" fill="#fffdf8"/><path d="M47 32 H67M47 38 H62" fill="none"/>`,
  schoolbag:`<path d="M38 22 Q38 8 50 8 Q62 8 62 22" fill="none" stroke-width="5"/><rect x="18" y="20" width="64" height="72" rx="16" fill="#ff6b78"/><path d="M18 40 Q18 20 36 20 H64 Q82 20 82 40 Q50 58 18 40Z" fill="#ff8f98"/><rect x="30" y="62" width="40" height="24" rx="8" fill="#ffd34d"/><circle cx="50" cy="48" r="4.5" fill="#ffd34d"/>`,
  pencilcase:`<g transform="rotate(-12 50 50)"><rect x="10" y="30" width="80" height="42" rx="14" fill="#46dba8"/><path d="M10 46 H90" fill="none"/><rect x="42" y="42" width="16" height="8" rx="4" fill="#ffd34d"/><circle cx="26" cy="60" r="4" fill="#fffdf8"/><circle cx="74" cy="60" r="4" fill="#fffdf8"/></g>`
};
const KICON = {
  scarf:`<path d="M12 28 Q50 14 88 28 L88 46 Q50 34 12 46Z" fill="#ff6b78"/><path d="M58 40 L82 42 L86 84 L62 86Z" fill="#ff8f98"/><path d="M62 86 L86 84 M64 76 L84 74" fill="none"/><path d="M30 24 L32 40M46 20 L48 36M64 22 L66 38" fill="none" stroke-width="2.5"/>`,
  gloves:`<g transform="translate(2,8) scale(.9)"><rect x="12" y="46" width="32" height="34" rx="8" fill="#5cc8ff"/><rect x="12" y="20" width="7" height="32" rx="3.5" fill="#5cc8ff"/><rect x="20" y="14" width="7" height="38" rx="3.5" fill="#5cc8ff"/><rect x="28" y="18" width="7" height="34" rx="3.5" fill="#5cc8ff"/><rect x="36" y="26" width="7" height="28" rx="3.5" fill="#5cc8ff"/><ellipse cx="46" cy="62" rx="8" ry="5" fill="#5cc8ff" transform="rotate(30 46 62)"/><rect x="10" y="78" width="36" height="12" rx="3" fill="#ffd34d"/></g><g transform="translate(98,8) scale(-.9,.9)"><rect x="12" y="46" width="32" height="34" rx="8" fill="#5cc8ff"/><rect x="12" y="20" width="7" height="32" rx="3.5" fill="#5cc8ff"/><rect x="20" y="14" width="7" height="38" rx="3.5" fill="#5cc8ff"/><rect x="28" y="18" width="7" height="34" rx="3.5" fill="#5cc8ff"/><rect x="36" y="26" width="7" height="28" rx="3.5" fill="#5cc8ff"/><ellipse cx="46" cy="62" rx="8" ry="5" fill="#5cc8ff" transform="rotate(30 46 62)"/><rect x="10" y="78" width="36" height="12" rx="3" fill="#ffd34d"/></g>`,
  trousers:`<path d="M26 10 H74 L82 90 H56 L50 44 L44 90 H18Z" fill="#4a7bd8"/><rect x="26" y="10" width="48" height="10" fill="#2f5bb0"/><path d="M50 20 V44" fill="none"/><circle cx="40" cy="28" r="2.5" fill="#fffdf8"/>`,
  woollyhat:`<circle cx="50" cy="16" r="10" fill="#fffdf8"/><path d="M18 62 Q18 22 50 22 Q82 22 82 62Z" fill="#a98bff"/><path d="M34 62 V34 M50 62 V24 M66 62 V34" fill="none" stroke-width="2.5"/><rect x="14" y="60" width="72" height="22" rx="9" fill="#7a63e8"/><path d="M26 60 V82 M38 60 V82 M50 60 V82 M62 60 V82 M74 60 V82" fill="none" stroke-width="2"/>`,
  boots:`<g transform="translate(2,16) scale(.62)"><path d="M28 10 H60 V54 Q60 60 68 62 Q90 66 90 80 Q90 88 82 88 H28Z" fill="#8a5a3c"/><rect x="26" y="10" width="36" height="12" fill="#c98c5d"/><rect x="24" y="82" width="68" height="10" rx="3" fill="#1f1a3d"/></g><g transform="translate(40,24) scale(.62)"><path d="M28 10 H60 V54 Q60 60 68 62 Q90 66 90 80 Q90 88 82 88 H28Z" fill="#8a5a3c"/><rect x="26" y="10" width="36" height="12" fill="#c98c5d"/><rect x="24" y="82" width="68" height="10" rx="3" fill="#1f1a3d"/></g>`,
  tshirt:`<path d="M34 14 Q50 26 66 14 L92 30 L82 48 L72 42 V88 H28 V42 L18 48 L8 30Z" fill="#ff9a2e"/><path d="M34 14 Q50 26 66 14" fill="none"/><path d="M28 70 H72" fill="none" stroke="#fffdf8" stroke-width="5"/>`,
  socks:`<g transform="translate(0,14) scale(.7)"><path d="M24 10 H46 V56 Q46 62 54 64 Q72 68 72 80 Q72 88 64 88 H30 Q24 88 24 80Z" fill="#46dba8"/><rect x="24" y="10" width="22" height="12" fill="#fffdf8"/></g><g transform="translate(38,2) scale(.7)"><path d="M24 10 H46 V56 Q46 62 54 64 Q72 68 72 80 Q72 88 64 88 H30 Q24 88 24 80Z" fill="#ff8fc7"/><rect x="24" y="10" width="22" height="12" fill="#fffdf8"/></g>`,
  pullover:`<path d="M34 12 Q50 24 66 12 L90 22 L95 64 L81 68 L77 40 V88 H23 V40 L19 68 L5 64 L10 22Z" fill="#ff8f98"/><rect x="23" y="76" width="54" height="12" fill="#ff6b78"/><path d="M34 12 Q50 24 66 12" fill="none"/><path d="M23 52 H77" fill="none" stroke="#fffdf8" stroke-width="5"/>`,
  jacket:`<path d="M32 12 H68 L90 24 L95 68 L82 70 L76 44 V90 H24 V44 L18 70 L5 68 L10 24Z" fill="#ffd34d"/><path d="M50 22 V90" fill="none"/><rect x="38" y="60" width="9" height="12" rx="3" fill="#e0a800"/><path d="M32 12 L50 30 L68 12" fill="none"/>`
};
const clothesIcon = id => `<svg class="sico" viewBox="0 0 100 100" aria-hidden="true"><g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${KICON[id]}</g></svg>`;
const PICON = {
  in:`<rect x="20" y="40" width="60" height="48" rx="8" fill="#ffd34d"/><circle cx="50" cy="38" r="16" fill="#ff6b78"/><path d="M20 50 H80 V80 Q80 88 72 88 H28 Q20 88 20 80Z" fill="#ffe27a"/>`,
  on:`<rect x="22" y="50" width="56" height="38" rx="8" fill="#ffd34d"/><circle cx="50" cy="34" r="16" fill="#ff6b78"/>`,
  under:`<rect x="14" y="20" width="72" height="16" rx="6" fill="#ffd34d"/><path d="M24 36 V86 M76 36 V86" fill="none" stroke-width="5"/><circle cx="50" cy="70" r="16" fill="#ff6b78"/>`,
  infrontof:`<rect x="30" y="20" width="52" height="50" rx="8" fill="#ffd34d"/><circle cx="38" cy="68" r="18" fill="#ff6b78"/>`,
  behind:`<circle cx="68" cy="36" r="16" fill="#ff6b78"/><rect x="20" y="34" width="52" height="52" rx="8" fill="#ffd34d"/>`,
  nextto:`<rect x="14" y="34" width="42" height="48" rx="8" fill="#ffd34d"/><circle cx="74" cy="64" r="16" fill="#ff6b78"/>`,
  between:`<rect x="8" y="36" width="26" height="46" rx="6" fill="#ffd34d"/><circle cx="50" cy="66" r="15" fill="#ff6b78"/><rect x="66" y="36" width="26" height="46" rx="6" fill="#ffd34d"/>`
};
const posIcon = id => `<svg class="sico" viewBox="0 0 100 100" aria-hidden="true"><g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${PICON[id] || PICON.on}</g></svg>`;
const swatch = hex => `<svg class="sico" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 10 C74 8 92 26 90 52 C88 78 68 92 46 90 C22 88 8 70 10 46 C12 24 28 12 50 10Z" fill="${hex}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><ellipse cx="34" cy="30" rx="10" ry="6" fill="#fff" opacity=".45" transform="rotate(-30 34 30)"/></svg>`;
const colorsIcon = `<svg viewBox="0 0 100 80" aria-hidden="true"><g stroke="${INK}" stroke-width="3.5"><circle cx="34" cy="30" r="24" fill="#ff3b4e"/><circle cx="66" cy="30" r="24" fill="#ffd21f" fill-opacity=".9"/><circle cx="50" cy="54" r="24" fill="#2f8bff" fill-opacity=".85"/></g></svg>`;
const schoolIcon = id => `<svg class="sico" viewBox="0 0 100 100" aria-hidden="true"><g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${SICON[id]}</g></svg>`;

/* ---------- small ui pieces ---------- */
const STAR_D = 'M12 2.5l2.9 6.2 6.8.8-5 4.7 1.3 6.7L12 17.5 6 20.9l1.3-6.7-5-4.7 6.8-.8z';
const starSvg = (on, cls = 'st') => `<svg class="${cls}${on ? '' : ' off'}" viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR_D}"/></svg>`;
const starsRow = n => `<div class="stars" aria-label="${n} von 3 Sternen">${[1, 2, 3].map(i => starSvg(i <= n)).join('')}</div>`;
const SPK = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M16 8.5a5 5 0 010 7M18.5 6a9 9 0 010 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
const speakBtn = t => `<button class="btn small spk" data-act="say" data-say="${esc(t)}">${SPK} Anhören</button>`;

/* ---------- modes ---------- */
const MODE_ICON = {
  pick:`<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="${INK}" stroke-width="3"><rect x="5" y="5" width="26" height="26" rx="6" fill="#fff"/><rect x="35" y="5" width="26" height="26" rx="6" fill="#7be3a8"/><rect x="5" y="35" width="26" height="26" rx="6" fill="#fff"/><rect x="35" y="35" width="26" height="26" rx="6" fill="#fff"/></g></svg>`,
  tiles:`<svg viewBox="0 0 76 30" aria-hidden="true"><g stroke="${INK}" stroke-width="2.5"><rect x="2" y="2" width="22" height="26" rx="6" fill="#ffc933"/><rect x="27" y="2" width="22" height="26" rx="6" fill="#ffc933"/><rect x="52" y="2" width="22" height="26" rx="6" fill="#ffc933"/></g><g font-family="Lilita One,sans-serif" font-size="20" text-anchor="middle" fill="${INK}"><text x="13" y="22">a</text><text x="38" y="22">b</text><text x="63" y="22">c</text></g></svg>`,
  type:`<svg viewBox="0 0 64 44" aria-hidden="true"><rect x="3" y="4" width="58" height="36" rx="7" fill="#fff" stroke="${INK}" stroke-width="3"/><g fill="${INK}"><rect x="10" y="11" width="7" height="6" rx="1.5"/><rect x="21" y="11" width="7" height="6" rx="1.5"/><rect x="32" y="11" width="7" height="6" rx="1.5"/><rect x="43" y="11" width="7" height="6" rx="1.5"/><rect x="15" y="21" width="7" height="6" rx="1.5"/><rect x="26" y="21" width="7" height="6" rx="1.5"/><rect x="37" y="21" width="7" height="6" rx="1.5"/></g><rect x="16" y="31" width="32" height="5" rx="2" fill="${INK}"/></svg>`,
  phrases:`<svg viewBox="0 0 68 52" aria-hidden="true"><path d="M8 8 H60 Q64 8 64 14 V34 Q64 40 58 40 H28 L16 48 V40 H10 Q6 40 6 34 V14 Q6 8 8 8Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M16 20 H52 M16 29 H40" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></svg>`
};
const MODES = [
  { id:'mix',     title:'Alles gemischt',   desc:'Auswählen, Buchstaben legen und Tippen im Wechsel' },
  { id:'pick',    title:'Auswählen',        desc:'Tippe auf die richtige Antwort' },
  { id:'tiles',   title:'Buchstaben legen', desc:'Lege das Wort aus Buchstaben-Kacheln. Die Tastatur geht auch.' },
  { id:'type',    title:'Tippen',           desc:'Schreibe das Wort mit der Tastatur, ganz ohne Hilfe' },
  { id:'phrases', title:'Phrasen',          desc:'Kurze Sätze verstehen und aus Wörtern bauen' }
];
