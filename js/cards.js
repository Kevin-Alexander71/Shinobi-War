/* ============================================================
   CATÁLOGO DE CARTAS  ·  js/cards.js
   ------------------------------------------------------------
   FLUJO PARA AGREGAR UNA CARTA NUEVA (lo hago yo cuando dices "agrega esta carta"):
   1) El PNG (2:3) pasa por  tools/quitar_fondo.py  → quita el fondo blanco exterior
      y queda guardado en assets/cartas/ (siempre, sin que lo pidas).
   2) Se añade UNA línea al final con add(...). El aura se asigna sola:
        add(id, 'Nombre', 'Niño|Niña', 'archivo.png', nin, cha, tai, gen, 'Versión')
      Versión = etapa del personaje: 'Niño' (por defecto), 'Shippuden', 'Taka', 'Sabio'…
      Estadísticas de 0 a 999.
   3) AURA: se busca en AURAS[personaje][versión]; si no existe esa versión usa la base
      del personaje; si el personaje es nuevo se genera un color único y coherente
      a partir de su nombre. Para fijar uno a mano: añádelo a AURAS o pasa { aura:'#hex' } como 10.º argumento.
   El juego reparte desde esta lista (mínimo 10 cartas).
   ============================================================ */
(function () {
  const IMG_PATH = 'assets/cartas/';
  const STATS = ['nin', 'cha', 'tai', 'gen'];   // orden del choque
  const CARDS = [];

  /* ---- AURAS por personaje y versión (luz leve alrededor del borde del marco) ---- */
  const AURAS = {
    naruto:    { base: '#ff9a2e', 'Niño': '#ff9a2e', Shippuden: '#ffb81f', Sabio: '#ff7a1a', 'Manto Kyūbi': '#ff3b1f', Kyubi: '#ffb020' },        // naranja / dorado
    sasuke:    { base: '#7a5cff', 'Niño': '#7a5cff', Shippuden: '#3d8bff', Taka: '#a64dff', 'Marca Maldita': '#8a4dff', Rinnegan: '#b57bff' },         // morado / azul eléctrico
    sakura:    { base: '#ff6fae' },                                                                  // rosa cerezo
    rock:      { base: '#3fe06a' },                                                                  // verde
    neji:      { base: '#b9a2ff' },                                                                  // lila byakugan
    gaara:     { base: '#e8b24a' },                                                                  // arena
    shikamaru: { base: '#4fbf7a' },                                                                  // verde sombra
    hinata:    { base: '#a98bff' },                                                                  // violeta suave
    kiba:      { base: '#c9a878' },                                                                  // tierra
    shino:     { base: '#8a7bd6' },                                                                  // insectos / violeta oscuro
    choji:     { base: '#ff8a3c' },                                                                  // naranja ardiente
    ino:       { base: '#c77dff' },                                                                  // orquídea
    tenten:    { base: '#e0425a' },                                                                  // carmesí acero
    kakashi:   { base: '#8fd3ff', 'Sin Sharingan': '#8fd3ff', Sharingan: '#ff4a4a' }, jiraiya: { base: '#ff5a3c' }, itachi: { base: '#e0182b', 'Edo Tensei': '#b3263a' },        // reservados para próximas cartas
    kabuto:    { base: '#7fe0c9' }, temari:  { base: '#7fd1ff' },
    kimimaro:  { base: '#d6dcff' },                                                                  // hueso pálido
    konohamaru:{ base: '#e8a33a' },                                                                  // bufanda / arena de Konoha
    might:     { base: '#3fe06a' },                                                                  // verde Guy
    iruka:     { base: '#7fb0e0' }, ebisu: { base: '#6fc4a4' },                                      // sensei: azul / verde jade
    zabuza:    { base: '#8fa3b8' }, haku: { base: '#8fe6f2' },                                       // niebla / hielo
    orochimaru:{ base: '#a56bd9' },                                                                  // serpiente violeta
    madara:    { base: '#c2185b', 'Edo Tensei': '#b3263a', Bijuu: '#8ff0e0' },                         // carmesí Uchiha / chakra blanco-turquesa
    minato:    { base: '#ffd23f', Sensei: '#ffd23f', Hokage: '#ffe27a', 'Edo Tensei': '#8ec9ff' },   // relámpago amarillo
    obito:     { base: '#ff7a2e', Akatsuki: '#ff7a2e' },                                             // máscara naranja
    shisui:    { base: '#5aa9ff' },                                                                  // azul cuervo
    tsunade:   { base: '#8fdc5a' }                                                                   // verde Sannin
  };
  const keyOf = n => n.toLowerCase().split(' ')[0].normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function auraFor(name, ver) {                                     // aura automática (nunca falla)
    const a = AURAS[keyOf(name)];
    if (a) return a[ver] || a.base;
    let h = 0; for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360;   // personaje nuevo: tono único por nombre
    return `hsl(${h} 85% 62%)`;
  }

  /* ---- TIENDA / CANJE ----
     starter:true  = carta inicial (ya desbloqueada). Por defecto lo son los ids 1-13; las nuevas se canjean con Ryō.
     PRECIO AUTOMÁTICO según la suma de estadísticas (curva cuadrática: las cartas fuertes cuestan MUCHO más):
         precio = PRICE_TOP.price × (suma / PRICE_TOP.total)²   → redondeado a 100, mínimo PRICE_MIN
     Techo: Madara Bijuu (suma 3770, la carta más fuerte) = 70,000 Ryō. Para fijar un precio a mano: add(..., { price: 12000 }) (precio final, sin multiplicadores).
     Para regalar una carta nueva desde el inicio: { starter: true }. */
  const STARTER_MAX_ID = 13;
  const PRICE_TOP = { total: 3770, price: 70000 };       // carta de referencia: la MÁS FUERTE del catálogo (Madara Bijuu). Si añades una más fuerte, sube total aquí y el resto se reacomoda solo
  const PRICE_MIN = 500;
  const autoPrice = tot => Math.max(PRICE_MIN, Math.round(PRICE_TOP.price * (tot / PRICE_TOP.total) ** 2 / 100) * 100);
  function add(id, name, type, file, nin, cha, tai, gen, ver, opt = {}) {
    ver = ver || type;                                   // versión/etapa: por defecto 'Niño' o 'Niña' (según el tipo)
    const tot = nin + cha + tai + gen;
    CARDS.push({ id, name, type, ver, char: keyOf(name), img: IMG_PATH + file, nin, cha, tai, gen, aura: opt.aura || auraFor(name, ver),
      starter: opt.starter ?? id <= STARTER_MAX_ID, price: opt.price ?? autoPrice(tot) });
  }

  //  id   nombre       tipo     archivo               Nin  Cha  Tai  Gen   versión
  add(1,  'Naruto',    'Niño', 'naruto_niño.png',     210, 480, 185,  40);
  add(2,  'Sasuke',    'Niño', 'sasuke_niño.png',     290, 240, 220, 275);
  add(3,  'Sakura',    'Niña', 'sakura_niña.png',      95, 130, 190,  75);
  add(4,  'Rock Lee',  'Niño', 'rocklee_niño.png',      0,   0, 350,   0);
  add(5,  'Neji',      'Niño', 'neji_niño.png',       240, 250, 340, 120);
  add(6,  'Gaara',     'Niño', 'gaara_niño.png',      360, 430, 140,  90);
  add(7,  'Shikamaru', 'Niño', 'shikamaru_niño.png',  235, 150, 115, 210);
  add(8,  'Hinata',    'Niña', 'hinata_niña.png',     150, 175, 220, 110);
  add(9,  'Kiba',      'Niño', 'kiba_niño.png',       185, 210, 265,  60);
  add(10, 'Shino',     'Niño', 'shino_niño.png',      275, 230, 145, 160);
  add(11, 'Chōji',     'Niño', 'choji_niño.png',      195, 260, 250,  45);
  add(12, 'Ino',       'Niña', 'ino_niña.png',        165, 140,  95, 200);
  add(13, 'Tenten',    'Niña', 'tenten_niña.png',     160, 145, 245,  85);
  add(15, 'Temari',     'Niña', 'temari_niña.png',           285, 245, 160, 125);
  add(16, 'Kimimaro',   'Niño', 'kimimaro_danza_osea.png',   320, 310, 375, 110);
  add(17, 'Kakashi',    'Niño', 'kakashi_equipo7.png',       530, 320, 500, 360, 'Sin Sharingan');
  add(18, 'Naruto',     'Niño', 'naruto_manto_kyubi.png',    360, 640, 390,  60, 'Manto Kyūbi');
  add(19, 'Sasuke',     'Niño', 'sasuke_marca_maldita.png',  440, 420, 430, 350, 'Marca Maldita');
  add(20, 'Kakashi',    'Niño', 'kakashi_sharingan.png',      580, 310, 540, 490, 'Sharingan');
  add(21, 'Might Guy',  'Niño', 'mightguy_jonin.png',        110, 340, 620,  70, 'Jōnin');
  add(22, 'Konohamaru', 'Niño', 'konohamaru_genin.png',      115, 105,  70,  55, 'Genin');
  add(23, 'Ebisu',      'Niño', 'ebisu_sensei.png',          210, 180, 140, 190, 'Sensei');
  add(24, 'Iruka',      'Niño', 'iruka_sensei.png',          230, 195, 215, 150, 'Sensei');
  add(25, 'Zabuza',     'Niño', 'zabuza_espadachin.png',     460, 370, 410, 140, 'Espadachín');
  add(26, 'Haku',       'Niño', 'haku_hielo.png',            430, 330, 320, 130, 'Espejos de Hielo');
  add(27, 'Orochimaru', 'Niño', 'orochimaru_joven.png',      630, 560, 450, 520, 'Parte 1');
  add(28, 'Jiraiya',    'Niño', 'jiraiya_sannin.png',        610, 580, 470, 310, 'Sannin');
  add(29, 'Tsunade',    'Niña', 'tsunade_sannin.png',        390, 490, 640, 160, 'Sannin');
  add(31, 'Kabuto',     'Niño', 'kabuto_espia.png',          410, 390, 380, 240, 'Espía');
  add(32, 'Itachi',     'Niño', 'itachi_akatsuki.png',       670, 520, 510, 740, 'Akatsuki');
  add(33, 'Shisui',     'Niño', 'shisui_ambu.png',           630, 540, 570, 710, 'Uchiha');
  add(34, 'Obito',      'Niño', 'tobi_akatsuki.png',         640, 560, 530, 690, 'Akatsuki');
  add(35, 'Madara',     'Niño', 'madara_ems.png',            780, 760, 680, 790, 'Mangekyō Eterno');
  add(36, 'Sasuke',     'Niño', 'sasuke_estapa2.png',        690, 610, 640, 700, 'Etapa II');
  add(37, 'Obito',      'Niño', 'obito_joven.png',           640, 560, 530, 690, 'Uchiha');
  add(38, 'Minato',     'Niño', 'minato_hokage.png',         760, 640, 660, 490, 'Hokage');
  add(39, 'Minato',     'Niño', 'minato_edotensei.png',      790, 720, 680, 510, 'Edo Tensei');
  add(40, 'Madara',     'Niño', 'madara_edotensei.png',      840, 820, 740, 810, 'Edo Tensei');
  add(41, 'Minato',     'Niño', 'minato_sensei.png',         720, 610, 630, 460, 'Sensei');
  add(42, 'Madara',     'Niño', 'madara_bijuu.png',          960, 980, 890, 940, 'Bijuu');
  add(43, 'Naruto',     'Niño', 'naruto_kyubi.png',          870, 910, 820, 440, 'Kyubi');
  add(44, 'Sasuke',     'Niño', 'sasuke_rinnengan.png',      930, 890, 880, 950, 'Rinnegan');
  add(45, 'Itachi',     'Niño', 'itachi_edotensei.png',      760, 710, 610, 830, 'Edo Tensei');
  // add(28, 'Sasuke', 'Niño', 'sasuke_shippuden.png', 400, 300, 280, 380, 'Shippuden');   // ← ejemplo de versión

  /* ============================================================
   SINERGIAS  (se evalúan en js/game.js → activeSynergies)
   ------------------------------------------------------------
   Una sinergia se activa si el equipo contiene UNA carta por cada miembro, y cada miembro exige
   personaje (k = primera palabra del nombre en minúsculas, sin tildes) Y versión/etapa EXACTA (ver).
   No basta con el nombre: Kakashi 'Sharingan' NO cuenta para 'Sin Sharingan'.
   Efectos (todos opcionales y sutiles, para no romper el 0–4):
     boost:{ stats:'all' | ['nin','cha'…], v:25 }  → suma v a esas estadísticas de los miembros (solo al comparar)
     swaps:1                                         → +1 cambio (solo en Mazo Aleatorio; en Mi Equipo no hay cambios)
     clutch:true                                     → SALVAGUARDA: una vez, en la 4.ª ronda, si vas perdiendo por ≤1 punto
                                                       y pierdes la ronda, el rival NO suma el punto (queda empate).
   Para añadir una sinergia nueva: copia un bloque, cambia id/name/members/efectos. Las versiones que aún no existen
   en el catálogo (Guerra, Edo Tensei…) quedan listas: se activarán cuando agregues esas cartas con ese mismo 'ver'.
   Ojo Sakura/Temari…: su versión por defecto es 'Niña' (se toma del tipo).
   ============================================================ */
const SYNERGIES = [
  { id: 'team7', name: 'Equipo 7 Clásico', nameEn: 'Classic Team 7',
    members: [{ k: 'naruto', ver: 'Niño' }, { k: 'sasuke', ver: 'Niño' }, { k: 'sakura', ver: 'Niña' }, { k: 'kakashi', ver: 'Sin Sharingan' }],
    boost: { stats: 'all', v: 25 } },
  { id: 'team7war', name: 'Equipo 7 Guerra', nameEn: 'War Team 7',          // 4.ª Guerra Ninja vs. Madara (cartas con ver:'Guerra')
    members: [{ k: 'naruto', ver: 'Guerra' }, { k: 'sasuke', ver: 'Guerra' }, { k: 'sakura', ver: 'Guerra' }, { k: 'kakashi', ver: 'Guerra' }],
    boost: { stats: ['nin', 'cha'], v: 30 }, clutch: true },
  { id: 'uchiha', name: 'Linaje Uchiha', nameEn: 'Uchiha Bloodline',          // versiones de ejemplo: ajústalas a las cartas reales
    members: [{ k: 'madara', ver: 'Mangekyō Eterno' }, { k: 'sasuke', ver: 'Etapa II' }, { k: 'obito', ver: 'Akatsuki' }, { k: 'itachi', ver: 'Akatsuki' }],
    boost: { stats: ['nin', 'gen'], v: 30 }, swaps: 1 }
];

window.NinjaCards = { CARDS, STATS, SYNERGIES, auraFor };
})();
