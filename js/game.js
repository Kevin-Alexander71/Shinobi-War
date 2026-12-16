/* ============================================================
   SHINOBI WAR · js/game.js
   Secciones: 1 Config · 2 Textos · 3 Audio · 4 Rival (IA) ·
              5 Escenarios · 6 Utilidades/UI · 7 Motor · 8 Menús ·
              9 Perfil y Lobby · 10 Online (salas con amigos)
   ============================================================ */
(() => {
'use strict';
const { CARDS, STATS, SYNERGIES } = NinjaCards;
const $ = s => document.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd = (a, b) => a + Math.random() * (b - a);
const shuffle = (a, R = Math.random) => { for (let i = a.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- 1. CONFIG (cambia reglas aquí) ---------- */
const CFG = {
  hand: 4,          // cartas por jugador
  rounds: 4,        // rondas normales
  roundSecs: 45,    // tiempo único por ronda
  maxSwaps: 2,      // cambios por jugador en toda la partida
  suddenSecs: 30,   // tiempo para elegir 1 de 2 cartas en Muerte Súbita
  stepMs: 1400,     // duración de cada estadística en el choque
  startRyo: 100,    // Ryō iniciales de un perfil nuevo
  creatorRyo: 1000000,                                    // Ryō que da el código del creador CADA VEZ que se usa (es acumulable: 3 usos = 3.000.000)
  maxRyo: 100000000,                                      // tope total de Ryō que se puede tener (100.000.000)
  creatorNames: ['pl4yboybro'],                           // nombre de perfil (sin importar mayúsculas) que recibe creatorRyo
  reward: { sweep: 750, win: 500, suddenWin: 250 },        // Ryō por partida: ganar 4-0 / ganar 3-1 (u otra victoria normal) / ganar desde Muerte Súbita. Perder = 0
  musicFile: ''     // ej. 'assets/audio/musica.mp3' para usar un archivo en vez del sintetizador
};

/* ---------- 2. TEXTOS (ES / EN) ---------- */
const TXT = {
  es: { tag:'GUERRA DE CARTAS SHINOBI', play:'JUGAR', options:'OPCIONES', back:'VOLVER', language:'Idioma', music:'Música', sfx:'Efectos',
    credits:'Créditos', createdBy:'Creado por', you:'Tú', rival:'Rival', rivalName:'Shinobi Oscuro', ready:'LISTO', round:'Ronda', death:'Ronda a Muerte',
    choose:'ELEGIR', swap:'CAMBIAR', bonus:'BONUS x2', nin:'Ninjutsu', cha:'Chakra', tai:'Taijutsu', gen:'Genjutsu',
    hint:'Toca una carta para inspeccionarla', waiting:'Esperando al rival…',
    wonRound:'¡Ganaste la ronda!', lostRound:'Perdiste la ronda', drawRound:'Ronda empatada', youDouble:'¡Tu x2 decidió ventaja!',
    rivalDouble:'El rival ganó la estadística x2', points:'pts', roundPt:'+1 PUNTO DE RONDA', noRoundPt:'Nadie suma punto de ronda', wins:'ganó',
    none:'ninguna', deathMsg:'Empate: una carta a ciegas decide', victory:'¡Victoria!', defeat:'Derrota',
    again:'JUGAR DE NUEVO', menu:'MENÚ',
    lobby:'LOBBY', played:'Partidas', wins:'Victorias', losses:'Derrotas', friendly:'PARTIDA AMISTOSA',
    online:'PARTIDA ONLINE', createRoom:'CREAR SALA', joinRoom:'UNIRSE', invite:'INVITAR',
    roomWait:'Sala {c} lista · esperando a tu amigo…', roomNoSrv:'Servidor online aún no conectado (vista previa)', netConn:'Conectando…', netErr:'No se pudo conectar. Revisa tu internet e intenta otra vez.', netNone:'No existe la sala {c}. Revisa el código.', netFull:'La sala {c} ya está ocupada.', netVer:'Tienen versiones distintas del juego. Instalen los dos el mismo APK.', netTeam:'Modo Clásico: los dos necesitan su equipo completo en Mi Equipo (5 cartas).', netLost:'Se perdió la conexión con tu amigo.', netLeft:'Tu amigo salió de la partida.', roomJoin:'Uniéndose a {c}…', roomBad:'Escribe un código de 5 letras',
    shareTxt:'¡Únete a mi sala de SHINOBI WAR! Código: {c}', copied:'Código copiado', r0:'Genin', r1:'Chūnin', r2:'Jōnin', r3:'Kage',
    sudden:'MUERTE SÚBITA', suddenSub:'Elige 1 de 2 cartas · sin cambios', pickOne:'Elige 1 de tus 2 cartas', suddenTeam:'Entra tu carta de reserva',
    ryo:'Ryō', streak:'Racha', best:'Mejor', subTeam:'MODO CLÁSICO', subRand:'MODO CAOS',
    duo:'COOPERATIVO', ally:'Aliado', ourTeam:'Tu equipo', rivalTeam:'Equipo Rival', waitingAll:'Esperando a los demás…',
    teamEd:'MI EQUIPO', shop:'TIENDA', starter:'Titular', reserve:'Reserva', save:'GUARDAR', clear:'VACIAR', auto:'AUTO', saved:'Equipo guardado ✓',
    teamCount:'{n}/5 cartas · 4 titulares + 1 reserva', teamBad:'Equipo incompleto ({n}/5). Arma 4 titulares + 1 reserva en Mi Equipo.',
    sId:'Nº', sTot:'Total', ownedTag:'OBTENIDA', buy:'CANJEAR', noRyo:'te faltan {n} ryō', locked:'bloqueadas · cánjealas en la Tienda',
    synNone:'Sin sinergias activas', clutch:'Salvaguarda', allStats:'todas las stats', history:'Historial', histNone:'Aún no hay partidas', hW:'V', hL:'D',
    mTeam:'Clásico', mRand:'Caos', sdShort:'M. Súbita', sd:'Muerte Súbita', streakNow:'Racha', bestStreak:'Mejor racha',
    roundsBonus:'Rondas', winBonus:'Victoria', lossBonus:'Participación', sdBonus:'M. Súbita', streakBonus:'Racha', sweepBonus:'Victoria perfecta',
    gfx:'Gráficos', gfxHigh:'Altos', gfxMed:'Medianos', gfxLow:'Bajos',
    gfxNoteHigh:'Todos los efectos: brillos, partículas y animaciones.', gfxNoteMed:'Equilibrado: menos partículas y efectos. Recomendado.', gfxNoteLow:'Máximo rendimiento: sin brillos ni partículas.',
    sceneTitle:'ELIGE EL ESCENARIO', pickScene:'ELEGIR', sceneRandom:'Al azar', j1:'J1', j2:'J2', picked:'eligió ✓', picking:'eligiendo…',
    sceneSame:'¡Mismo escenario!', sceneCoin:'Sorteo 50 / 50', sceneWinner:'Escenario de {p}',
    coop_solo:'Solo', coop_soloD:'Tú + bot aliado contra 2 bots', coop_friend:'Con un amigo', coop_friendD:'Tú + tu amigo contra 2 bots',
    coop_duel:'Cada quien con su bot', coop_duelD:'Tú + bot contra tu amigo + bot', coop_full:'2 contra 2 entre amigos', coop_fullD:'Tú + tu amigo contra 2 amigos',
    seatYou:'Tú', seatAlly:'Aliado', seatR1:'Rival 1', seatR2:'Rival 2', seatBot:'Bot', seatFriend:'Amigo', seatWait:'esperando…', seatOk:'conectado',
    coopNoSrv:'Servidor online aún no conectado: los amigos que falten juegan como bots.', coopNeed:'Faltan amigos: invítalos y espera a que se unan.', ryoMax:'MÁX. {n} Ryō', friendTag:'Amigo', coopShort:'Coop',
  },
  en: { tag:'SHINOBI CARD WARFARE', play:'PLAY', options:'OPTIONS', back:'BACK', language:'Language', music:'Music', sfx:'Effects',
    credits:'Credits', createdBy:'Created by', you:'You', rival:'Rival', rivalName:'Dark Shinobi', ready:'READY', round:'Round', death:'Sudden Death',
    choose:'CHOOSE', swap:'SWAP', bonus:'BONUS x2', nin:'Ninjutsu', cha:'Chakra', tai:'Taijutsu', gen:'Genjutsu',
    hint:'Tap a card to inspect it', waiting:'Waiting for the rival…',
    wonRound:'You won the round!', lostRound:'You lost the round', drawRound:'Round tied', youDouble:'Your x2 stat gave you the edge!',
    rivalDouble:'Rival won the x2 stat', points:'pts', roundPt:'+1 ROUND POINT', noRoundPt:'No round point awarded', wins:'won',
    none:'none', deathMsg:'Tie: one blind card decides', victory:'Victory!', defeat:'Defeat',
    again:'PLAY AGAIN', menu:'MENU',
    lobby:'LOBBY', played:'Played', wins:'Wins', losses:'Losses', friendly:'FRIENDLY MATCH',
    online:'ONLINE MATCH', createRoom:'CREATE ROOM', joinRoom:'JOIN', invite:'INVITE',
    roomWait:'Room {c} ready · waiting for your friend…', roomNoSrv:'Online server not connected yet (preview)', netConn:'Connecting…', netErr:'Could not connect. Check your internet and try again.', netNone:'Room {c} does not exist. Check the code.', netFull:'Room {c} is already taken.', netVer:'You have different versions of the game. Install the same APK on both phones.', netTeam:'Classic mode: both players need a full team in My Team (5 cards).', netLost:'Lost connection with your friend.', netLeft:'Your friend left the match.', roomJoin:'Joining {c}…', roomBad:'Enter a 5-letter code',
    shareTxt:'Join my SHINOBI WAR room! Code: {c}', copied:'Code copied', r0:'Genin', r1:'Chūnin', r2:'Jōnin', r3:'Kage',
    sudden:'SUDDEN DEATH', suddenSub:'Pick 1 of 2 cards · no swaps', pickOne:'Pick 1 of your 2 cards', suddenTeam:'Your reserve card steps in',
    ryo:'Ryō', streak:'Streak', best:'Best', subTeam:'CLASSIC MODE', subRand:'CHAOS MODE',
    duo:'CO-OP', ally:'Ally', ourTeam:'Your team', rivalTeam:'Rival Team', waitingAll:'Waiting for the others…',
    teamEd:'MY TEAM', shop:'SHOP', starter:'Starter', reserve:'Reserve', save:'SAVE', clear:'CLEAR', auto:'AUTO', saved:'Team saved ✓',
    teamCount:'{n}/5 cards · 4 starters + 1 reserve', teamBad:'Incomplete team ({n}/5). Build 4 starters + 1 reserve in My Team.',
    sId:'No.', sTot:'Total', ownedTag:'OWNED', buy:'REDEEM', noRyo:'you need {n} more ryō', locked:'locked · redeem them in the Shop',
    synNone:'No active synergies', clutch:'Safeguard', allStats:'all stats', history:'History', histNone:'No matches yet', hW:'W', hL:'L',
    mTeam:'Classic', mRand:'Chaos', sdShort:'Sudden D.', sd:'Sudden Death', streakNow:'Streak', bestStreak:'Best streak',
    roundsBonus:'Rounds', winBonus:'Victory', lossBonus:'Participation', sdBonus:'Sudden D.', streakBonus:'Streak', sweepBonus:'Flawless victory',
    gfx:'Graphics', gfxHigh:'High', gfxMed:'Medium', gfxLow:'Low',
    gfxNoteHigh:'All effects: glows, particles and animations.', gfxNoteMed:'Balanced: fewer particles and effects. Recommended.', gfxNoteLow:'Maximum performance: no glows or particles.',
    sceneTitle:'CHOOSE THE STAGE', pickScene:'CHOOSE', sceneRandom:'Random', j1:'P1', j2:'P2', picked:'chose ✓', picking:'choosing…',
    sceneSame:'Same stage!', sceneCoin:'50 / 50 draw', sceneWinner:"{p}'s stage",
    coop_solo:'Solo', coop_soloD:'You + bot ally vs 2 bots', coop_friend:'With a friend', coop_friendD:'You + your friend vs 2 bots',
    coop_duel:'Each with a bot', coop_duelD:'You + bot vs your friend + bot', coop_full:'2 vs 2 with friends', coop_fullD:'You + your friend vs 2 friends',
    seatYou:'You', seatAlly:'Ally', seatR1:'Rival 1', seatR2:'Rival 2', seatBot:'Bot', seatFriend:'Friend', seatWait:'waiting…', seatOk:'connected',
    coopNoSrv:'Online server not connected yet: missing friends play as bots.', coopNeed:'Friends missing: invite them and wait for them to join.', ryoMax:'MAX {n} Ryō', friendTag:'Friend', coopShort:'Coop',
  }
};
const S = { lang: 'es', music: .5, sfx: .8, gfx: 'medium' };           // gfx: high | medium | low (OPCIONES → Gráficos)                       // ajustes guardados
try { Object.assign(S, JSON.parse(localStorage.shinobiWar || '{}')); } catch (e) {}
const save = () => { try { localStorage.shinobiWar = JSON.stringify(S); } catch (e) {} };
const t = k => TXT[S.lang][k] || k;
const i18n = () => { document.documentElement.lang = S.lang; document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t)); };

/* ---------- 3. AUDIO (flauta sintetizada + efectos; sin archivos) ---------- */
const Audio_ = (() => {
  let ctx, mus, fx, rev, ext, started = false;
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  const SCALE = [62, 64, 65, 69, 70, 74, 76, 77];                    // escala hirajoshi en Re (sonido japonés)
  const init = () => {
    if (ctx) { ctx.resume(); return; }
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    mus = ctx.createGain(); fx = ctx.createGain(); mus.connect(ctx.destination); fx.connect(ctx.destination);
    const n = ctx.sampleRate * 1.4 | 0, b = ctx.createBuffer(2, n, ctx.sampleRate);   // reverb generada
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
    rev = ctx.createConvolver(); rev.buffer = b; const rg = ctx.createGain(); rg.gain.value = .55; rev.connect(rg); rg.connect(mus);
    vol(); music();
  };
  const vol = () => { if (!ctx) return; mus.gain.value = S.music * .6; fx.gain.value = S.sfx; if (ext) ext.volume = S.music; };
  const flute = (f, dur, v = .16) => {
    const T = ctx.currentTime, o = ctx.createOscillator(), o2 = ctx.createOscillator(), l = ctx.createOscillator(),
      lg = ctx.createGain(), g = ctx.createGain(), g2 = ctx.createGain();
    o.frequency.value = f; o2.type = 'triangle'; o2.frequency.value = f * 2; g2.gain.value = .15;
    l.frequency.value = 5; lg.gain.value = f * .007; l.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);   // vibrato
    o.connect(g); o2.connect(g2); g2.connect(g);
    g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + .25); g.gain.setValueAtTime(v, T + dur * .6); g.gain.linearRampToValueAtTime(0, T + dur);
    g.connect(mus); if (S.gfx !== 'low') g.connect(rev);
    [o, o2, l].forEach(x => { x.start(T); x.stop(T + dur + .1); });
  };
  const music = () => {
    if (started) return; started = true;
    if (CFG.musicFile) { ext = new Audio(CFG.musicFile); ext.loop = true; ext.volume = S.music; ext.play().catch(() => {}); return; }
    let i = 2;
    const next = () => {
      if (S.music > 0) {
        i = Math.max(0, Math.min(SCALE.length - 1, i + [-2, -1, -1, 0, 1, 1, 2][Math.random() * 7 | 0]));
        flute(hz(SCALE[i]), 1.6 + Math.random() * 2.2);
        if (Math.random() < .2) flute(hz(38), 5, .1);                // nota grave tipo bordón
      }
      setTimeout(next, 1400 + Math.random() * 2400);
    };
    next();
  };
  const tone = (f, d, type = 'sine', v = .3, to) => {
    const T = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, T); if (to) o.frequency.exponentialRampToValueAtTime(to, T + d);
    g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(.001, T + d); o.connect(g); g.connect(fx); o.start(T); o.stop(T + d);
  };
  const noise = (d, v = .2, f = 2000) => {
    const n = ctx.sampleRate * d, b = ctx.createBuffer(1, n, ctx.sampleRate), x = b.getChannelData(0);
    for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b; bp.type = 'bandpass'; bp.frequency.value = f; g.gain.value = v; s.connect(bp); bp.connect(g); g.connect(fx); s.start();
  };
  const FX = {                                                        // efectos de sonido
    tap: () => tone(660, .08, 'triangle', .2), tick: () => tone(900, .06, 'square', .08),
    deal: () => noise(.12, .3, 3000), flip: () => noise(.25, .35, 1500),
    hit: () => { tone(130, .3, 'sine', .6, 40); noise(.15, .3, 800); },
    ok: () => [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, .4, 'triangle', .25), i * 110)),
    bad: () => tone(300, .7, 'sawtooth', .12, 110)
  };
  const play = n => { if (ctx && S.sfx > 0 && FX[n]) FX[n](); };
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
  return { init, vol, play };
})();

/* ---------- 4. RIVAL (IA) ----------
   Cualquier rival debe ofrecer estos dos métodos (pueden ser async).
   Para el modo ONLINE: crea un objeto igual que envíe/reciba estas
   decisiones por WebSocket y asígnalo a `Rival`. */
const total = c => c.nin + c.cha + c.tai + c.gen;

/* ---------- 4b. SINERGIAS (datos y reglas en js/cards.js → SYNERGIES) ----------
   activeSynergies(cartas) → sinergias cumplidas (personaje Y versión exactos).
   applySyn(jugador, cartas) → guarda en el jugador: syn[], boost{idCarta:{stat:+v}}, clutch (salvaguarda) y cambios extra.
   eff(jugador, carta, stat) → estadística efectiva en combate (base + bonus). Para sumar un efecto nuevo, edítalo aquí. */
const matchM = (c, m) => c.char === m.k && c.ver === m.ver;
function activeSynergies(cards) { return SYNERGIES.filter(s => s.members.every(m => cards.some(c => matchM(c, m)))); }
function applySyn(p, cards) {
  p.syn = activeSynergies(cards); p.boost = {}; p.clutch = null; p.clutchUsed = false;
  p.syn.forEach(s => {
    const st = s.boost ? (s.boost.stats === 'all' ? STATS : s.boost.stats) : [];
    s.members.forEach(m => { const c = cards.find(x => matchM(x, m)); st.forEach(k => { const b = p.boost[c.id] || (p.boost[c.id] = {}); b[k] = Math.max(b[k] || 0, s.boost.v); }); });
    if (s.clutch) p.clutch = s;
    if (s.swaps && G.sub === 'random') p.swaps += s.swaps;          // cambios extra solo en Mazo Aleatorio
  });
}
const bst = (p, c, s) => (p.boost && p.boost[c.id] && p.boost[c.id][s]) || 0;
const eff = (p, c, s) => c[s] + bst(p, c, s);
const synName = s => S.lang === 'en' ? s.nameEn || s.name : s.name;
function synText(s) {
  const o = []; if (s.boost) o.push('+' + s.boost.v + ' ' + (s.boost.stats === 'all' ? t('allStats') : s.boost.stats.map(k => t(k)).join('/')));
  if (s.swaps && G.sub === 'random') o.push('+' + s.swaps + ' ' + t('swap').toLowerCase()); if (s.clutch) o.push(t('clutch')); return o.join(' · ');
}
const AI = {
  // list = [{c: carta, i: posición}]; devuelve la posición a cambiar o -1 para pasar
  swap(list, swapsLeft) {
    if (!swapsLeft) return -1;
    const w = list.slice().sort((a, b) => total(a.c) - total(b.c))[0];
    return total(w.c) < 650 && Math.random() < .6 ? w.i : -1;
  },
  // devuelve la posición de la carta con la que atacar
  attack(list, bonus) {
    const s = list.slice().sort((a, b) => b.c[bonus] - a.c[bonus]);
    return (Math.random() < .7 ? s[0] : s[Math.random() * s.length | 0]).i;
  }
};
let Rival = AI;

/* ---------- 5. ESCENARIOS DE BATALLA ----------
   Los escenarios viven en js/scenes.js (imágenes ligeras en assets/escenarios/). Antes de cada partida se abre el
   selector: eliges uno (o "Al azar"), el rival también elige, y si son distintos se sortea 50 / 50. */
function embers(el, n, color) {                                       // partículas de brasas (CSS)
  el.innerHTML = '';
  for (let i = 0; i < n; i++) {
    const e = document.createElement('i'); e.className = 'ember';
    e.style.cssText = `--x:${rnd(0, 100)}%;--s:${rnd(2, 5)}px;--d:${rnd(7, 14)}s;--t:-${rnd(0, 12)}s;--dx:${rnd(-60, 60)}px;--c:${color}`; el.appendChild(e);
  }
}
/* Micropartículas sutiles de la portada. Colores en MOTE_COLORS (azul, morado, amarillo, rojo). */
const MOTE_COLORS = ['#6fb4ff', '#a56bff', '#ffd45a', '#ff4d5e'];
function motes(el, n) {
  el.innerHTML = '';
  for (let i = 0; i < n; i++) {
    const e = document.createElement('i'); e.className = 'mote';
    e.style.cssText = `--x:${rnd(2, 98)}%;--y:${rnd(8, 96)}%;--s:${rnd(1, 2.4).toFixed(1)}px;--d:${rnd(7, 13).toFixed(1)}s;--t:-${rnd(0, 13).toFixed(1)}s;--dx:${rnd(-24, 24).toFixed(0)}px;--o:${rnd(.35, .8).toFixed(2)};--c:${MOTE_COLORS[i % 4]}`;
    el.appendChild(e);
  }
}
const SC_ALL = NinjaScenes.SCENES;
const scName = sc => S.lang === 'en' ? sc.nameEn || sc.name : sc.name;
const scById = id => SC_ALL.find(x => x.id === id);
const scResolve = id => id === 'rand' ? SC_ALL[Math.random() * SC_ALL.length | 0] : scById(id);
const GF = () => ({ high: 1, medium: .4, low: 0 })[S.gfx] ?? .4;           // factor de partículas según los gráficos
function applyScene(sc) {                                                   // fondo de la batalla = imagen del escenario elegido
  const el = $('#scene'); el.className = 'scene'; el.style.background = '#050608';
  el.innerHTML = `<img class="bg" src="${sc.img}" alt="" draggable="false" decoding="async">`;
  if (sc.fx && S.gfx === 'high') {                                          // efectos animados solo con gráficos ALTOS
    const d = document.createElement('div'); d.className = 'fx ' + sc.fx; el.appendChild(d);
    if (sc.fx === 'embers') embers(d, 34, '#ff6a2a');
  }
}
const DICE = '<svg viewBox="0 0 48 48"><rect x="8" y="8" width="32" height="32" rx="7"/><g fill="#d4af37" stroke="none"><circle cx="17" cy="17" r="2.6"/><circle cx="31" cy="17" r="2.6"/><circle cx="24" cy="24" r="2.6"/><circle cx="17" cy="31" r="2.6"/><circle cx="31" cy="31" r="2.6"/></g></svg>';
function chooseScene() {                                                    // devuelve el escenario final (o null si el jugador vuelve atrás)
  return new Promise(resolve => {
    const el = $('#ssel'), grid = $('#ssGrid'), prev = $('#ssPrev'), imgs = prev.querySelectorAll('img'), J1 = $('#ssJ1'), J2 = $('#ssJ2');
    let sel = 'rand', mine = null, bot = null, over = false, shown = 0;
    const setJ = (j, ok) => { j.classList.toggle('ok', ok); j.querySelector('em').textContent = t(ok ? 'picked' : 'picking'); };
    const showPrev = id => {                                                // vista previa con fundido suave
      sel = id; grid.querySelectorAll('.ss-t').forEach(b => b.classList.toggle('on', b.dataset.id === id));
      prev.classList.toggle('rand', id === 'rand');
      const sc = scById(id); $('#ssName').textContent = sc ? scName(sc) : t('sceneRandom');
      if (sc) { shown ^= 1; imgs[shown].src = sc.img; imgs.forEach((x, i) => x.classList.toggle('on', i === shown)); }
      else imgs.forEach(x => x.classList.remove('on'));
    };
    const close = () => { el.classList.remove('on'); setTimeout(() => { el.hidden = true; el.className = 'ssel'; }, 520); };
    grid.innerHTML = SC_ALL.map(sc => `<button class="ss-t" data-id="${sc.id}"><img src="${sc.thumb}" data-fb="${sc.img}" alt="" draggable="false" decoding="async"><span>${scName(sc)}</span></button>`).join('')
      + `<button class="ss-t rnd" data-id="rand">${DICE}<span>${t('sceneRandom')}</span></button>`;
    grid.onclick = e => { const b = e.target.closest('.ss-t'); if (!b || mine) return; Audio_.play('tap'); showPrev(b.dataset.id); };
    SC_ALL.forEach(sc => { new Image().src = sc.img; });
    setJ(J1, false); setJ(J2, false); showPrev('rand'); $('#ssOk').disabled = false;
    el.className = 'ssel'; el.hidden = false; void el.offsetWidth; el.classList.add('on');
    const tm = setTimeout(() => { bot = Math.random() < .18 ? 'rand' : SC_ALL[Math.random() * SC_ALL.length | 0].id; setJ(J2, true); Audio_.play('tap'); go(); }, rnd(1500, 3600));
    $('#ssBack').onclick = () => { if (mine) return; over = true; clearTimeout(tm); close(); resolve(null); };
    $('#ssOk').onclick = () => { if (mine) return; mine = sel; $('#ssOk').disabled = true; setJ(J1, true); Audio_.play('ok'); go(); };
    function go() { if (!mine || !bot || over) return; over = true; reveal(); }
    async function reveal() {                                               // J1 y J2 ya eligieron: se revelan, y si difieren, 50 % para cada uno
      await sleep(700);
      const a = scResolve(mine), b = scResolve(bot), same = a.id === b.id;
      const card = (n, sc, rand) => `<div class="dcard" id="dc${n}"><img src="${sc.img}" alt="" draggable="false"><b>${t('j' + n)}</b>${rand ? DICE.replace('<svg', '<svg class="dd"') : ''}<small>${scName(sc)}</small></div>`;
      $('#ssDuel').innerHTML = `<div class="dv">${card(1, a, mine === 'rand')}${card(2, b, bot === 'rand')}</div><p class="ss-msg" id="ssMsg"></p>`;
      el.classList.add('reveal');
      const d1 = $('#dc1'), d2 = $('#dc2'), msg = $('#ssMsg'); let win;
      await sleep(900);
      if (same) { d1.classList.add('win'); d2.classList.add('win'); msg.innerHTML = `${t('sceneSame')}<small>${scName(a)}</small>`; Audio_.play('ok'); await sleep(2000); win = a; }
      else {
        msg.textContent = t('sceneCoin');
        const w = Math.random() < .5 ? 0 : 1, ds = [260, 260, 280, 310, 350, 400, 470, 560, 680, 820], n = ds.length, start = (((w - (n - 1)) % 2) + 2) % 2;
        for (let i = 0; i < n; i++) { const side = (start + i) % 2; d1.classList.toggle('hot', side === 0); d2.classList.toggle('hot', side === 1); Audio_.play('tick'); await sleep(ds[i]); }
        const W = w ? d2 : d1, L = w ? d1 : d2; W.classList.remove('hot'); L.classList.remove('hot'); W.classList.add('win'); L.classList.add('lose');
        win = w ? b : a; msg.innerHTML = `${t('sceneWinner').replace('{p}', t(w ? 'j2' : 'j1'))}<small>${scName(win)}</small>`; Audio_.play('hit'); await sleep(2200);
      }
      close(); resolve(win);
    }
  });
}

/* ---------- 6. UTILIDADES DE UI ---------- */
const CANCEL = { cancelled: true };
const G = { id: 0, rid: 0, lastScene: -1, pick: {} };                // estado de la partida actual
const wait = async ms => { const id = G.id; await sleep(ms); if (id !== G.id) throw CANCEL; };
const show = id => { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); document.getElementById('app').dataset.scr = id; };
const live = p => p.hand.flatMap((c, i) => c ? [{ c, i }] : []);
const ICON = {
  nin: '<svg viewBox="0 0 24 24"><path d="M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/></svg>',
  cha: '<svg viewBox="0 0 24 24"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 3-7 1 1 1 2 2 3 1-2 1-5 1-8z"/></svg>',
  tai: '<svg viewBox="0 0 24 24"><path d="M5 11h14v5a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5zM6 11V7h3v4m1-5h3v5m1-4h3v4"/></svg>',
  gen: '<svg viewBox="0 0 24 24"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3.6" fill="#120608"/></svg>'
};
const imgTag = c => `<img src="${c.img}" alt="${c.name}" draggable="false" decoding="async">`;
function setImg(im, c) { im.src = c.img; }
document.addEventListener('error', e => { const im = e.target; if (im && im.tagName === 'IMG' && im.dataset.fb) { const f = im.dataset.fb; delete im.dataset.fb; im.src = f; } }, true);
function mkCard(c, down) {                                         // carta con cara (img + casillas) y dorso
  const e = document.createElement('div'); e.className = 'card' + (down ? ' down' : '');
  if (c && c.aura) e.style.setProperty('--aura', c.aura);   // aura según personaje/versión (js/cards.js)
  e.innerHTML = `<div class="f">${c ? imgTag(c) + STATS.map(s => `<i class="hl ${s}"></i>`).join('') : ''}</div><div class="b"></div>`;
  return e;
}
const setMsg = m => $('#msg').textContent = m;
const hud = () => { $('#sMe').textContent = G.me.pts; $('#sAi').textContent = G.ai.pts; };
const bump = el => { el.classList.add('pop'); setTimeout(() => el.classList.remove('pop'), 300); };
function setBonus(b) {                                               // píldora x2 compacta: junto al tiempo y también dentro del inspector
  const html = `<span class="bi">${ICON[b]}</span><span class="bt"><small>${t('bonus')}</small><b>${t(b)}</b></span>`;
  ['#bonus', '#ibonus'].forEach(q => { const el = $(q); el.className = 'bonus' + (q === '#ibonus' ? ' ibonus' : ''); void el.offsetWidth; el.innerHTML = html; el.classList.add('on'); });
}
function countdown(sec) {                                            // termina al agotarse o al llamar G.end()
  return new Promise(res => {
    const id = G.id; let left = sec; const bar = $('#bar'), tm = $('#time');
    tm.textContent = left; bar.style.transition = 'none'; bar.style.width = '100%'; void bar.offsetWidth;
    bar.style.transition = `width ${sec}s linear`; bar.style.width = '0';
    const iv = setInterval(() => {
      if (id !== G.id) return clearInterval(iv);
      tm.textContent = --left; if (left <= 5 && left > 0) Audio_.play('tick'); if (left <= 0) G.end && G.end();
    }, 1000);
    G.end = () => { clearInterval(iv); G.end = null; bar.style.transition = 'none'; res(); };
  });
}

/* ---------- 7. MOTOR DE PARTIDA ----------
   1 vs 1 (G.v2 = false): G.me contra G.ai.
   2 vs 2 (G.v2 = true):  tu equipo = G.me (tú) + G.ally (aliado IA) · equipo rival = G.ai + G.ai2 (IA).
   Los puntos de ronda de cada EQUIPO viven en G.me.pts y G.ai.pts; en cada estadística se comparan las SUMAS de las
   cartas que juega cada equipo.  G.pick[k] = carta elegida · G.el[k] = su elemento en la arena  (k: me | ally | ai | ai2). */
const everyone = () => [G.me, G.ai, G.ally, G.ai2].filter(Boolean);
/* Quién decide por cada asiento (ally | ai | ai2): un amigo REMOTO (Online.remote[asiento]) o la IA. Un controlador debe ofrecer
   swap(list, swapsLeft) y attack(list, bonus) (pueden ser async) y, si es una persona, human:true (así no se le añaden esperas artificiales). */
const ctrlOf = k => (Online.remote && Online.remote[k]) || (k === 'ai' ? Rival : AI);
const botKeys = () => G.v2 ? ['ally', 'ai', 'ai2'] : ['ai'];                 // jugadores controlados por la IA
const myKeys = () => G.v2 ? ['me', 'ally'] : ['me'];
const hisKeys = () => G.v2 ? ['ai', 'ai2'] : ['ai'];
const backIdx = (key, i) => key === 'ai2' ? G.ai.hand.length + i : i;       // posición del dorso en la fila del rival

// --- Mano en abanico ---
function layoutFan() {
  const f = $('#fan'), cs = [...f.children], k = cs.length, W = f.clientWidth, H = f.clientHeight;
  if (H < 20) return;                                                        // abanico replegado durante el choque
  const cw = Math.min(W * .28, H * .62), step = k > 3 ? 9 : k === 3 ? 10 : 12;
  cs.forEach((e, j) => { e.style.width = cw + 'px'; e.style.marginLeft = -cw / 2 + 'px'; e.style.zIndex = j; e.style.setProperty('--a', (j - (k - 1) / 2) * step + 'deg'); });
}
/* AYUDA VISUAL DEL x2
   · markRec: un punto rojo marca, en cada mano visible, la carta con MÁS puntos en esa estadística (incluye bonus de
              sinergia; desempata por total). Solo se muestra si hay 2 o más cartas para elegir. */
function markRec() {
  document.querySelectorAll('.rec-dot').forEach(d => d.remove());
  if (G.mode !== 'play' || !G.bonus || !G.me) return;
  const put = (sel, p) => {
    if (!p || p.ready) return; const l = live(p); if (l.length < 2) return;
    const best = l.slice().sort((a, b) => eff(p, b.c, G.bonus) - eff(p, a.c, G.bonus) || total(b.c) - total(a.c))[0].i;
    document.querySelectorAll(sel).forEach(e => { if (+e.dataset.i === best) e.querySelector('.f').insertAdjacentHTML('beforeend', '<i class="rec-dot"></i>'); });
  };
  put('#fan .card', G.me); if (G.v2) put('#allyHand .card', G.ally);
  if ($('#insp').classList.contains('on') && (I.p === G.me || I.p === G.ally)) put('#track .card', I.p);
}
function renderFan(deal) {
  const f = $('#fan'); f.innerHTML = ''; f.classList.remove('hide');
  live(G.me).forEach((o, j) => {
    const e = mkCard(o.c, false); e.dataset.i = o.i; e.onclick = () => openInsp(o.i);
    if (deal) { e.classList.add('deal'); e.style.setProperty('--d', j * 2); }
    f.appendChild(e);
  });
  layoutFan(); markRec();
  if (deal) for (let i = 0; i < CFG.hand * 2; i++) setTimeout(() => Audio_.play('deal'), i * 110);
}
function renderRival(deal) {                                                 // solo dorsos negros (en 2 vs 2: los de ambos rivales)
  const r = $('#rivalHand'); r.innerHTML = '';
  [...G.ai.hand, ...(G.v2 ? G.ai2.hand : [])].forEach((c, i) => {
    const b = document.createElement('div'); b.className = 'card back'; if (!c) b.classList.add('gone');
    if (deal) { b.classList.add('deal'); b.style.setProperty('--d', i * 2 + 1); } r.appendChild(b);
  });
}
function renderAlly(deal) {                                                  // 2 vs 2: la mano de tu aliado, BOCA ARRIBA (toca para verla grande)
  const r = $('#allyHand'); r.innerHTML = ''; if (!G.v2) return;
  r.innerHTML = `<span class="alabel">${t('ally')}</span>`;
  G.ally.hand.forEach((c, i) => {
    if (!c) return;
    const e = mkCard(c, false); e.dataset.i = i; e.onclick = () => openInsp(i, G.ally);
    if (deal) { e.classList.add('deal'); e.style.setProperty('--d', i * 2 + 2); } r.appendChild(e);
  });
  markRec();
}
// --- Inspector grande (swipe / flechas / teclado). Con p = G.ally es solo lectura ---
const I = { pos: 0, list: [], drag: 0, busy: false, moved: false, p: null };
function openInsp(i, p = G.me) {
  if (G.mode !== 'play' || (p === G.me && G.me.ready)) return;
  I.p = p; I.list = live(p).map(o => o.i); if (!I.list.length) return; I.pos = Math.max(0, I.list.indexOf(i)); I.drag = 0;
  const tr = $('#track'); tr.innerHTML = '';
  I.list.forEach(k => { const e = mkCard(p.hand[k], false); e.dataset.i = k; tr.appendChild(e); });
  $('#insp').classList.toggle('ro', p !== G.me); $('#insp').classList.add('on'); Audio_.play('flip'); place(); markRec();
}
const closeInsp = () => $('#insp').classList.remove('on');
function place() {                                                           // posiciona carta actual y vecinas
  [...$('#track').children].forEach((e, k) => {
    const o = k - I.pos;
    e.style.translate = `calc(${o} * (var(--cw) + 18px) + ${I.drag}px) 0`;
    e.style.scale = o ? .78 : 1; e.style.opacity = Math.abs(o) > 1 ? 0 : o ? .45 : 1; e.style.zIndex = o ? 1 : 2;
    e.style.pointerEvents = Math.abs(o) > 1 ? 'none' : 'auto';
  });
  const mine = I.p === G.me;
  $('#aL').disabled = I.pos <= 0; $('#aR').disabled = I.pos >= I.list.length - 1;
  $('#iPick').textContent = t(mine ? 'choose' : 'back');
  $('#iSwap').textContent = `${t('swap')} · ${G.me.swaps}`; $('#iSwap').disabled = !G.me.swaps; $('#iSwap').style.display = G.sub === 'team' || !mine ? 'none' : '';   // Clásico: sin cambios
}
const go = d => { const n = Math.max(0, Math.min(I.list.length - 1, I.pos + d)); if (n !== I.pos) { I.pos = n; Audio_.play('tap'); } place(); };
function pickMine(i) {                                                       // jugador elige carta (boca abajo a la arena)
  const c = G.me.hand[i]; G.me.hand[i] = null; G.pick.me = c; G.me.ready = true; Audio_.play('hit');
  const e = mkCard(c, true); e.classList.add('land'); e.style.order = 0; G.el.me = e; $('#slotMe').append(e); $('#rdyMe').classList.add('on');
  const fc = $('#fan').querySelector(`[data-i="${i}"]`); if (fc) fc.remove(); layoutFan(); markRec();
  if (G.net) G.net.send('p' + G.net.round, c.id);
  setMsg(t(G.v2 ? 'waitingAll' : 'waiting')); checkBoth();
}
function pickBot(key, i) {                                                   // key: ai | ai2 | ally
  const p = G[key], c = p.hand[i], ally = key === 'ally'; p.hand[i] = null; G.pick[key] = c; p.ready = true; Audio_.play('flip');
  if (ally) { const b = $('#allyHand').querySelector(`[data-i="${i}"]`); if (b) b.remove(); markRec(); }
  else { const b = $('#rivalHand').children[backIdx(key, i)]; if (b) b.classList.add('gone'); }
  const e = mkCard(c, !ally);                                                // la carta de tu aliado se ve boca arriba para ti
  e.classList.add(ally ? 'land' : 'deal'); e.style.order = key === 'ai2' ? 1 : ally ? 1 : 0; G.el[key] = e; $(ally ? '#slotMe' : '#slotAi').append(e);
  if (!ally && hisKeys().every(k => G[k].ready)) $('#rdyAi').classList.add('on');
  checkBoth();
}
const allReady = () => everyone().every(p => p.ready);
const checkBoth = () => { if (allReady() && G.end) setTimeout(() => G.end && G.end(), 900); };
function swapCard(p, i) {                                                    // cambia carta i por una aleatoria del mazo
  const old = p.hand[i]; p.hand[i] = G.deck.pop(); G.deck.push(old); shuffle(G.deck); p.swaps--;
}
async function botRound(key, bonus) {                                        // la IA "piensa" con tiempos humanos (el aliado decide antes)
  const id = G.id, rid = G.rid, p = G[key], R = ctrlOf(key), human = !!R.human, fast = key === 'ally', stale = () => id !== G.id || rid !== G.rid || p.ready;
  if (!human) await sleep(fast ? rnd(1800, 5000) : rnd(3000, 9000)); if (stale()) return;
  const si = await Promise.resolve(R.swap(live(p), p.swaps));
  if (si >= 0) {
    swapCard(p, si);
    if (fast) renderAlly(false); else { const b = $('#rivalHand').children[backIdx(key, si)]; if (b) { b.classList.add('shake'); Audio_.play('flip'); } }
  }
  if (!human) await sleep(fast ? rnd(1000, 3500) : rnd(2000, 9000)); if (stale()) return;
  pickBot(key, await Promise.resolve(R.attack(live(p), bonus)));
}
function pickRemote(id) {                                                    // ONLINE: llega la carta que eligió tu amigo
  const c = cardById(id), h = G.ai.hand; if (!c || G.ai.ready) return;
  let i = h.findIndex(x => x && x.id === id);
  if (i < 0) { i = h.findIndex(Boolean); h[i] = c; }                         // la había cambiado por otra
  pickBot('ai', i);
}
async function playRound(n, bonus, label, secs = CFG.roundSecs) {           // label/secs: se usan en Muerte Súbita
  const net = G.net, k = label ? CFG.rounds : n;
  if (net) {                                                                 // ONLINE: los dos empiezan la ronda al mismo tiempo
    net.round = k; G.mode = ''; setMsg(t('waiting')); net.send('r' + k, 1); await net.get('r' + k);
  }
  G.rid++; everyone().forEach(p => p.ready = false); G.pick = {}; G.el = {}; G.mode = 'play'; G.bonus = bonus;
  $('#game').classList.remove('clash'); $('#rdyMe').classList.remove('on'); $('#rdyAi').classList.remove('on');
  const rl = label || `${t('round')} ${n + 1}/${CFG.rounds}`;
  $('#rnd').textContent = rl; setBonus(bonus); setMsg(label ? t(G.sub === 'team' ? 'suddenTeam' : 'pickOne') : t('hint'));
  flashRound(rl, bonus);
  $('#fan').classList.remove('hide'); markRec(); if (net) net.get('p' + k).then(id => { if (G.net === net && net.round === k) pickRemote(id); }, () => {});
  else botKeys().forEach(k => botRound(k, bonus).catch(() => {}));
  if (label && live(G.me).length === 1) { const r0 = G.rid; setTimeout(() => { if (G.rid === r0 && G.mode === 'play' && !G.me.ready && live(G.me).length === 1) pickMine(live(G.me)[0].i); }, 1500); }   // reserva única: entra sola
  await countdown(secs);
  G.mode = 'lock'; closeInsp();
  if (!G.me.ready) { const l = live(G.me); pickMine(l[Math.random() * l.length | 0].i); }   // tiempo agotado: al azar
  if (net) { if (!G.ai.ready) { setMsg(t('waiting')); const id = await net.get('p' + k); pickRemote(id); } }
  else for (const k of botKeys()) if (!G[k].ready) pickBot(k, await Promise.resolve((ctrlOf(k).human ? AI : ctrlOf(k)).attack(live(G[k]), bonus)));   // tiempo agotado: un amigo remoto que no eligió lo hace la IA
  markRec(); $('#fan').classList.add('hide'); setMsg(''); await wait(450);
  $('#game').classList.add('clash'); await wait(750);                        // la mano se repliega y las cartas ganan todo el espacio
  await clash(bonus, !label && n === CFG.rounds - 1);
}
const STAT_LBL = { nin: 'NIN', cha: 'CHA', tai: 'TAI', gen: 'GEN' };
async function clash(bonus, lastRound) {                                     // choque paso a paso: Nin → Cha → Tai → Gen
  const sm = $('#slotMe'), sa = $('#slotAi'), cmp = $('#cmp'), mk = myKeys(), hk = hisKeys(), arena = document.querySelector('.arena'), bn0 = $('#bonus');
  const mEls = mk.map(k => G.el[k]), hEls = hk.map(k => G.el[k]);
  const val = (keys, s) => keys.reduce((a, k) => a + eff(G[k], G.pick[k], s), 0);   // 1 vs 1: la carta · Cooperativo: SUMA de las 2 cartas del equipo
  const syn = (keys, s) => keys.reduce((a, k) => a + bst(G[k], G.pick[k], s), 0);   // parte del valor que viene de sinergias
  const nm = G.v2 ? t('ourTeam') : t('you'), nr = G.v2 ? t('rivalTeam') : t('rival');
  await wait(500); [...mEls, ...hEls].forEach(e => e.classList.remove('down')); Audio_.play('flip');
  await wait(1300);
  // TABLA: una fila por estadística (símbolo + valor de cada lado). El valor MENOR se tacha con una línea roja; el mayor se resalta.
  cmp.className = 'cmp on';
  cmp.innerHTML = `<div class="ch"><span>${nm}</span><span></span><span>${nr}</span></div>`
    + STATS.map(s => `<div class="cr" data-s="${s}"><b class="v"></b><span class="k ${s}"><i>${ICON[s]}</i>${STAT_LBL[s]}${s === bonus ? '<em>x2</em>' : ''}</span><b class="v"></b></div>`).join('')
    + `<div class="ct"><b></b><span>${t('points').toUpperCase()}</span><b></b></div><div class="cres"></div>`;
  // r = puntos ESTADÍSTICOS de esta ronda (cada stat vale 1; la del bonus vale 2). NO se suman al marcador general:
  // solo sirven para decidir quién gana la ronda. El ganador de la ronda suma +1 al marcador (0 si hay empate).
  const r = [0, 0], dbl = [false, false];
  for (const s of STATS) {
    const row = cmp.querySelector(`.cr[data-s="${s}"]`), [vl, vr] = row.querySelectorAll('.v');
    const vm = val(mk, s), vh = val(hk, s), bm = syn(mk, s), bh = syn(hk, s);
    vl.innerHTML = vm + (bm ? `<sup>+${bm}</sup>` : ''); vr.innerHTML = vh + (bh ? `<sup>+${bh}</sup>` : '');
    row.classList.add('show', 'on'); if (s === bonus) bn0.classList.add('hot'); Audio_.play('tap');
    await wait(CFG.stepMs * .55);
    row.classList.remove('on'); bn0.classList.remove('hot');
    const d = vm - vh;
    if (d !== 0) {
      const w = d > 0 ? 0 : 1, pts = s === bonus ? 2 : 1;
      (w ? vr : vl).classList.add('w'); (w ? vl : vr).classList.add('l'); r[w] += pts; if (pts === 2) dbl[w] = true;
      if (pts === 2) { arena.classList.remove('quake'); void arena.offsetWidth; arena.classList.add('quake'); }
      Audio_.play(pts === 2 ? 'hit' : 'ok');
    }
    await wait(CFG.stepMs * .45);
  }
  const ct = cmp.querySelector('.ct'), [tl, tr] = ct.querySelectorAll('b'); tl.textContent = r[0]; tr.textContent = r[1];
  if (r[0] !== r[1]) { (r[0] > r[1] ? tl : tr).classList.add('w'); (r[0] > r[1] ? tr : tl).classList.add('l'); }
  ct.classList.add('show'); await wait(700);
  let cls = r[0] > r[1] ? 'win' : r[0] < r[1] ? 'lose' : 'draw', saved = null;
  // SALVAGUARDA (sinergia): una vez, en la última ronda normal, si vas perdiendo por ≤1 punto y pierdes la ronda → queda empate
  const canSave = (p, q) => lastRound && p.clutch && !p.clutchUsed && q.pts - p.pts <= 1;
  if (cls === 'lose' && canSave(G.me, G.ai)) { cls = 'draw'; G.me.clutchUsed = true; saved = [G.me.clutch, nm]; }
  else if (cls === 'win' && canSave(G.ai, G.me)) { cls = 'draw'; G.ai.clutchUsed = true; saved = [G.ai.clutch, nr]; }
  if (cls !== 'draw') { G[cls === 'win' ? 'me' : 'ai'].pts += 1; hud(); bump($(cls === 'win' ? '#sMe' : '#sAi')); }   // +1 punto de ronda
  const extra = [dbl[0] ? '⭐ ' + t('youDouble') : '', dbl[1] ? t('rivalDouble') : '', saved ? `🛡 ${t('clutch')} · ${synName(saved[0])} (${saved[1]})` : ''].filter(Boolean).join(' · ');
  const res = cmp.querySelector('.cres'); res.className = 'cres show ' + cls;
  res.innerHTML = `<h3>${t(cls === 'win' ? 'wonRound' : cls === 'lose' ? 'lostRound' : 'drawRound')}</h3>${extra ? `<p>${extra}</p>` : ''}<p class="pt">${cls === 'draw' ? t('noRoundPt') : (cls === 'win' ? nm : nr) + ' ' + t('roundPt')}</p>`;
  Audio_.play(cls === 'lose' ? 'bad' : 'ok'); await wait(3000);
  cmp.className = 'cmp out'; await wait(320);
  cmp.className = 'cmp'; cmp.innerHTML = ''; sm.innerHTML = sa.innerHTML = ''; $('#rdyMe').classList.remove('on'); $('#rdyAi').classList.remove('on'); return r;
}
/* MUERTE SÚBITA (desempate tras las 4 rondas): atmósfera roja sangre. Clásico: entra la carta de reserva de cada jugador.
   Caos: 2 cartas al azar por jugador y eliges 1 (sin cambios). El choque definitivo se resuelve con el motor normal. */
async function deathRound() {
  $('#game').classList.add('sd'); $('#game').classList.remove('clash'); $('#fan').classList.add('hide'); $('#rivalHand').innerHTML = ''; $('#allyHand').innerHTML = ''; setMsg('');
  G.sdPlayed = true; $('#sudden p').textContent = t(G.sub === 'team' ? 'suddenTeam' : 'suddenSub');
  const sd = $('#sudden'); sd.className = 'sudden on'; Audio_.play('bad'); await wait(500); Audio_.play('hit'); await wait(2300);
  sd.classList.add('out'); await wait(500); sd.className = 'sudden';
  const ps = everyone();
  if (G.sub === 'team') ps.forEach(p => p.hand = [p.reserve]);               // MODO CLÁSICO: entra la 5.ª carta (reserva) de cada jugador
  else if (G.net) {                                                          // ONLINE: mismo reparto en los dos celulares
    const d = shuffle([...CARDS], G.net.rng(2)), A = [d[0], d[1]], B = [d[2], d[3]];
    G.me.hand = G.net.host ? A : B; G.ai.hand = G.net.host ? B : A;
  } else {                                                                   // MODO CAOS: 2 cartas al azar, eliges 1
    if (G.deck.length < ps.length * 2) G.deck = shuffle([...CARDS]);         // por si el catálogo es pequeño
    ps.forEach(p => p.hand = [G.deck.pop(), G.deck.pop()]);
  }
  ps.forEach(p => p.swaps = 0);
  renderRival(true); renderFan(true); renderAlly(true); await wait(1300);
  await playRound(0, STATS[(G.net ? G.net.rng(3) : Math.random)() * 4 | 0], t('sudden'), CFG.suddenSecs);
  if (G.me.pts === G.ai.pts) { const tt = ks => ks.reduce((a, k) => a + total(G.pick[k]), 0); const a = tt(myKeys()), b = tt(hisKeys()); (a > b || (a === b && (!G.net || G.net.host)) ? G.me : G.ai).pts++; }   // último recurso si el choque empata
  hud();
}
async function intro() {                                                     // animación épica "VS"
  const el = $('#intro'); el.className = 'intro on'; Audio_.play('flip'); await wait(900); Audio_.play('hit');
  await wait(1900); el.classList.add('out'); await wait(500); el.className = 'intro';
}
function flashRound(label, bonus) {                                          // destello breve al empezar cada ronda
  const el = $('#rflash'); el.className = 'rflash'; void el.offsetWidth;
  el.innerHTML = `<b>${label}</b><small>${t('bonus')} · ${t(bonus)}</small>`; el.classList.add('on');
}
function paintSyn() {                                                        // indicador de sinergias activas (mías y del rival)
  const el = $('#synchip'), row = (p, cls, pre) => p.syn.map(s => `<span class="${cls}">✦ ${pre}${synName(s)} · ${synText(s)}</span>`).join('');
  el.innerHTML = row(G.me, '', '') + row(G.ai, 'rv', t('rival') + ': ');
  el.classList.remove('pulse'); void el.offsetWidth; if (G.me.syn.length || G.ai.syn.length) { el.classList.add('pulse'); Audio_.play('ok'); }
}
async function startGame(v2, seats, net = null) {                           // v2 = true → COOPERATIVO (2 vs 2) · seats = { ally, ai, ai2 }: 'bot' | 'friend' · net = partida online
  if (!net && P.sub === 'team' && !teamOk()) {                                       // VALIDACIÓN: Modo Clásico exige 5 cartas exactas
    openLobby(); $('#lobMsg').textContent = t('teamBad').replace('{n}', P.team.filter(Boolean).length); Audio_.play('bad'); return;
  }
  let scn;
  if (net) scn = SC_ALL[net.rng(0)() * SC_ALL.length | 0];                   // online: mismo escenario para los dos
  else {
    if (G.picking) return; G.picking = true;
    try { scn = await chooseScene(); } finally { G.picking = false; }        // antes de cada partida: elegir escenario
    if (!scn || G.net) return;
  }
  G.net = net;
  G.seats = seats || null; G.scene = scn;
  G.id++; G.mode = ''; G.end = null; G.rid = 0; G.sub = net ? net.sub : P.sub; G.sdPlayed = false; G.v2 = !!v2; G.el = {}; G.pick = {}; G.bonus = null;
  const mkP = () => ({ hand: [], swaps: CFG.maxSwaps, pts: 0, ready: false });
  G.me = mkP(); G.ai = mkP(); G.ally = G.v2 ? mkP() : null; G.ai2 = G.v2 ? mkP() : null;
  let mine, theirs;
  if (net && G.sub === 'team') {                                             // ONLINE CLÁSICO: tu equipo contra el equipo de tu amigo
    const T5 = teamCards(), A = net.other.team.map(cardById);
    everyone().forEach(p => p.swaps = 0);
    G.me.hand = T5.slice(0, 4); G.me.reserve = T5[4]; G.ai.hand = A.slice(0, 4); G.ai.reserve = A[4]; G.deck = [];
    mine = [...T5]; theirs = [...A];
  } else if (net) {                                                          // ONLINE CAOS: mismo reparto; cada uno tiene su propio montón de cambios
    const d = shuffle([...CARDS], net.rng(1)), A = d.slice(0, 4), B = d.slice(4, 8), rest = d.slice(8), half = rest.length >> 1;
    G.me.hand = [...(net.host ? A : B)]; G.ai.hand = [...(net.host ? B : A)];
    G.deck = net.host ? rest.slice(0, half) : rest.slice(half);
    mine = [...G.me.hand]; theirs = [...G.ai.hand];
  } else if (G.sub === 'team') {                                             // MODO CLÁSICO: 4 titulares + 1 reserva, sin cambios
    const T5 = teamCards(), pool = shuffle(CARDS.filter(c => !T5.includes(c))), take = () => pool.splice(0, 5);
    const A = take(), Al = G.v2 ? take() : [], A2 = G.v2 ? take() : [];
    everyone().forEach(p => p.swaps = 0);
    G.me.hand = T5.slice(0, 4); G.me.reserve = T5[4]; G.ai.hand = A.slice(0, 4); G.ai.reserve = A[4]; G.deck = [];
    if (G.v2) { G.ally.hand = Al.slice(0, 4); G.ally.reserve = Al[4]; G.ai2.hand = A2.slice(0, 4); G.ai2.reserve = A2[4]; }
    mine = [...T5, ...Al]; theirs = [...A, ...A2];                           // las sinergias se evalúan sobre las cartas de todo el equipo
  } else {                                                                   // MODO CAOS: 4 al azar, hasta 2 cambios cada uno
    G.deck = shuffle([...CARDS]);
    for (let i = 0; i < CFG.hand; i++) everyone().forEach(p => p.hand.push(G.deck.pop()));
    mine = [...G.me.hand, ...(G.v2 ? G.ally.hand : [])]; theirs = [...G.ai.hand, ...(G.v2 ? G.ai2.hand : [])];
  }
  applySyn(G.me, mine); applySyn(G.ai, theirs); $('#synchip').innerHTML = '';
  if (G.v2) {                                                                // el compañero comparte sinergias y bonus del equipo
    Object.assign(G.ally, { syn: G.me.syn, boost: G.me.boost, clutch: G.me.clutch }); Object.assign(G.ai2, { syn: G.ai.syn, boost: G.ai.boost, clutch: G.ai.clutch });
  }
  const gm = $('#game'); gm.classList.remove('sd', 'clash'); gm.classList.toggle('v2', G.v2); $('#sudden').className = 'sudden'; $('#cmp').className = 'cmp'; $('#rflash').className = 'rflash';
  $('#iNameL').textContent = P.name; $('#iSubL').textContent = G.v2 ? '+ ' + t(seats && seats.ally === 'friend' ? 'friendTag' : 'ally') : '';
  $('#iNameR').textContent = net ? net.other.name : G.v2 ? t('rivalTeam') : t('rivalName'); $('#iSubR').textContent = G.v2 ? '2 × ' + t('rival') : '';
  $('#final').className = 'final'; $('#bonus').className = 'bonus'; $('#ibonus').className = 'bonus ibonus'; closeInsp();
  $('#slotMe').innerHTML = $('#slotAi').innerHTML = $('#fan').innerHTML = $('#rivalHand').innerHTML = $('#allyHand').innerHTML = '';
  $('#rdyMe').classList.remove('on'); $('#rdyAi').classList.remove('on');
  applyScene(scn); show('game'); hud(); setMsg(''); $('#rnd').textContent = ''; $('#time').textContent = CFG.roundSecs;
  try {
    await intro(); paintSyn(); renderRival(true); renderFan(true); renderAlly(true); await wait(1900);
    const order = shuffle([...STATS], net ? net.rng(4) : Math.random);                                       // cada estadística es bonus una vez
    for (let n = 0; n < CFG.rounds; n++) { await playRound(n, order[n % 4]); }
    if (G.me.pts === G.ai.pts) await deathRound();
    const win = G.me.pts > G.ai.pts, f = $('#final'), rw = record(win, G.sdPlayed);   // guarda récord, Ryō, racha e historial
    f.innerHTML = `<h2>${t(win ? 'victory' : 'defeat')}</h2><p>${G.me.pts} – ${G.ai.pts}</p>
      <div class="fsum"><span>${G.v2 ? t('duo') + ' · ' : ''}${t(G.sub === 'team' ? 'mTeam' : 'mRand')}${G.sdPlayed ? ' · ' + t('sd') : ''}</span>
        <span>+<b>${fmt(rw.total)}</b> ${t('ryo')}${rw.parts.length ? ` <small>(${rw.parts.map(([k, v]) => t(k) + ' +' + v).join(' · ')})</small>` : ''}</span>
        <span>${t('streakNow')} <b>${P.streak}</b> · ${t('bestStreak')} <b>${P.best}</b></span></div>
      ${net ? '' : `<button class="btn red" id="fAgain">${t('again')}</button>`}<button class="btn" id="fMenu">${t('lobby')}</button>`;
    f.className = 'final on'; Audio_.play(win ? 'ok' : 'bad');
    if (net) { net.finish(); G.net = null; } else $('#fAgain').onclick = () => startGame(G.v2, G.seats);
    $('#fMenu').onclick = openLobby;
  } catch (e) { if (e !== CANCEL) throw e; }
}

/* ---------- 8. MENÚS, INSPECTOR Y OPCIONES ---------- */
const insp = $('#insp'), track = $('#track'); let sx = null;
insp.onpointerdown = e => { if (e.target.closest('button')) return; sx = e.clientX; I.drag = 0; I.moved = false; track.classList.add('drag'); };
insp.onpointermove = e => { if (sx == null) return; I.drag = e.clientX - sx; if (Math.abs(I.drag) > 8) I.moved = true; place(); };
insp.onpointerup = insp.onpointercancel = e => {
  if (sx == null) return; const dx = I.drag; sx = null; I.drag = 0; track.classList.remove('drag');
  if (dx < -50) go(1); else if (dx > 50) go(-1);
  else if (!I.moved) {
    const c = e.target.closest('.card');
    if (!c) closeInsp(); else { const k = I.list.indexOf(+c.dataset.i); if (k !== I.pos) { I.pos = k; Audio_.play('tap'); } }
  }
  place();
};
$('#aL').onclick = () => go(-1); $('#aR').onclick = () => go(1);
document.addEventListener('keydown', e => {
  if (!insp.classList.contains('on')) return;
  if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'ArrowRight') go(1); else if (e.key === 'Escape') closeInsp();
});
$('#iPick').onclick = () => { if (I.p !== G.me) return closeInsp(); if (I.busy || G.mode !== 'play' || G.me.ready) return; const i = I.list[I.pos]; closeInsp(); pickMine(i); };   // con la mano del aliado (solo lectura) el botón solo vuelve
$('#iSwap').onclick = async () => {
  if (I.busy || !G.me.swaps || G.mode !== 'play' || G.me.ready) return; I.busy = true;
  try {
    const k = I.pos, i = I.list[k], el = track.children[k]; el.classList.add('down'); Audio_.play('flip'); await wait(500);
    if (G.mode !== 'play' || G.me.ready) return;
    swapCard(G.me, i); const c = G.me.hand[i];
    setImg(el.querySelector('img'), c); el.style.setProperty('--aura', c.aura); el.classList.remove('down'); Audio_.play('flip');
    const fc = $('#fan').querySelector(`[data-i="${i}"]`); if (fc) { setImg(fc.querySelector('img'), c); fc.style.setProperty('--aura', c.aura); }
    place(); markRec();
  } catch (e) { if (e !== CANCEL) throw e; } finally { I.busy = false; }
};
$('#bPlay').onclick = () => { Audio_.init(); Audio_.play('tap'); openLobby(); };   // JUGAR → Lobby (ya no inicia la partida)
$('#bOpts').onclick = () => { Audio_.init(); Audio_.play('tap'); show('opts'); };
$('#bBack').onclick = () => show('menu');
$('#bQuit').onclick = () => { if (G.net) { G.net.leave(); G.net = null; } G.id++; G.end = null; closeInsp(); $('#intro').className = 'intro'; $('#sudden').className = 'sudden'; $('#rflash').className = 'rflash'; $('#cmp').className = 'cmp'; $('#game').classList.remove('sd', 'clash'); openLobby(); };
window.addEventListener('resize', () => { if ($('#fan').children.length) layoutFan(); });
const rM = $('#rMusic'), rS = $('#rSfx'); rM.value = S.music; rS.value = S.sfx;
rM.oninput = () => { S.music = +rM.value; Audio_.vol(); save(); };
rS.oninput = () => { S.sfx = +rS.value; Audio_.vol(); save(); };
rS.onchange = () => Audio_.play('hit');
const mark = () => { document.querySelectorAll('[data-lang]').forEach(b => b.classList.toggle('on', b.dataset.lang === S.lang)); document.querySelectorAll('.gfxrow [data-gfx]').forEach(b => b.classList.toggle('on', b.dataset.gfx === S.gfx)); };
function paintFx() {                                                         // partículas decorativas según los gráficos (altos 100 % · medianos 40 % · bajos 0)
  const k = GF(), n = x => Math.round(x * k);
  motes($('#mEmbers'), n(36)); embers($('#oEmbers'), n(22), '#ff5a2a'); embers($('#lEmbers'), n(18), '#ff3b4a'); embers($('#tEmbers'), n(14), '#ff3b4a'); embers($('#sEmbers'), n(14), '#d4af37');
}
const gfxNote = () => { $('#gfxNote').textContent = t({ high: 'gfxNoteHigh', medium: 'gfxNoteMed', low: 'gfxNoteLow' }[S.gfx]); };
function applyGfx() { document.documentElement.dataset.gfx = S.gfx; gfxNote(); mark(); paintFx(); }
document.querySelectorAll('.gfxrow [data-gfx]').forEach(b => b.onclick = () => { S.gfx = b.dataset.gfx; save(); Audio_.play('tap'); applyGfx(); });
document.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { S.lang = b.dataset.lang; save(); i18n(); mark(); gfxNote(); if (!$('#coop').hidden) paintCoop(); });

/* ---------- 9. PERFIL Y LOBBY ----------
   El perfil vive en localStorage (solo en este dispositivo). Para ampliarlo (avatar, nivel…) añade campos a P. */
const P = { name: 'Shinobi', played: 0, wins: 0, losses: 0,
  ryo: CFG.startRyo, streak: 0, best: 0, hist: [],               // moneda, racha actual/mejor, últimas partidas (máx. 10)
  owned: [], team: [null, null, null, null, null], sub: 'team', coop: 'solo' };  // cartas canjeadas, equipo (4 titulares + reserva), submodo elegido
try { Object.assign(P, JSON.parse(localStorage.shinobiProfile || '{}')); } catch (e) {}
P.team = Array.from({ length: 5 }, (_, i) => (P.team && P.team[i]) || null);
P.ryo = Math.min(CFG.maxRyo, Math.max(0, +P.ryo || 0));
const saveP = () => { try { localStorage.shinobiProfile = JSON.stringify(P); } catch (e) {} };
const fmt = n => Math.round(Number(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, S.lang === 'en' ? ',' : '.');   // 100.000.000 (en inglés 100,000,000)
function paintRyo() { $('#stRyo').textContent = fmt(P.ryo); $('#ryoHud').classList.toggle('xl', fmt(P.ryo).length > 9); }
const addRyo = n => { P.ryo = Math.min(CFG.maxRyo, P.ryo + n); };           // nunca pasa del tope (CFG.maxRyo)
function ryoToast(txt) { const el = $('#ryoToast'); el.textContent = txt; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); }
const isCreator = () => CFG.creatorNames.includes(P.name.trim().toLowerCase());
function grantCreator() {                                           // código secreto: +creatorRyo CADA VEZ que se escribe (acumulable hasta el tope)
  const before = P.ryo; addRyo(CFG.creatorRyo); saveP(); paintRyo(); Audio_.play('ok');
  const gain = P.ryo - before; ryoToast(gain > 0 ? '+' + fmt(gain) + ' Ryō' : t('ryoMax').replace('{n}', fmt(CFG.maxRyo)));
}
paintRyo();
const rank = () => t('r' + (P.wins < 3 ? 0 : P.wins < 10 ? 1 : P.wins < 25 ? 2 : 3));
function record(win, sd) {                                           // se llama al terminar cada partida; devuelve el desglose de Ryō
  const R = CFG.reward, parts = [];
  P.played++; if (win) { P.wins++; P.streak++; P.best = Math.max(P.best, P.streak); } else { P.losses++; P.streak = 0; }
  if (win) parts.push(sd ? ['sdBonus', R.suddenWin] : (G.ai.pts === 0 && G.me.pts >= CFG.rounds) ? ['sweepBonus', R.sweep] : ['winBonus', R.win]);   // derrota = 0 Ryō
  const total = parts.reduce((a, [, v]) => a + v, 0); addRyo(total);
  P.hist.unshift({ w: win ? 1 : 0, a: G.me.pts, b: G.ai.pts, m: G.sub, sd: sd ? 1 : 0, v: G.v2 ? 1 : 0 }); P.hist.length = Math.min(P.hist.length, 10);
  saveP(); return { total, parts };
}
function paintProfile() {
  $('#pName').value = P.name; $('#pRank').textContent = rank();
  { const TH = [0, 3, 10, 25], r = P.wins < 3 ? 0 : P.wins < 10 ? 1 : P.wins < 25 ? 2 : 3;      // barra de progreso al siguiente rango
    $('#pBar').style.width = (r === 3 ? 100 : Math.round((P.wins - TH[r]) / (TH[r + 1] - TH[r]) * 100)) + '%'; }
  $('#stPlayed').textContent = P.played; $('#stWins').textContent = P.wins; $('#stLoss').textContent = P.losses;
  paintRyo(); $('#stStreak').textContent = P.streak; $('#stBest').textContent = P.best;
  document.querySelectorAll('#seg button').forEach(b => b.classList.toggle('on', b.dataset.sub === P.sub));
  $('#histList').innerHTML = P.hist.length ? P.hist.slice(0, 5).map(h => `<li class="${h.w ? 'w' : 'l'}"><b>${t(h.w ? 'hW' : 'hL')}</b> ${h.a}–${h.b}<em>${h.v ? t('coopShort') + ' · ' : ''}${t(h.m === 'team' ? 'mTeam' : 'mRand')}${h.sd ? ' · ' + t('sdShort') : ''}</em></li>`).join('') : `<li><em>${t('histNone')}</em></li>`;
}
function openLobby() { paintProfile(); $('#lobMsg').textContent = ''; $('#coop').hidden = true; $('#room').hidden = true; $('#roomSt').textContent = ''; show('lobby'); }
let nameDirty = false;                                                       // el código se cobra al TERMINAR de escribirlo (al salir del campo), cada vez
$('#pName').oninput = e => { P.name = e.target.value.trim().slice(0, 14) || 'Shinobi'; saveP(); nameDirty = true; };
$('#pName').onblur = () => { $('#pName').value = P.name; if (nameDirty && isCreator()) grantCreator(); nameDirty = false; };
$('#pName').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
$('#mFriendly').onclick = () => { Audio_.play('tap'); Online.cancel(); Rival = AI; startGame(false); };     // amistosa 1 vs 1: IA aleatoria
$('#mDuo').onclick = () => { Audio_.play('tap'); const c = $('#coop'); c.hidden = !c.hidden; $('#room').hidden = true; if (!c.hidden) { paintCoop(); c.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } };   // COOPERATIVO: abre el panel
$('#mOnline').onclick = () => { Audio_.play('tap'); $('#coop').hidden = true; $('#room').hidden = !$('#room').hidden; };
$('#lBack').onclick = () => { Online.cancel(); show('menu'); };
document.querySelectorAll('#seg button').forEach(b => b.onclick = () => { P.sub = b.dataset.sub; saveP(); Audio_.play('tap'); $('#lobMsg').textContent = ''; paintProfile(); });   // submodo: vale para Amistosa y Online
$('#lTeam').onclick = () => { Online.cancel(); Audio_.play('tap'); openTeam(); };
$('#lShop').onclick = () => { Online.cancel(); Audio_.play('tap'); openShop(); };

/* ---------- 9b. COOPERATIVO (2 vs 2) ----------
   Equipo = tú + aliado · Rival = 2 jugadores. Cada asiento (ally | ai | ai2) es un 'bot' o un 'friend' (amigo real).
   Regla del choque: en cada estadística se SUMAN las dos cartas elegidas de tu equipo contra la suma de las dos del rival.
   Los amigos reales se conectan con Online.remote[asiento] (ver sección 10); mientras no estén conectados juega un bot en su lugar. */
/* Una sola franja de 4 asientos: [tú] [aliado] VS [rival 1] [rival 2]. Tocar un robot lo convierte en amigo real (humano de color) y viceversa.
   Colores: tú amarillo · aliado azul · rival 1 verde · rival 2 rojo. P.coopSeats guarda 'bot' | 'friend' de cada asiento. */
const SEAT_KEYS = ['ally', 'ai', 'ai2'];
const coopCur = () => { const s = P.coopSeats || {}; return { ally: s.ally || 'bot', r1: s.ai || 'bot', r2: s.ai2 || 'bot' }; };
const needsFriends = c => [c.ally, c.r1, c.r2].includes('friend');
const COOP_IC = {   // íconos (sin textos): humano · robot
  h: '<svg viewBox="0 0 24 24"><circle cx="12" cy="7.5" r="4.3"/><path d="M3.5 22c0-5.2 3.7-8 8.5-8s8.5 2.8 8.5 8z"/></svg>',
  b: '<svg viewBox="0 0 24 24"><rect x="11" y="1.5" width="2" height="3.5"/><circle cx="12" cy="1.8" r="1.5"/><rect x="3.5" y="5" width="17" height="12.5" rx="3.5"/><circle cx="8.6" cy="11" r="2" fill="#07080b"/><circle cx="15.4" cy="11" r="2" fill="#07080b"/><rect x="7" y="19" width="10" height="3" rx="1.5"/></svg>'
};
function paintCoop() {
  const cur = coopCur(), kinds = { ally: cur.ally, ai: cur.r1, ai2: cur.r2 }, col = { ally: 'c2', ai: 'c3', ai2: 'c4' };
  const seat = k => {
    if (kinds[k] !== 'friend') return `<button class="ci2 bot" data-seat="${k}" aria-label="Bot">${COOP_IC.b}</button>`;
    const ok = !!(Online.remote && Online.remote[k]);
    return `<button class="ci2 fr ${col[k]} ${ok ? 'ok' : 'wait'}" data-seat="${k}" aria-label="Amigo">${COOP_IC.h}</button>`;
  };
  $('#coopOpts').innerHTML = `<div class="cstrip"><span class="tm"><i class="ci2 me c1">${COOP_IC.h}</i>${seat('ally')}</span><em class="cvs">VS</em><span class="tm">${seat('ai')}${seat('ai2')}</span></div>`;
  const f = needsFriends(cur); $('#coopRoom').hidden = !f;
  $('#coopSt').textContent = f ? t('coopNeed') : ''; $('#coopSt').classList.remove('ok');
}
$('#coopOpts').onclick = ev => {                                          // robot ⇄ humano
  const b = ev.target.closest('[data-seat]'); if (!b) return; const k = b.dataset.seat;
  P.coopSeats = Object.assign({ ally: 'bot', ai: 'bot', ai2: 'bot' }, P.coopSeats); P.coopSeats[k] = P.coopSeats[k] === 'friend' ? 'bot' : 'friend';
  saveP(); Audio_.play('tap'); paintCoop();
};
$('#cCreate').onclick = $('#cJoin').onclick = $('#cInvite').onclick = () => { $('#coopSt').textContent = t('coopNoSrv'); };   // salas con amigos: pendiente (fase 2)
$('#cPlay').onclick = () => {
  Audio_.play('tap'); const c = coopCur();
  if (needsFriends(c)) { $('#coopSt').textContent = t('coopNeed'); Audio_.play('bad'); return; }   // con amigos hace falta que estén todos unidos
  Online.cancel(); Rival = AI; startGame(true, { ally: c.ally, ai: c.r1, ai2: c.r2 });
};

/* ---------- 11. EDITOR DE EQUIPO · TIENDA · RYŌ ----------
   • Cartas nuevas: solo agrégalas en js/cards.js (add(...)). Aparecen solas aquí: las iniciales (ids 1-13) ya están desbloqueadas,
     las nuevas se canjean en la Tienda al precio automático (o { price } / { starter:true } en add).
   • P.team = [id1, id2, id3, id4, reserva] (se guarda en el dispositivo). Mi Equipo exige las 5 cartas, todas distintas y desbloqueadas.
   • Mazo Aleatorio reparte del catálogo completo (no depende de lo desbloqueado). */
const cardById = id => CARDS.find(c => c.id === id);
const have = c => !!c && (c.starter || P.owned.includes(c.id));
const teamCards = () => P.team.map(cardById);
const teamOk = () => P.team.length === 5 && new Set(P.team).size === 5 && teamCards().every(have);
const cardTile = (c, cls = '', tag = '', foot = '', stats = true) => `<button class="ci ${cls}" data-id="${c.id}" style="--aura:${c.aura}">${tag ? `<i class="tag">${tag}</i>` : ''}${imgTag(c)}<span class="nm">${c.name}</span><em>${c.ver}</em>${stats ? `<span class="st">N${c.nin} C${c.cha} T${c.tai} G${c.gen}</span>` : ''}${foot}</button>`;
const TS = { sel: 0, sort: 'id' };
const SORTS = { id: [() => t('sId'), (a, b) => a.id - b.id], tot: [() => t('sTot'), (a, b) => total(b) - total(a)],
  nin: [() => 'Nin', (a, b) => b.nin - a.nin], cha: [() => 'Cha', (a, b) => b.cha - a.cha], tai: [() => 'Tai', (a, b) => b.tai - a.tai], gen: [() => 'Gen', (a, b) => b.gen - a.gen] };
function paintTeam() {
  P.team = P.team.map(id => have(cardById(id)) ? id : null);
  $('#slots').innerHTML = P.team.map((id, i) => { const c = cardById(id);
    return `<button class="tslot${TS.sel === i ? ' sel' : ''}${i === 4 ? ' res' : ''}" data-i="${i}">${c ? `<img src="${c.img}" style="--aura:${c.aura}" alt="${c.name}" decoding="async">` : '<i>+</i>'}<small>${i === 4 ? t('reserve') : t('starter') + ' ' + (i + 1)}</small></button>`; }).join('');
  const n = P.team.filter(Boolean).length, tc = $('#tCount'); tc.textContent = t('teamCount').replace('{n}', n); tc.classList.toggle('ok', n === 5);
  const sy = activeSynergies(teamCards().filter(Boolean));
  $('#tSyn').textContent = sy.length ? sy.map(s => `✦ ${synName(s)} (${synText(s)})`).join('  ') : t('synNone');
  $('#tSort').innerHTML = Object.entries(SORTS).map(([k, [lab]]) => `<button data-s="${k}" class="${TS.sort === k ? 'on' : ''}">${lab()}</button>`).join('');
  const owned = CARDS.filter(have).sort(SORTS[TS.sort][1]), lockedN = CARDS.length - owned.length;
  $('#tGrid').innerHTML = owned.map(c => { const i = P.team.indexOf(c.id); return cardTile(c, i >= 0 ? 'in' : '', i < 0 ? '' : i === 4 ? 'R' : i + 1); }).join('')
    + (lockedN ? `<p class="subd" style="grid-column:1/-1">🔒 ${lockedN} ${t('locked')}</p>` : '');
}
function openTeam() { TS.sel = Math.max(0, P.team.indexOf(null)); paintTeam(); show('team'); }
$('#slots').onclick = ev => { const b = ev.target.closest('.tslot'); if (!b) return; const i = +b.dataset.i; Audio_.play('tap');
  if (TS.sel === i && P.team[i]) P.team[i] = null; else TS.sel = i; saveP(); paintTeam(); };            // 2.º toque en un hueco lleno = vaciarlo
$('#tGrid').onclick = ev => { const b = ev.target.closest('.ci'); if (!b) return; const id = +b.dataset.id, cur = P.team.indexOf(id); Audio_.play('tap');
  if (cur === TS.sel) P.team[TS.sel] = null;
  else { if (cur >= 0) P.team[cur] = P.team[TS.sel]; P.team[TS.sel] = id; const nx = P.team.indexOf(null); if (nx >= 0) TS.sel = nx; }
  saveP(); paintTeam(); };
$('#tSort').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; TS.sort = b.dataset.s; paintTeam(); };
$('#tSave').onclick = () => { saveP(); Audio_.play(teamOk() ? 'ok' : 'bad'); const tc = $('#tCount'); tc.textContent = teamOk() ? t('saved') : t('teamBad').replace('{n}', P.team.filter(Boolean).length); tc.classList.toggle('ok', teamOk()); };
$('#tAuto').onclick = () => { const b = CARDS.filter(have).sort((x, y) => total(y) - total(x)).slice(0, 5).map(c => c.id); P.team = Array.from({ length: 5 }, (_, i) => b[i] || null); TS.sel = 0; saveP(); Audio_.play('ok'); paintTeam(); };
$('#tClear').onclick = () => { P.team = [null, null, null, null, null]; TS.sel = 0; saveP(); Audio_.play('tap'); paintTeam(); };
$('#tBack').onclick = () => openLobby();
// --- Tienda / canje ---
const SH = { sel: null };
function paintShop() {
  paintRyo();
  $('#shGrid').innerHTML = CARDS.slice().sort((a, b) => have(a) - have(b) || a.price - b.price).map(c => have(c)
    ? cardTile(c, 'dim', '', `<span class="ok">✓ ${t('ownedTag')}</span>`, false) : cardTile(c, SH.sel === c.id ? 'sel' : '', '', `<span class="pr">${fmt(c.price)} ryō</span>`, false)).join('');
  const c = cardById(SH.sel), bar = $('#buyBar'); bar.hidden = !c || have(c);
  if (!bar.hidden) { const miss = c.price - P.ryo; $('#buyTxt').innerHTML = `<b>${c.name}</b> · ${c.ver}<br>${fmt(c.price)} ryō${miss > 0 ? ' — ' + t('noRyo').replace('{n}', fmt(miss)) : ''}`; $('#buyBtn').disabled = miss > 0; }
}
function openShop() { SH.sel = null; paintShop(); show('shop'); }
$('#shGrid').onclick = ev => { const b = ev.target.closest('.ci'); if (!b || b.classList.contains('dim')) return; SH.sel = +b.dataset.id; Audio_.play('tap'); paintShop(); };
$('#buyBtn').onclick = () => { const c = cardById(SH.sel); if (!c || have(c) || P.ryo < c.price) return; P.ryo -= c.price; P.owned.push(c.id); SH.sel = null; saveP(); Audio_.play('ok'); paintShop(); };
$('#shBack').onclick = () => openLobby();

/* ---------- 10. ONLINE 1 vs 1 (salas con amigos, Firebase Realtime Database por REST) ----------
   El que CREA la sala es el anfitrión: decide el modo (Clásico / Caos) y la semilla. Con la misma semilla los dos celulares
   calculan el mismo reparto, escenario y orden del x2. Por internet solo viajan: "listo para la ronda" y "elegí esta carta".
   rooms/CODIGO/host · rooms/CODIGO/guest → datos de cada jugador
   rooms/CODIGO/ev/<rol>/<clave>          → mensajes de cada jugador (r0..r4 ronda lista, p0..p4 carta elegida, hb latido) */
const DB_URL = window.SHINOBI_DB || 'https://shinobi-war-8e5f4-default-rtdb.firebaseio.com';
const LOST_MS = window.SHINOBI_LOST_MS || 75000;
async function db(path, method = 'GET', body) {
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 10000);
  try {
    const r = await fetch(`${DB_URL}/rooms/${path}.json`, { method, cache: 'no-store', signal: ac.signal, body: body === undefined ? undefined : JSON.stringify(body) });
    if (!r.ok) throw new Error('db ' + r.status);
    return await r.json();
  } finally { clearTimeout(tm); }
}
const gameVer = () => { let h = 0; for (const ch of JSON.stringify([CARDS, SYNERGIES, SC_ALL])) h = (h * 31 + ch.charCodeAt(0)) | 0; return h; };
const myInfo = () => ({ name: P.name, team: teamOk() ? P.team : 0, v: gameVer() });
function mulberry32(a) {
  return () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
}
function openNet(code, host, room, other) {
  const me = host ? 'host' : 'guest', him = host ? 'guest' : 'host';
  const inbox = {}, waiters = []; let dead = false, done = false, hb = 0, lastHb = null, seen = Date.now();
  const stop = () => { dead = true; clearInterval(beat); waiters.splice(0).forEach(w => w.no(CANCEL)); };
  const fail = key => {
    if (dead) return; const playing = !done; stop();
    if (!playing || G.net !== net) return;
    G.net = null; G.id++; G.end = null; closeInsp();
    $('#intro').className = 'intro'; $('#sudden').className = 'sudden'; $('#rflash').className = 'rflash'; $('#cmp').className = 'cmp'; $('#game').classList.remove('sd', 'clash');
    openLobby(); $('#lobMsg').textContent = t(key); Audio_.play('bad');
  };
  const net = {
    host, other, sub: room.sub, round: 0,
    rng: n => mulberry32((room.seed + n * 7919) | 0),
    async send(key, val) {
      while (!dead) { try { return void await db(`${code}/ev/${me}/${key}`, 'PUT', val); } catch (e) { await sleep(1200); } }
    },
    get(key) {
      if (key in inbox) return Promise.resolve(inbox[key]);
      if (dead) return Promise.reject(CANCEL);
      return new Promise((ok, no) => waiters.push({ key, ok, no }));
    },
    leave() { net.send('bye', 1); setTimeout(stop, 2500); },
    finish() { done = true; setTimeout(() => { stop(); if (host) db(code, 'DELETE').catch(() => {}); }, 25000); }
  };
  const beat = setInterval(() => net.send('hb', ++hb), 4000);
  (async () => {
    while (!dead) {
      try {
        const ev = await db(`${code}/ev/${him}`) || {};
        if (dead) return;
        if (ev.hb !== lastHb) { lastHb = ev.hb; seen = Date.now(); }
        Object.assign(inbox, ev);
        for (let i = waiters.length - 1; i >= 0; i--) if (waiters[i].key in inbox) { const w = waiters.splice(i, 1)[0]; w.ok(inbox[w.key]); }
        if (ev.bye) return fail('netLeft');
      } catch (e) {}
      if (!done && Date.now() - seen > LOST_MS) return fail('netLost');
      await sleep(900);
    }
  })();
  return net;
}
const ROOM_UI = { code: $('#rCode'), st: $('#roomSt') };
const Online = {
  code: '', hosting: false, token: 0, remote: null,
  say(key, ok) { const el = ROOM_UI.st; el.textContent = t(key).replace('{c}', this.code); el.classList.toggle('ok', !!ok); },
  cancel() {
    this.token++;
    if (this.hosting) db(this.code, 'DELETE').catch(() => {});
    this.hosting = false; this.code = '';
  },
  start(code, host, room, other) {
    this.hosting = false; this.code = ''; this.token++;
    ROOM_UI.code.value = ''; Audio_.play('ok');
    startGame(false, null, openNet(code, host, room, other));
  },
  async createRoom() {
    this.cancel(); const tk = this.token;
    if (P.sub === 'team' && !teamOk()) return this.say('netTeam');
    this.say('netConn');
    const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const code = Array.from({ length: 5 }, () => ABC[Math.random() * ABC.length | 0]).join('');
    const room = { seed: Math.random() * 2147483647 | 0, sub: P.sub, host: myInfo() };
    try { await db(code, 'PUT', room); } catch (e) { if (tk === this.token) this.say('netErr'); return; }
    if (tk !== this.token) return void db(code, 'DELETE').catch(() => {});
    this.code = code; this.hosting = true; ROOM_UI.code.value = code; this.say('roomWait', true);
    while (tk === this.token) {
      await sleep(1200);
      let g = null; try { g = await db(`${code}/guest`); } catch (e) { continue; }
      if (g && tk === this.token) return this.start(code, true, room, g);
    }
  },
  async joinRoom(code) {
    if (!/^[A-Za-z0-9]{5}$/.test(code)) return this.say('roomBad');
    code = code.toUpperCase();
    if (this.hosting && code === this.code) return;
    this.cancel(); const tk = this.token;
    this.code = code; this.say('roomJoin');
    try {
      const room = await db(code);
      if (tk !== this.token) return;
      if (!room || !room.host) return this.say('netNone');
      if (room.guest) return this.say('netFull');
      if (room.host.v !== gameVer()) return this.say('netVer');
      if (room.sub === 'team' && (!teamOk() || !room.host.team)) return this.say('netTeam');
      await db(`${code}/guest`, 'PUT', myInfo());
      if (tk !== this.token) return;
      this.start(code, false, room, room.host);
    } catch (e) { if (tk === this.token) this.say('netErr'); }
  },
  async invite() {                                                  // compartir el código con tu amigo
    if (!this.hosting) { this.createRoom(); for (let i = 0; i < 20 && !this.hosting; i++) await sleep(300); }
    if (!this.hosting) return;
    const text = t('shareTxt').replace('{c}', this.code);
    try { if (navigator.share) await navigator.share({ title: 'SHINOBI WAR', text }); else { await navigator.clipboard.writeText(text); this.say('copied', true); } } catch (e) {}
  }
};
$('#rCreate').onclick = () => Online.createRoom();
$('#rJoin').onclick = () => Online.joinRoom($('#rCode').value.trim());
$('#rInvite').onclick = () => Online.invite();

i18n(); applyGfx();
})();

