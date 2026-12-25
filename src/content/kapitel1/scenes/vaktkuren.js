// Scen 3 – Vaktkuren inifrån (tecknad 2D, dockskåpsvy).
window.JN = window.JN || {}; JN.scenes = JN.scenes || {}; JN.scenes.kap1 = JN.scenes.kap1 || {};
(function (JN) {
  const D = JN.D, INK = D.INK;
  const BW = {x0: 300, x1: 1620, y0: 130, y1: 740};          // bakvägg
  const WIN = {x0: 560, x1: 900, y0: 230, y1: 470};
  const DESK = [[1090, 612], [1560, 612], [1600, 668], [1070, 668]];
  const MON = {x0: 1300, x1: 1470, y0: 450, y1: 612};
  const JACKET = [[170, 300], [262, 318], [272, 560], [236, 600], [168, 590], [150, 520]];
  const SHELF = [[86, 236], [250, 252], [250, 266], [86, 250]];
  const DOOR = [[1702, 262], [1808, 210], [1808, 980], [1702, 900]];
  const POSTER = [[1650, 300], [1690, 286], [1690, 480], [1650, 486]];

  function screen(c) {
    D.rect(c, MON.x0, MON.y0, MON.x1 - MON.x0, MON.y1 - MON.y0, '#cfc6b0', {lw: 3});
    D.rect(c, MON.x0 + 16, MON.y0 + 16, MON.x1 - MON.x0 - 32, 108, '#0a1a2a', {lw: 2.5});
    c.fillStyle = '#8fd8ff'; c.font = 'bold 10.5px "Courier New", monospace';
    ['SVEA · BANGÅRD 3', 'PRODUKTION ... 104 %', 'NÖJDHET ..... 104 %', 'VÄDER ....... 104 %', 'STATUS: ALLT ÄR BRA'].forEach((l, i) => c.fillText(l, MON.x0 + 24, MON.y0 + 36 + i * 19));
    D.glow(c, (MON.x0 + MON.x1) / 2, MON.y0 + 70, 160, 'rgba(90,180,255,.45)');
    D.rect(c, MON.x0 + 50, MON.y1 - 20, 70, 20, '#bdb49e', {lw: 2});
  }

  JN.scenes.kap1.vaktkuren = {
    name: 'Vaktkuren', seed: 5,
    walk: [[420, 790], [1560, 790], [1690, 960], [200, 960]],
    depth: [[790, .98], [960, 1.18]],
    walkSpeed: 220,
    entries: {default: [1610, 930, -1, 'front']},
    ambience: {wind: .05, hum: .02},

    paint(c) {
      // tak och sidoväggar
      D.poly(c, [[0, 0], [1920, 0], [BW.x1, BW.y0], [BW.x0, BW.y0]], '#5d6a58', {lw: 3});
      D.poly(c, [[0, 0], [BW.x0, BW.y0], [BW.x0, BW.y1], [0, 1080]], '#6c7c66', {lw: 3});
      D.poly(c, [[1920, 0], [BW.x1, BW.y0], [BW.x1, BW.y1], [1920, 1080]], '#5f6e5a', {lw: 3});
      // bakvägg: ljusgrön + brun boasering
      D.rect(c, BW.x0, BW.y0, BW.x1 - BW.x0, BW.y1 - BW.y0, '#8a9c80', {lw: 3});
      D.rect(c, BW.x0, 560, BW.x1 - BW.x0, BW.y1 - 560, '#6a4e38', {lw: 3});
      for (let x = BW.x0 + 40; x < BW.x1; x += 44) D.line(c, [[x, 566], [x, BW.y1 - 4]], {lw: 1.2, ink: 'rgba(30,18,10,.5)'});
      D.poly(c, [[0, 1080], [BW.x0, BW.y1], [BW.x0, 560], [0, 760]], '#5a4030', {lw: 3});
      D.poly(c, [[1920, 1080], [BW.x1, BW.y1], [BW.x1, 560], [1920, 760]], '#523a2c', {lw: 3});
      // golv i perspektiv
      D.poly(c, [[BW.x0, BW.y1], [BW.x1, BW.y1], [1920, 1080], [0, 1080]], '#4a3828', {lw: 3});
      for (let i = 1; i < 14; i++) { const t = i / 14; D.line(c, [[D.lerp(BW.x0, BW.x1, t), BW.y1], [D.lerp(0, 1920, t), 1080]], {lw: 1.4, ink: 'rgba(20,12,6,.55)'}); }
      // fönster med natt
      c.save(); c.beginPath(); c.rect(WIN.x0, WIN.y0, WIN.x1 - WIN.x0, WIN.y1 - WIN.y0); c.clip();
      c.fillStyle = D.vgrad(c, WIN.y0, WIN.y1, [[0, '#0a1530'], [.7, '#2c3d5c'], [1, '#aab6c8']]); c.fillRect(WIN.x0, WIN.y0, 400, 300);
      D.aurora(c, WIN.x0, WIN.x1, WIN.y0 + 180);
      for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(D.rr(WIN.x0, WIN.x1), D.rr(WIN.y0, WIN.y0 + 140), 1.6, 1.6); }
      D.ridge(c, WIN.y1 - 40, 30, '#33425a', WIN.x0, WIN.x1, .02, 2);
      D.rect(c, WIN.x0, WIN.y1 - 30, 400, 40, '#c2ccd9', {ink: null});
      D.rect(c, 760, 380, 26, 60, '#3a3020', {lw: 1.5}); D.ellipse(c, 773, 376, 7, 7, '#3a3020', {lw: 1.5});   // vakten vid vagnarna
      c.restore();
      D.rect(c, WIN.x0, WIN.y0, WIN.x1 - WIN.x0, WIN.y1 - WIN.y0, null, {lw: 8, ink: '#2a2e2a'});
      D.line(c, [[730, WIN.y0], [730, WIN.y1]], {lw: 7, ink: '#2a2e2a'}); D.line(c, [[WIN.x0, 350], [WIN.x1, 350]], {lw: 6, ink: '#2a2e2a'});
      D.rect(c, WIN.x0 - 12, WIN.y1, WIN.x1 - WIN.x0 + 24, 14, '#d8d2c2', {lw: 2.5});
      for (const [x, y] of [[WIN.x0 + 6, WIN.y0 + 6], [WIN.x1 - 40, WIN.y1 - 30]]) D.blob(c, [[x, y], [x + 34, y + 4], [x + 6, y + 26]], 'rgba(230,240,255,.55)', {ink: null});
      // element
      for (let i = 0; i < 10; i++) D.rect(c, 590 + i * 28, 510, 20, 120, '#dcd6c6', {lw: 2});
      D.rect(c, 584, 626, 290, 10, '#bdb6a4', {lw: 2});
      // hylla med pärmar
      D.poly(c, SHELF, '#8a6a48', {lw: 2.5});
      // jacka på krok
      D.ellipse(c, 214, 296, 6, 6, '#8a8f98', {lw: 2});
      D.poly(c, JACKET, '#2f3e58', {lw: 3});
      D.poly(c, [[160, 420], [266, 436], [266, 452], [160, 436]], '#d8c24a', {lw: 2});
      D.line(c, [[214, 318], [218, 590]], {lw: 1.5}); D.poly(c, [[226, 470], [256, 474], [256, 500], [226, 496]], '#24314a', {lw: 1.5});
      D.hatch(c, D.polyPath(JACKET), {gap: 7, alpha: .35, x0: 140, y0: 290, x1: 280, y1: 610});
      // affisch på högervägg
      D.poly(c, POSTER, '#c9d6e0', {lw: 2.5});
      c.save(); c.translate(1670, 380); c.transform(1, -.3, 0, 1, 0, 0); c.fillStyle = '#1d3550'; c.font = 'bold 9px Helvetica'; c.textAlign = 'center';
      ['EN NÖJD', 'MEDBORGARE', 'ÄR EN', 'PRODUKTIV', 'MEDBORGARE', '— SVEA'].forEach((l, i) => c.fillText(l, 0, -50 + i * 18)); c.restore();
      // dörr
      D.poly(c, DOOR, '#3c2c22', {lw: 3}); D.ellipse(c, 1724, 600, 7, 9, '#c9c2b0', {lw: 2});
      D.poly(c, [[1716, 300], [1794, 262], [1794, 520], [1716, 540]], null, {lw: 1.5, ink: 'rgba(0,0,0,.4)'});
      // skrivbord, termos, dator
      D.poly(c, DESK, '#8a6a48', {lw: 3}); D.rect(c, 1070, 668, 530, 16, '#6a4e34', {lw: 2.5});
      for (const x of [1084, 1580]) D.rect(c, x - 8, 684, 16, 120, '#22262d', {lw: 2});
      screen(c);
      D.rect(c, 1150, 530, 34, 92, '#9a2a1e', {lw: 2.5}); D.rect(c, 1144, 520, 46, 16, '#22262d', {lw: 2}); D.rect(c, 1154, 556, 26, 20, '#e8e0cf', {lw: 1});
      // lampa i taket och ljuskägla
      D.line(c, [[960, 0], [960, 120]], {lw: 3}); D.poly(c, [[900, 160], [1020, 160], [990, 118], [930, 118]], '#4f6b4a', {lw: 3});
      D.glow(c, 960, 170, 520, 'rgba(255,205,140,.35)'); D.pool(c, 960, 860, 620, 120, 'rgba(255,205,140,.9)', .25);
      // dockskåpskant
      D.rect(c, 0, 0, 1920, 8, '#0d0f14', {ink: null}); D.rect(c, 0, 0, 10, 1080, '#0d0f14', {ink: null}); D.rect(c, 1910, 0, 10, 1080, '#0d0f14', {ink: null});
    },

    layers: [
      {y: 860, paint: c => { // stolen framför skrivbordet
        D.poly(c, [[1220, 700], [1330, 700], [1344, 840], [1206, 840]], '#1f2329', {lw: 3});
        D.poly(c, [[1200, 840], [1360, 840], [1376, 870], [1186, 870]], '#2a2f36', {lw: 3});
        D.rect(c, 1274, 870, 10, 60, '#14161b', {lw: 2}); D.line(c, [[1230, 940], [1330, 940]], {lw: 6});
      }},
    ],

    under(c, t, g) {
      // pärmar (loggboken) och korsordet
      D.rect(c, 110, 166, 26, 76, '#2c4a6a', {lw: 2}); D.rect(c, 138, 170, 26, 74, '#6a2c2c', {lw: 2}); D.rect(c, 166, 160, 30, 86, '#2c2c2c', {lw: 2}); D.rect(c, 172, 186, 18, 10, '#d8d2c2', {lw: 1});
      if (!g.has('korsordstidning')) { c.save(); c.translate(1235, 640); c.rotate(-.12); D.rect(c, -50, -14, 100, 28, '#ece4d2', {lw: 2}); c.fillStyle = '#a0331f'; c.font = 'bold 11px Helvetica'; c.fillText('KORSORD 212', -40, 4); c.restore(); }
      if (Math.sin(t * 13) > .9) D.glow(c, (MON.x0 + MON.x1) / 2, MON.y0 + 70, 120, 'rgba(90,180,255,.25)');
    },

    async onEnter(g) {
      if (!g.flag('kurIntro')) { g.setFlag('kurIntro'); await g.lines([['elin', 'Varmt. Det luktar kaffe och regelefterlevnad.'], ['gunnar', 'Snabbt nu. Bengt-Göran är långsam, men han är inte evig.']]); }
    },

    hotspots: {
      fonster: {name: 'Fönster', walk: false, area: [[WIN.x0, WIN.y0], [WIN.x1, WIN.y0], [WIN.x1, WIN.y1], [WIN.x0, WIN.y1]],
        look: 'Bangården i blått mörker. Jag ser Bengt-Göran borta vid vagnarna. Han inspekterar med stort allvar och liten effekt.',
        use: 'Fönstret är igenfruset. Det är det enda här som fungerar som det ska.'},
      affisch: {name: 'Affisch', walk: false, area: POSTER, look: '"En nöjd medborgare är en produktiv medborgare." Någon har ritat en liten mustasch på ordet "nöjd".', use: 'Jag rör inte propagandan. Den kan vara laddad.'},
      dator: {name: 'Övervakningsskärm', walk: [1390, 800], face: 'back', area: [[MON.x0, MON.y0], [MON.x1, MON.y0], [MON.x1, MON.y1], [MON.x0, MON.y1]],
        look: g => g.lines([['elin', '"Produktion: hundrafyra procent. Nöjdhet: hundrafyra procent. Väder: hundrafyra procent."'], ['elin', 'Någon här gillar verkligen talet hundrafyra.']]),
        use: async g => {
          await g.say('elin', 'Den vill ha ett lösenord. Jag skriver "lösenord".'); g.sound.beep(false);
          await g.say('svea', 'Fel lösenord, Bengt-Göran. Det är fjärde gången i dag. Jag är inte arg. Jag är bara besviken. Det är värre.');
          await g.say('elin', 'Hon tror att jag är han. Det kan vara användbart. Eller förolämpande.');
        },
        items: {jarnstang: 'Om jag slår sönder skärmen får Bengt-Göran skulden. Han förtjänar det inte. Han förtjänar ett lugnare jobb.'}},
      termos: {name: 'Termos', walk: [1170, 800], face: 'back', area: [[1140, 516], [1194, 516], [1194, 624], [1140, 624]],
        look: 'En termos med en lapp: "BENGT-GÖRANS. RÖR EJ. DET GÄLLER DIG, SVEN."', use: 'Jag är inte Sven, men jag rör den inte ändå. Lite respekt får man ha.'},
      korsord: {name: 'Korsord', walk: [1235, 800], face: 'back', when: g => !g.has('korsordstidning'), area: [[1180, 618], [1290, 610], [1292, 664], [1182, 668]],
        look: '"Fyra bokstäver, den som ser allt." Han har skrivit S, V, E... och sedan suddat ut allt. Hårt.',
        use: async g => { g.give('korsordstidning'); await g.say('elin', 'Jag tar med den. Han har ändå fastnat.'); }},
      loggbok: {name: 'Loggbok', walk: [430, 830], face: 'left', area: [[100, 150], [210, 150], [210, 262], [100, 262]],
        look: 'Bangårdens loggbok. "Dag 4 012: inget hände. Dag 4 013: inget hände, men mer."',
        use: async g => {
          if (g.flag('pappaSpar')) return g.say('elin', '"Mätare M. Rautio, eskorterad till hiss 9. Destination: Djupet." Jag har läst det. Jag kommer att läsa det i drömmarna.');
          await g.say('elin', 'Jag bläddrar bakåt. Tre år sedan...'); await g.wait(500);
          await g.lines([['elin', '"Mätare M. Rautio, eskorterad till hiss 9. Destination: Djupet. Anledning: ställde frågor."'], ['elin', '...Pappa.'], ['gunnar', 'Djupet. Dit når inte min mottagning.'], ['elin', 'Då får vi gå dit ändå.']]);
          g.setFlag('pappaSpar'); g.setGlobal('elin.vetOmDjupet');
        }},
      jacka: {name: 'Vaktjacka', walk: [440, 880], face: 'left', area: JACKET,
        look: 'Bengt-Görans jacka. Den har fler fickor än han har haft idéer.',
        use: async g => {
          if (g.has('malmkort')) return g.say('elin', 'Bara godispapper och ett kvitto på fyrtio korsordstidningar.');
          await g.say('elin', 'Bröstfickan... ett malmkort.'); g.give('malmkort');
          await g.lines([['elin', '"Bengt-Göran Lahti. Bronsnivå. Vakt." Fotot ser ut som en potatis med mustasch.'], ['gunnar', 'Det är ändå en bra bild av honom.'], ['elin', 'Jag lånar det. Jag lämnar tillbaka det. Någon gång. Förmodligen.']]);
        }},
      dorr: {name: 'Ut till bangården', exit: true, walk: [1640, 930], face: 'right', area: DOOR,
        look: 'Dörren ut. Kall på andra sidan. Som allt annat.', use: g => g.goto('bangarden', 'fromHut')},
    },
  };
})(window.JN);
