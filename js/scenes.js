/* ============================================================
   ESCENARIOS DE BATALLA  ·  js/scenes.js
   ------------------------------------------------------------
   FLUJO PARA AGREGAR UN ESCENARIO NUEVO (lo hago yo cuando dices "agrega este escenario"):
   1) El PNG vertical 9:16 pasa por  tools/optimizar_escenarios.py  → queda ligero en assets/escenarios/
      (720 px de ancho) y su miniatura en assets/escenarios/s/.
   2) Se añade UNA línea al final con scene(...):
        scene('id', 'Nombre ES', 'Name EN', 'archivo.webp', { fx:'rain' })
      fx (opcional, solo con gráficos ALTOS): 'rain' lluvia · 'wind' viento de arena · 'embers' brasas.
   El selector de escenario y el "Al azar" usan esta lista automáticamente.
   ============================================================ */
(function () {
  const PATH = 'assets/escenarios/';
  const SCENES = [];
  function scene(id, name, nameEn, file, opt = {}) {
    SCENES.push({ id, name, nameEn, img: PATH + file, thumb: PATH + 's/' + file, fx: opt.fx || '' });
  }

  scene('konoha',   'Konoha · Atardecer',        'Konoha · Sunset',            'konoha_atardecer.webp');
  scene('estadio',  'Estadio de Combate',        'Combat Stadium',             'estadio_dia.webp');
  scene('suna',     'Sunagakure · Atardecer',    'Sunagakure · Sunset',        'desierto_atardecer.webp',         { fx: 'wind' });
  scene('ame',      'Amegakure · Noche',         'Amegakure · Night',          'amegakure_noche.webp',            { fx: 'rain' });
  scene('myoboku',  'Monte Myōboku',             'Mount Myōboku',              'monte_myoboku_dia.webp');
  scene('uchiha',   'Templo Uchiha en Ruinas',   'Ruined Uchiha Temple',       'templo_uchiha_ruinas_atardecer.webp', { fx: 'embers' });
  scene('valle',    'Valle del Fin',             'Valley of the End',          'valle_del_fin_atardecer.webp');

  window.NinjaScenes = { SCENES };
})();
