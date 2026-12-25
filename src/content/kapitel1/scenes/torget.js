// Scen 6 – Torget i Malmstaden: konstgjord dag under Kupolen.
window.JN = window.JN || {}; JN.scenes = JN.scenes || {}; JN.scenes.kap1 = JN.scenes.kap1 || {};
(function (JN) {
  const D = JN.D, INK = D.INK;
  const KIOSK = {x0: 450, x1: 770, y0: 500, y1: 770};
  const SCREEN = {x0: 850, x1: 1150, y0: 210, y1: 420};
  const LIFT = {x0: 1470, x1: 1700, y0: 440, y1: 770};
  const SCAN = {x: 1418, y0: 660, y1: 780};
  const ALLEY = [[330, 380], [440, 400], [440, 760], [330, 770]];
  const GLITCH = [1270, 70, 1400, 160];

  function block(c, x0, x1, top, mirror) {
    D.rect(c, x0, top, x1 - x0, 770 - top, '#8c8270', {lw: 3});
    for (let y = top + 40; y < 740; y += 78) for (let x = x0 + 30; x < x1 - 50; x += 86) {
      const lit = D.rnd() < .55;
      D.rect(c, x, y, 48, 44, lit ? '#ffd79a' : '#2a3040', {lw: 2.2});
      D.line(c, [[x + 24, y], [x + 24, y + 44]], {lw: 1.5});
      D.poly(c, [[x - 8, y + 50], [x + 56, y + 50], [x + 56, y + 60], [x - 8, y + 60]], '#6e6656', {lw: 2});
      if (lit && D.rnd() < .3) D.ellipse(c, x + 36, y + 40, 6, 6, '#4a7a4a', {lw: 1.2});
    }
    D.rect(c, x0 - 6, top - 14, x1 - x0 + 12, 16, '#5e584c', {lw: 2.5});
  }
  function plasticBirch(c, x, y) {
    D.poly(c, [[x - 46, y - 60], [x + 46, y - 60], [x + 38, y], [x - 38, y]], '#5e5a52', {lw: 3});
    D.limb(c, [x, y - 60], [x - 6, y - 300], 16, 10, '#e3ded2', {lw: 2.2});
    for (let k = 0; k < 4; k++) D.line(c, [[x - 6, y - 100 - k * 45], [x + 4, y - 102 - k * 45]], {lw: 3});
    for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + D.rr(-1.2, 1.2), r = D.rr(40, 80); D.blob(c, [[x - 6 + Math.cos(a) * r - 30, y - 300 + Math.sin(a) * r], [x - 6 + Math.cos(a) * r, y - 330 + Math.sin(a) * r], [x - 6 + Math.cos(a) * r + 30, y - 300 + Math.sin(a) * r], [x - 6 + Math.cos(a) * r, y - 280 + Math.sin(a) * r]], ['#7cbf5a', '#6aac4a', '#8ccc66'][k % 3], {lw: 2}); }
  }

  JN.scenes.kap1.torget = {
    name: 'Torget', seed: 606,
    walk: [[120, 782], [1820, 782], [1900, 1050], [30, 1050]],
    depth: [[782, .78], [1050, 1.08]],
    walkSpeed: 300,
    entries: {fromKaj: [140, 900, 1], fromSanken: [395, 800, 1, 'front'], default: [140, 900, 1]},
    anchors: {svea: [1000, 430], hiss: [SCAN.x, SCAN.y0 - 10]},
    ambience: {wind: 0, hum: .03},
    actors: {kalle: {design: 'kalle', x: 610, y: 756, facing: 1, view: 'front', scaleMul: .84}},

    paint(c) {
      // Kupolens insida med konstgjord dagshimmel
      c.fillStyle = D.vgrad(c, 0, 520, [[0, '#5d9ad6'], [1, '#b8dcf4']]); c.fillRect(0, 0, 1920, 520);
      D.glow(c, 1500, 120, 160, 'rgba(255,250,210,.9)'); D.ellipse(c, 1500, 120, 46, 46, '#fff6c8', {lw: 3});
      for (const [x, y, w] of [[300, 120, 180], [760, 70, 140], [1080, 160, 200]]) D.blob(c, [[x - w / 2, y + 20], [x - w / 3, y - 10], [x, y - 24], [x + w / 3, y - 12], [x + w / 2, y + 20]], '#f4f8fc', {lw: 2.5});
      // glitchad panel: verklig natt syns igenom
      D.rect(c, GLITCH[0], GLITCH[1], GLITCH[2] - GLITCH[0], GLITCH[3] - GLITCH[1], '#070b16', {lw: 3});
      for (let i = 0; i < 14; i++) { c.fillStyle = '#dfe8ff'; c.fillRect(D.rr(GLITCH[0], GLITCH[2]), D.rr(GLITCH[1], GLITCH[3]), 2, 2); }
      D.aurora(c, GLITCH[0], GLITCH[2], GLITCH[3]);
      // panelnät (Kupolens ribbor)
      for (let k = -8; k <= 8; k++) D.curve(c, [960 + k * 60, -20], [960 + k * 160, 260], [960 + k * 260, 560], {lw: 4, ink: '#3a4048'});
      for (const y of [60, 170, 300, 440]) D.curve(c, [-40, y + 40], [960, y - 30], [1960, y + 40], {lw: 4, ink: '#3a4048'});
      // husblock
      block(c, -20, 330, 250, false); block(c, 1720, 1940, 290, true);
      D.rect(c, 1150, 330, 330, 440, '#7e7666', {lw: 3}); for (let y = 360; y < 740; y += 74) for (let x = 1170; x < 1450; x += 70) D.rect(c, x, y, 40, 40, D.rnd() < .5 ? '#ffd79a' : '#2a3040', {lw: 2});
      // gränden mot Sänkan
      D.poly(c, ALLEY, '#14161c', {lw: 3});
      D.rect(c, 358, 560, 60, 196, '#3a2c22', {lw: 3}); D.ellipse(c, 408, 660, 4, 4, '#c9a060', {lw: 1.2});
      c.save(); c.translate(388, 520); D.line(c, [[-14, 0], [14, 0]], {lw: 3, ink: '#cfe8ff'}); D.line(c, [[-7, -12], [7, 12]], {lw: 3, ink: '#cfe8ff'}); D.line(c, [[-7, 12], [7, -12]], {lw: 3, ink: '#cfe8ff'}); c.restore();
      c.fillStyle = '#cfe8ff'; c.font = 'italic bold 14px "Comic Sans MS", cursive'; c.fillText('tjälen', 366, 548);
      // SVEA-skärmen på pelare
      D.rect(c, 985, SCREEN.y1, 30, 770 - SCREEN.y1, '#3a3f46', {lw: 3});
      D.rect(c, SCREEN.x0 - 12, SCREEN.y0 - 12, SCREEN.x1 - SCREEN.x0 + 24, SCREEN.y1 - SCREEN.y0 + 24, '#2a2e34', {lw: 3});
      // kiosken
      D.rect(c, KIOSK.x0, KIOSK.y0, KIOSK.x1 - KIOSK.x0, KIOSK.y1 - KIOSK.y0, '#b24a2a', {lw: 3});
      D.rect(c, KIOSK.x0 + 30, KIOSK.y0 + 70, KIOSK.x1 - KIOSK.x0 - 60, 140, '#2a2622', {lw: 3});      // luckan
      D.glow(c, (KIOSK.x0 + KIOSK.x1) / 2, KIOSK.y0 + 140, 160, 'rgba(255,200,120,.35)');
      for (let i = 0; i < 8; i++) D.poly(c, [[KIOSK.x0 - 20 + i * 45, KIOSK.y0 + 4], [KIOSK.x0 + 25 + i * 45, KIOSK.y0 + 4], [KIOSK.x0 + 25 + i * 45, KIOSK.y0 + 56], [KIOSK.x0 - 20 + i * 45, KIOSK.y0 + 56]], i % 2 ? '#f2efe6' : '#c0281c', {lw: 2});
      D.sign(c, (KIOSK.x0 + KIOSK.x1) / 2, KIOSK.y0 - 30, 300, 44, ['KORV & KONTROLL'], {bg: '#f2d24a', font: 'bold 24px Helvetica', lw: 3});
      // hiss 9
      D.rect(c, LIFT.x0 - 20, LIFT.y0 - 70, LIFT.x1 - LIFT.x0 + 40, LIFT.y1 - LIFT.y0 + 70, '#4a5058', {lw: 3});
      D.sign(c, (LIFT.x0 + LIFT.x1) / 2, LIFT.y0 - 38, 210, 42, ['HISS 9 · SILVER'], {bg: '#c9ced6', fg: '#1d2430', font: 'bold 20px Helvetica', lw: 3});
      D.rect(c, LIFT.x1 + 6, LIFT.y0 + 120, 10, 26, '#1a1e24', {lw: 1.5});
      D.rect(c, SCAN.x - 18, SCAN.y0, 36, SCAN.y1 - SCAN.y0, '#2a2f36', {lw: 3}); D.rect(c, SCAN.x - 12, SCAN.y0 + 10, 24, 18, '#c9ced6', {lw: 2});
      // torgets stenläggning
      c.fillStyle = D.vgrad(c, 770, 1080, [[0, '#8a8478'], [1, '#aaa496']]); c.fillRect(0, 770, 1920, 310);
      for (let r = 0; r < 9; r++) { const y = 780 + r * r * 4 + r * 14; D.line(c, [[0, y], [1920, y]], {lw: 1.2, ink: 'rgba(40,36,30,.35)'}); }
      for (let i = -14; i <= 14; i++) D.line(c, [[960 + i * 60, 772], [960 + i * 170, 1080]], {lw: 1.2, ink: 'rgba(40,36,30,.3)'});
      D.ellipse(c, 960, 930, 260, 52, null, {lw: 3, ink: 'rgba(40,36,30,.4)'});
      // vägvisare tillbaka
      D.rect(c, 60, 800, 8, 110, '#3a2a20', {lw: 2}); D.sign(c, 64, 808, 150, 34, ['←  LASTKAJEN'], {font: 'bold 15px Helvetica', lw: 2.5});
    },

    layers: [
      {y: 760, paint: c => { // kioskdisken framför Kalle
        D.rect(c, KIOSK.x0 + 20, KIOSK.y0 + 200, KIOSK.x1 - KIOSK.x0 - 40, 26, '#d8cfbc', {lw: 3});
        D.rect(c, KIOSK.x0, KIOSK.y0 + 226, KIOSK.x1 - KIOSK.x0, KIOSK.y1 - KIOSK.y0 - 226, '#b24a2a', {lw: 3});
        for (let i = 0; i < 3; i++) { D.ellipse(c, KIOSK.x0 + 70 + i * 40, KIOSK.y0 + 192, 16, 8, '#c86a3a', {lw: 2}); }
        D.sign(c, KIOSK.x1 - 70, KIOSK.y0 + 248, 96, 30, ['12 MP'], {bg: '#fff', font: 'bold 16px Helvetica', lw: 2});
      }},
      {y: 1000, paint: c => { plasticBirch(c, 230, 1040); plasticBirch(c, 1830, 1060); }},
    ],

    under(c, t, g, ctx) {
      // SVEA-skärmen
      const {x0, x1, y0, y1} = SCREEN;
      c.fillStyle = D.vgrad(c, y0, y1, [[0, '#1a3a66'], [1, '#2a5a8e']]); c.fillRect(x0, y0, x1 - x0, y1 - y0);
      const cx = (x0 + x1) / 2, cy = y0 + 86, talk = g.speaking?.id === 'svea';
      D.ellipse(c, cx, cy, 52, 52, '#a9cdff', {lw: 3});
      D.ellipse(c, cx - 18, cy - 10, 6, talk ? 3 + Math.random() * 4 : 7, INK, {ink: null}); D.ellipse(c, cx + 18, cy - 10, 6, 7, INK, {ink: null});
      c.beginPath(); c.arc(cx, cy + 8, 24, .2, Math.PI - .2); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
      c.fillStyle = '#e8f4ff'; c.font = 'bold 22px "Courier New", monospace'; c.textAlign = 'center';
      c.fillText('GOD MORGON!', cx, y1 - 42); c.font = 'bold 16px "Courier New", monospace'; c.fillText('KLOCKAN ÄR 14:32', cx, y1 - 18); c.textAlign = 'left';
      D.glow(c, cx, (y0 + y1) / 2, 240, 'rgba(120,180,255,.25)');
      // hissdörrar
      const k = ctx.liftK || 0, w = (LIFT.x1 - LIFT.x0) / 2;
      D.rect(c, LIFT.x0, LIFT.y0, LIFT.x1 - LIFT.x0, LIFT.y1 - LIFT.y0, '#0e1014', {lw: 3});
      if (k > 0) D.glow(c, (LIFT.x0 + LIFT.x1) / 2, LIFT.y0 + 160, 140 * k, 'rgba(160,200,255,.6)');
      for (const s of [-1, 1]) { const dx = s < 0 ? LIFT.x0 - k * w : LIFT.x0 + w + k * w; c.save(); c.beginPath(); c.rect(LIFT.x0, LIFT.y0, LIFT.x1 - LIFT.x0, LIFT.y1 - LIFT.y0); c.clip(); D.rect(c, dx, LIFT.y0, w, LIFT.y1 - LIFT.y0, '#9aa2ac', {lw: 3}); D.line(c, [[dx + 12, LIFT.y0 + 20], [dx + 12, LIFT.y1 - 20]], {lw: 1.5, ink: 'rgba(255,255,255,.4)'}); c.restore(); }
      const silver = g.flag('hissOppen');
      D.glow(c, SCAN.x, SCAN.y0 - 8, 16, silver ? 'rgba(60,255,110,1)' : 'rgba(255,40,30,1)');
      // glimt av riktig natt i himlen
      if (Math.sin(t * 7) > .93) { c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(GLITCH[0], GLITCH[1], GLITCH[2] - GLITCH[0], GLITCH[3] - GLITCH[1]); }
    },

    async onEnter(g, entry) {
      if (!g.flag('torgIntro')) {
        g.setFlag('torgIntro');
        await g.lines([
          ['elin', 'Det är... dag. Blå himmel. Sol. Det är halv tre på natten och mitt i mörkertiden.'],
          ['gunnar', 'Kupolens himmel. De avskaffade natten för några år sedan. Den var ineffektiv.'],
          ['svea', 'God morgon, medborgare! Klockan är 14:32. Det är en fantastisk dag.'],
        ]);
      }
    },

    hotspots: {
      himmel: {name: 'Kupolens himmel', walk: false, area: [[0, 0], [1920, 0], [1920, 240], [0, 240]],
        look: g => g.lines([['elin', 'En målad himmel med en sol som aldrig går ner. Någon har glömt att stänga av sommaren.'], ['elin', 'En av panelerna är trasig. Där bakom syns stjärnor. Den riktiga natten tittar in.']]),
        use: 'Jag når inte upp. Och jag vill inte vara den som släcker solen.'},
      skarm: {name: 'SVEA-skärm', walk: [1000, 800], face: 'back', area: [[SCREEN.x0 - 12, SCREEN.y0 - 12], [SCREEN.x1 + 12, SCREEN.y0 - 12], [SCREEN.x1 + 12, SCREEN.y1 + 12], [SCREEN.x0 - 12, SCREEN.y1 + 12]],
        look: 'En stor skärm med SVEA:s ansikte. Hon ler. Hon har alltid lett. Det är det enda uttryck hon fått.', use: g => g.dialog('skarm'),
        items: {goran: g => g.lines([['elin', 'Den här stenen har åkt runt på lastkajen hela dagen.'], ['svea', 'Det låter som en mycket produktiv sten! Vill du att jag registrerar den som medborgare?']])}},
      hus: {name: 'Bostadshus', walk: false, area: [[-20, 236], [330, 236], [330, 380], [-20, 380]],
        look: 'Bostadslängor från förr, flyttade hit bit för bit. Krukväxter i fönstren. Folk bor här. De verkar trivas. Det är nästan det värsta.', use: 'Jag knackar inte på hos folk klockan halv tre. Ens när det är dag.'},
      grand: {name: 'Gränd', walk: [395, 790], face: 'back', area: ALLEY,
        look: 'En smal gränd med en dörr längst in. Någon har ritat en iskristall och skrivit "tjälen".',
        use: async g => {
          if (!g.flag('vetKnack')) {
            for (let i = 0; i < 2; i++) { g.sound.tone(140, .12, 'square', .1); await g.wait(260); }
            return g.lines([['elin', 'Jag knackar.'], ['elin', 'En röst bakom dörren säger: "Fel takt."'], ['gunnar', 'Det finns alltså en rätt takt.']]);
          }
          for (const d of [180, 180, 180, 560]) { g.sound.tone(140, d === 560 ? .35 : .1, 'square', .12); await g.wait(d + 90); }
          await g.wait(400); g.sound.clank();
          await g.say('siriRadio', 'Kom in. Snabbt. Och stäng efter dig.');
          await g.goto('sanken', 'fromTorget');
        }},
      tillbaka: {name: 'Till lastkajen', exit: true, walk: [110, 900], face: 'left', area: [[0, 780], [150, 780], [150, 920], [0, 920]],
        look: 'Tillbaka mot lastkajen och bandet som går runt.', use: g => g.goto('lastkajen', 'fromTorget')},
      hiss: {name: 'Hiss 9', walk: [1470, 800], face: 'back', area: [[LIFT.x0 - 20, LIFT.y0 - 70], [LIFT.x1 + 20, LIFT.y0 - 70], [LIFT.x1 + 20, LIFT.y1], [LIFT.x0 - 20, LIFT.y1]],
        look: '"Hiss 9. Endast silvernivå." Det var hit pappa fördes, enligt loggboken.', use: g => g.say('elin', 'Den har en kortläsare bredvid. Jag är inte hiss 9-typen. Än.'),
        items: {malmkort: g => g.say('elin', 'Kortläsaren sitter till vänster om dörren.'), silverkort: g => g.say('elin', 'Kortläsaren sitter till vänster om dörren.')}},
      skanner: {name: 'Kortläsare', walk: [1390, 800], face: 'right', area: [[SCAN.x - 26, SCAN.y0 - 14], [SCAN.x + 26, SCAN.y0 - 14], [SCAN.x + 26, SCAN.y1], [SCAN.x - 26, SCAN.y1]],
        look: 'En kortläsare med en liten silvrig skylt. Det glänser lite extra om den.',
        use: async g => { g.sound.beep(false); await g.say('sveaHiss', 'Hiss nio kräver silvernivå. Hej förresten!'); },
        items: {
          malmkort: async g => { g.player.pose = 'reach'; g.sound.beep(false); await g.wait(300); g.player.pose = null; await g.lines([['sveaHiss', 'Hiss nio kräver silvernivå. Du har brons. Brons är också fint! Det är bara inte silver.']]); },
          silverkort: async (g, ctx) => {
            g.player.pose = 'reach'; g.sound.beep(true); await g.wait(300); g.player.pose = null;
            await g.lines([
              ['sveaHiss', 'Välkommen, Bengt-Göran Lahti. Du har blivit befordrad till silvernivå! Grattis.'],
              ['sveaHiss', 'Det visste du inte om. Det gjorde inte jag heller. Men det står här, så det är sant.'],
            ]);
            g.setFlag('hissOppen'); g.sound.chime();
            for (let i = 0; i <= 30; i++) { ctx.liftK = i / 30; await g.wait(35); }
            await g.lines([['gunnar', 'Djupet. Min mottagning kommer att bli dålig. Jag säger det nu, ifall jag inte kan säga något sen.'], ['elin', 'Då får du lyssna i stället. Det har du ändå inte gjort på elva år.']]);
            await g.walkTo((LIFT.x0 + LIFT.x1) / 2, 790);
            const p = g.player; p.view = 'back';
            await g.moveObject(p, (LIFT.x0 + LIFT.x1) / 2, 776, 140); p.view = 'front'; await g.wait(500);
            for (let i = 30; i >= 0; i--) { ctx.liftK = i / 30; await g.wait(35); }
            p.visible = false; g.sound.rumble(4); await g.wait(1500);
            await g.endChapter({title: 'Kapitel 1 · Slut', flags: ['elin.iHiss9'], lines: [
              'Hiss 9 sjunker genom berget. Siffrorna på displayen räknar nivåer: 500, 800, 1 200. Sedan slutar de räkna.',
              'Uppe på lastkajen står ett malmband stilla för första gången på tolv år. Någon har ritat en iskristall på produktionstavlan.',
              'Långt där nere ställer en mätare fortfarande frågor till maskinerna. Snart får han svar.',
              '<b>Kapitel 2</b> · En annan stad. En annan röst. Samma natt.',
            ]});
          },
          goran: g => g.say('sveaHiss', 'Det där är en sten. Stenar har ingen behörighet. Än.'),
        }},
      kalle: {name: 'Kalle', actor: 'kalle', walk: [820, 820], face: 'left',
        look: 'Korvkioskens ägare. Han har förkläde, flint och samma leende som SVEA-skärmen. Fast hans ser äkta ut.',
        use: g => g.dialog('kalle'),
        items: {
          goran: g => g.lines([['kalle', 'En sten? Jag tar inte stenar som betalning. Inte sedan förra gången.'], ['elin', 'Vad hände förra gången?'], ['kalle', 'Det var också en sten.']]),
          malmkort: g => g.lines([['kalle', 'Bengt-Göran! Du har krympt. Det är luften här inne. Den är torr.']]),
          korsordstidning: g => g.lines([['kalle', 'Korsord för vakter! Alla svar är "nej", va? Jag löste den på fem minuter.']]),
        }},
    },
  };
})(window.JN);
