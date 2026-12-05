'use strict';

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const CLASH_PAIRS = [['teeth','mouth'], ['legs','knee'], ['arms','hands'], ['arms','shoulders'], ['hands','shoulders'], ['hands','fingers'], ['face','eyes'], ['face','nose'], ['face','ears'], ['face','hair'], ['face','mouth']];
const clashes = (a, b) => CLASH_PAIRS.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
const others = (list, ex, k) => shuffle(list.filter(x => x !== ex && !(ex.world === 'body' && clashes(ex.id, x.id)))).slice(0, k);

/* ---------- content ---------- */
const FEEL = [
  { id:'happy',  en:'happy',  de:'glücklich', sent:'Ich bin glücklich.' },
  { id:'sad',    en:'sad',    de:'traurig',   sent:'Ich bin traurig.' },
  { id:'okay',   en:'okay',   de:'geht so',   sent:'Ich bin okay.' },
  { id:'tired',  en:'tired',  de:'müde',      sent:'Ich bin müde.' },
  { id:'scared', en:'scared', de:'ängstlich', sent:'Ich habe Angst.' },
  { id:'fine',   en:'fine',   de:'gut',       sent:'Mir geht es gut.' },
  { id:'angry',  en:'angry',  de:'wütend',    sent:'Ich bin wütend.' },
  { id:'sick',   en:'sick',   de:'krank',     sent:'Ich bin krank.' },
  { id:'bored',  en:'bored',  de:'gelangweilt', sent:'Mir ist langweilig.' },
  { id:'excited', en:'excited', de:'aufgeregt', sent:'Ich bin aufgeregt.' },
  { id:'relaxed', en:'relaxed', de:'entspannt', sent:'Ich bin entspannt.' }
].map(w => ({ ...w, key:'f_' + w.id, world:'feelings' }));

const NUMW = ['one','two','three','four','five','six','seven','eight','nine','ten'];
const NUMS = NUMW.map((en, i) => ({ id:'n' + (i + 1), n:i + 1, en, de:String(i + 1), key:'n_' + (i + 1), world:'numbers' }));

const BODY = [
  ['eyes','Augen'],['nose','Nase'],['mouth','Mund'],['arms','Arme'],
  ['hands','Hände'],['fingers','Finger'],
  ['legs','Beine'],['knee','Knie'],['feet','Füße'],
  ['ears','Ohren'],['shoulders','Schultern'],['face','Gesicht'],['hair','Haare'],
  ['teeth','Zähne']
].map(([en, de]) => ({ id:en, en, de, key:'b_' + en, world:'body' }));

const SCHOOL = [
  ['ruler','ruler','Lineal'],['folder','folder','Mappe'],['gluestick','glue stick','Klebestift'],
  ['scissors','scissors','Schere'],['sharpener','pencil sharpener','Spitzer'],['rubber','rubber','Radiergummi'],
  ['pencil','pencil','Bleistift'],['pen','pen','Kuli'],['book','book','Buch'],
  ['schoolbag','schoolbag','Schultasche'],['pencilcase','pencil case','Federpennal']
].map(([id, en, de]) => ({ id, en, de, key:'s_' + id, world:'school' }));

const CLOTHES = [
  ['scarf','scarf','Schal'],['gloves','gloves','Handschuhe'],['trousers','trousers','Hose'],
  ['woollyhat','woolly hat','Wollmütze'],['boots','boots','Stiefel'],['tshirt','T-shirt','T-Shirt'],
  ['socks','socks','Socken'],['pullover','pullover','Pullover'],['jacket','jacket','Jacke']
].map(([id, en, de]) => ({ id, en, de, key:'k_' + id, world:'clothes' }));

const COLORS = [['green','grün','#3fcf6b'],['orange','orange','#ff9a2e'],['pink','rosa','#ff8fc7'],['gray','grau','#9a9aa8'],['purple','lila','#8d63ff'],['brown','braun','#8a5a3c'],['white','weiß','#ffffff'],['black','schwarz','#15122b'],['yellow','gelb','#ffd21f'],['blue','blau','#2f8bff'],['red','rot','#ff3b4e']]
  .map(([en, de, hex]) => ({ id:en, en, de, hex, key:'c_' + en, world:'colors' }));

const POSITIONS = [
  ['in','in','in (drinnen)'],['on','on','auf'],['under','under','unter'],
  ['infrontof','in front of','vor'],['behind','behind','hinter'],
  ['nextto','next to','neben'],['between','between','zwischen']
].map(([id, en, de]) => ({ id, en, de, key:'p_' + id, world:'positions' }));

const W = {
  feelings: { title:'Feelings',  de:'Gefühle',     color:'#ff8f98', words:FEEL },
  numbers:  { title:'Numbers',   de:'Zahlen 1 bis 10', color:'#5cc8ff', words:NUMS },
  body:     { title:'Body',      de:'Körperteile', color:'#ffd34d', words:BODY },
  school:   { title:'School',    de:'Schulsachen', color:'#9fe8c8', words:SCHOOL },
  colors:   { title:'Colors',    de:'Farben',      color:'#ffb78a', words:COLORS },
  clothes:  { title:'Clothes',   de:'Kleidung',    color:'#ffa8d8', words:CLOTHES },
  positions:{ title:'Positions', de:'Positionen',  color:'#c7b8ff', words:POSITIONS },
  mix:      { title:'Challenge', de:'Alles gemischt', color:'#1f1a3d' }
};
const WORLD_KEYS = ['feelings', 'numbers', 'body', 'school', 'colors', 'clothes', 'positions'];
const ALLW = [...FEEL, ...NUMS, ...BODY, ...SCHOOL, ...COLORS, ...CLOTHES, ...POSITIONS];

const PHRASES = [
  // Feelings
  ['f_happy','feelings','I am happy.','Ich bin glücklich.',['I am ','happy','.'],['sad','tired','angry']],
  ['f_sad','feelings','I am sad.','Ich bin traurig.',['I am ','sad','.'],['happy','fine','scared']],
  ['f_tired','feelings','I am tired.','Ich bin müde.',['I am ','tired','.'],['happy','angry','okay']],
  ['f_angry','feelings','I am angry.','Ich bin wütend.',['I am ','angry','.'],['sad','fine','tired']],
  ['f_sick','feelings','I am sick.','Ich bin krank.',['I am ','sick','.'],['happy','fine','okay']],
  ['f_bored','feelings','I am bored.','Mir ist langweilig.',['I am ','bored','.'],['tired','happy','sad']],
  ['f_excited','feelings','I am excited.','Ich bin aufgeregt.',['I am ','excited','.'],['sad','tired','okay']],
  ['f_relaxed','feelings','I am relaxed.','Ich bin entspannt.',['I am ','relaxed','.'],['angry','scared','sick']],
  ['f_scared','feelings','I am scared.','Ich habe Angst.',['I am ','scared','.'],['happy','okay','fine']],
  ['f_how','feelings','How are you?','Wie geht es dir?',['How ','are',' you?'],['is','am','do']],
  ['f_fine','feelings','I am fine, thank you.','Mir geht es gut, danke.',['I am ','fine',', thank you.'],['sad','scared','angry']],
  // Numbers
  ['n_seven','numbers','I am seven.','Ich bin sieben.',['I am ','seven','.'],['three','ten','one']],
  ['n_eight','numbers','I am eight.','Ich bin acht.',['I am ','eight','.'],['two','five','nine']],
  ['n_twobooks','numbers','I have two books.','Ich habe zwei Bücher.',['I have ','two',' books.'],['six','nine','ten']],
  ['n_threepens','numbers','I have three pens.','Ich habe drei Kulis.',['I have ','three',' pens.'],['one','seven','eight']],
  ['n_countten','numbers','Count to ten!','Zähl bis zehn!',['Count to ','ten','!'],['two','four','six']],
  ['n_showfive','numbers','Show me five!','Zeig mir fünf!',['Show me ','five','!'],['one','eight','nine']],
  // Body
  ['b_stretcharms','body','Stretch your arms.','Streck deine Arme aus.',['Stretch your ','arms','.'],['legs','feet','teeth']],
  ['b_stretchlegs','body','Stretch your legs.','Streck deine Beine aus.',['Stretch your ','legs','.'],['arms','hands','hair']],
  ['b_shakehands','body','Shake your hands.','Schüttle deine Hände.',['Shake your ','hands','.'],['feet','face','mouth']],
  ['b_shakefingers','body','Shake your fingers.','Schüttle deine Finger.',['Shake your ','fingers','.'],['legs','teeth','hair']],
  ['b_shakefeet','body','Shake your feet.','Schüttle deine Füße.',['Shake your ','feet','.'],['arms','face','mouth']],
  ['b_bathroom','body','Go into the bathroom.','Geh ins Badezimmer.',['Go into the ','bathroom','.'],['schoolbag','pencil case','book']],
  ['b_washface','body','Wash your face.','Wasch dein Gesicht.',['Wash your ','face','.'],['teeth','legs','feet']],
  ['b_brushhair','body','Brush your hair.','Bürste deine Haare.',['Brush your ','hair','.'],['hands','feet','mouth']],
  ['b_brushteeth','body','Brush your teeth.','Putz deine Zähne.',['Brush your ','teeth','.'],['arms','legs','face']],
  ['b_openmouth','body','Open your mouth.','Mach deinen Mund auf.',['Open your ','mouth','.'],['hair','fingers','feet']],
  ['b_goodmorning','body','Say: Good morning!','Sag: Guten Morgen!',['Say: Good ','morning','!',],['night','book','happy']],
  // School
  ['s_casebag','school','The pencil case is under the schoolbag.','Das Federpennal ist unter der Schultasche.',['The pencil case is ','under',' the schoolbag.'],['on','in','behind']],
  ['s_rubbercase','school','The rubber is in the pencil case.','Der Radiergummi ist im Federpennal.',['The rubber is ','in',' the pencil case.'],['on','under','next to']],
  ['s_gluebook','school','The glue stick is on the book.','Der Klebestift ist auf dem Buch.',['The glue stick is ','on',' the book.'],['under','in','behind']],
  ['s_pencilbook','school','The pencil is on the book.','Der Bleistift ist auf dem Buch.',['The ','pencil',' is on the book.'],['ruler','rubber','folder']],
  ['s_rulerfolder','school','The ruler is under the folder.','Das Lineal ist unter der Mappe.',['The ruler is ','under',' the folder.'],['on','in','between']],
  // Colors
  ['c_red','colors','It is red.','Es ist rot.',['It is ','red','.'],['blue','green','yellow']],
  ['c_blue','colors','It is blue.','Es ist blau.',['It is ','blue','.'],['red','black','white']],
  ['c_green','colors','It is green.','Es ist grün.',['It is ','green','.'],['orange','pink','gray']],
  ['c_bagyellow','colors','My bag is yellow.','Meine Tasche ist gelb.',['My bag is ','yellow','.'],['brown','purple','black']],
  ['c_likepurple','colors','I like purple.','Ich mag Lila.',['I like ','purple','.'],['gray','white','green']],
  ['c_sunyellow','colors','The sun is yellow.','Die Sonne ist gelb.',['The sun is ','yellow','.'],['blue','black','purple']],
  // Clothes
  ['k_jacket','clothes','I am wearing a jacket.','Ich trage eine Jacke.',['I am wearing a ','jacket','.'],['scarf','pullover','T-shirt']],
  ['k_gloves','clothes','I put on my gloves.','Ich ziehe meine Handschuhe an.',['I put on my ','gloves','.'],['socks','boots','scarf']],
  ['k_hat','clothes','I put on my woolly hat.','Ich setze meine Wollmütze auf.',['I put on my ','woolly hat','.'],['scarf','jacket','boots']],
  ['k_trousers','clothes','My trousers are blue.','Meine Hose ist blau.',['My ','trousers',' are blue.'],['socks','gloves','boots']],
  ['k_sallyscarf','clothes','Sally is wearing her scarf.','Sally trägt ihren Schal.',['Sally is wearing her ','scarf','.'],['jacket','pullover','gloves']],
  ['k_tshirt','clothes','I am wearing a T-shirt.','Ich trage ein T-Shirt.',['I am wearing a ','T-shirt','.'],['pullover','jacket','scarf']],
  ['k_boots','clothes','Put on your boots.','Zieh deine Stiefel an.',['Put on your ','boots','.'],['socks','gloves','trousers']],
  // Positions
  ['p_ontable','positions','It is on the table.','Es ist auf dem Tisch.',['It is ','on',' the table.'],['under','in','behind']],
  ['p_underchair','positions','It is under the chair.','Es ist unter dem Stuhl.',['It is ','under',' the chair.'],['on','in','next to']],
  ['p_inbag','positions','It is in the bag.','Es ist in der Tasche.',['It is ','in',' the bag.'],['on','under','behind']],
  ['p_infrontbox','positions','It is in front of the box.','Es ist vor der Kiste.',['It is ','in front of',' the box.'],['behind','under','in']],
  ['p_behinddoor','positions','It is behind the door.','Es ist hinter der Tür.',['It is ','behind',' the door.'],['in front of','on','in']],
  ['p_nextbook','positions','It is next to the book.','Es ist neben dem Buch.',['It is ','next to',' the book.'],['in','under','between']],
  ['p_betweenbooks','positions','It is between the books.','Es ist zwischen den Büchern.',['It is ','between',' the books.'],['on','in','behind']]
].map(([id, world, en, de, gap, opts]) => ({ id, world, en, de, gap, opts, key:'ph_' + id, isPhrase:true }));
const PHRASES_BY_W = WORLD_KEYS.reduce((m, k) => (m[k] = PHRASES.filter(p => p.world === k), m), {});
const GOAL = 20;
