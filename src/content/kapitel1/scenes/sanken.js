// Scen 7 – Sänkan: gamla Kiruna som sjunkit under Kupolens golv. Tjälens gömställe.
window.JN = window.JN || {}; JN.scenes = JN.scenes || {}; JN.scenes.kap1 = JN.scenes.kap1 || {};
(function (JN) {
  const D = JN.D, INK = D.INK;
  const HOUSE = [[120, 300], [560, 250], [600, 770], [150, 800]];
  const BENCH = {x0: 1300, x1: 1620, y: 700};
  const WRITER = {x0: 1340, x1: 1460, y0: 610, y1: 700};
  const SENDER = {x0: 1500, x1: 1600, y0: 520, y1: 700};
  const BARREL = {x: 860, y: 760};
  const STAIRS = [[1700, 120], [1920, 80], [1920, 1000], [1700, 860]];
  const CRACK = [[700, 0], [1060, 0], [960, 60], [800, 70]];

  JN.scenes.kap1.sanken = {
    name: 'Sänkan', seed: 707,
    walk: [[640, 786], [1690, 786], [1880, 1050], [60, 1050], [60, 900], [640, 840]],
    depth: [[786, .8], [1050, 1.1]],
    walkSpeed: 280,
    entries: {fromTorget: [1650, 860, -1], default: [1650, 860, -1]},
    ambience: {wind: .04, hum: .01},
    actors: {siri: {design: 'siri', x: 1240, y: 800, facing: 1, view: 'side'}},

    paint(c) {
      // grottan under golvet: betongtak, rör och en spricka med ljus från torget
      c.fillStyle = D.vgrad(c, 0, 800, [[0, '#14110f'], [1, '#2a221c']]); c.fillRect(0, 0, 1920, 800);
      D.rect(c, 0, 0, 1920, 110, '#3a3632', {lw: 3});
      for (let x = 0; x < 1920; x += 240) D.rect(c, x, 100, 40, 40, '#2e2a26', {lw: 2});
      for (const y of [150, 178]) D.line(c, [[0, y], [1920, y + 20]], {lw: 12, ink: '#1a1714'});
      for (const y of [150, 178]) D.line(c, [[0, y - 3], [1920, y + 17]], {lw: 3, ink: 'rgba(160,120,80,.4)'});
      D.poly(c, CRACK, '#b8dcf4', {lw: 3});
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .12; c.fillStyle = '#cfe8ff'; c.beginPath(); c.moveTo(760, 60); c.lineTo(1000, 50); c.lineTo(1200, 800); c.lineTo(620, 800); c.closePath(); c.fill(); c.restore();
      // bakväggen: berg och grus
      for (let i = 0; i < 60; i++) { const x = D.rr(0, 1920), y = D.rr(200, 700), r = D.rr(20, 60); D.blob(c, [[x - r, y], [x - r * .3, y - r * .6], [x + r * .5, y - r * .5], [x + r, y + r * .2], [x, y + r * .5]], ['#2e2620', '#342b24', '#28211b'][i % 3], {lw: 1.5, ink: 'rgba(10,8,6,.6)'}); }
      // det gamla röda huset, snett och halvt nedsjunket
      D.poly(c, HOUSE, '#8e2e22', {lw: 3.5});
      for (let k = 1; k < 14; k++) { const t = k / 14; D.line(c, [[D.lerp(120, 560, t), D.lerp(300, 250, t)], [D.lerp(150, 600, t), D.lerp(800, 770, t)]], {lw: 1.4, ink: 'rgba(40,10,6,.5)'}); }
      D.poly(c, [[90, 310], [330, 120], [590, 246], [560, 262], [330, 150], [120, 318]], '#2a2420', {lw: 3});
      D.rect(c, 200, 420, 120, 140, '#e8e2d2', {lw: 3}); D.rect(c, 214, 434, 92, 112, '#ffcf7a', {lw: 2}); D.line(c, [[260, 434], [260, 546]], {lw: 2.5}); D.line(c, [[214, 490], [306, 490]], {lw: 2.5});
      D.rect(c, 400, 410, 120, 140, '#e8e2d2', {lw: 3}); D.rect(c, 414, 424, 92, 112, '#2a2622', {lw: 2});
      D.glow(c, 260, 490, 140, 'rgba(255,190,110,.5)');
      D.blob(c, [[100, 820], [260, 700], [520, 690], [700, 800]], '#3a3028', {lw: 2.5});
      // gammal gatuskylt
      D.line(c, [[640, 790], [610, 520]], {lw: 6, ink: '#1a1a1a'});
      c.save(); c.translate(612, 530); c.rotate(-.12); D.rect(c, -10, -18, 170, 36, '#2a4a8a', {lw: 3}); c.fillStyle = '#f2f2f2'; c.font = 'bold 18px Helvetica'; c.fillText('GRUVVÄGEN', 6, 6); c.restore();
      // Tjälens banderoll
      D.poly(c, [[860, 260], [1240, 250], [1230, 360], [870, 372]], '#e6e0d0', {lw: 3});
      c.save(); c.translate(940, 312); for (let k = 0; k < 3; k++) { c.rotate(Math.PI / 3); D.line(c, [[-30, 0], [30, 0]], {lw: 4, ink: '#2a6aa0'}); D.line(c, [[18, 0], [26, -8]], {lw: 3, ink: '#2a6aa0'}); D.line(c, [[18, 0], [26, 8]], {lw: 3, ink: '#2a6aa0'}); } c.restore();
      c.fillStyle = '#1a2a3a'; c.font = 'bold 54px Helvetica'; c.fillText('TJÄLEN', 990, 332);
      // ljusslinga
      D.curve(c, [600, 220], [900, 300], [1680, 210], {lw: 1.5});
      for (let i = 0; i <= 18; i++) { const t = i / 18, x = (1 - t) * (1 - t) * 600 + 2 * (1 - t) * t * 900 + t * t * 1680, y = (1 - t) * (1 - t) * 220 + 2 * (1 - t) * t * 300 + t * t * 210; D.glow(c, x, y + 6, 14, i % 2 ? 'rgba(255,200,120,.9)' : 'rgba(255,140,90,.9)'); }
      // arbetsbänk med kortskrivare och sändare
      D.rect(c, BENCH.x0, BENCH.y, BENCH.x1 - BENCH.x0, 20, '#6a5034', {lw: 3});
      for (const x of [BENCH.x0 + 14, BENCH.x1 - 24]) D.rect(c, x, BENCH.y + 20, 12, 80, '#3a2c20', {lw: 2});
      D.rect(c, WRITER.x0, WRITER.y0, WRITER.x1 - WRITER.x0, WRITER.y1 - WRITER.y0, '#4a5058', {lw: 3}); D.rect(c, WRITER.x0 + 16, WRITER.y0 + 18, 60, 8, '#0e0e10', {lw: 1.5});
      D.rect(c, SENDER.x0, SENDER.y0, SENDER.x1 - SENDER.x0, SENDER.y1 - SENDER.y0, '#3a3a34', {lw: 3});
      for (let k = 0; k < 4; k++) { D.ellipse(c, SENDER.x0 + 24 + (k % 2) * 50, SENDER.y0 + 40 + Math.floor(k / 2) * 50, 12, 12, '#1e1e1a', {lw: 2}); }
      D.line(c, [[SENDER.x1 - 20, SENDER.y0], [990, 40]], {lw: 2});
      D.rect(c, SENDER.x0 - 70, BENCH.y - 50, 44, 50, '#cfc6b0', {lw: 2});   // mikrofon
      D.ellipse(c, SENDER.x0 - 48, BENCH.y - 60, 10, 14, '#2a2a2a', {lw: 2});
      // trappan upp
      D.poly(c, STAIRS, '#24201c', {lw: 3});
      for (let k = 0; k < 10; k++) { const t = k / 10; D.line(c, [[1700 + 20 * t, 860 - 700 * t], [1920, 980 - 860 * t]], {lw: 3, ink: '#4a4038'}); }
      D.glow(c, 1840, 120, 200, 'rgba(200,230,255,.35)');
      // golv av grus och gamla gatstenar
      c.fillStyle = D.vgrad(c, 780, 1080, [[0, '#3a322a'], [1, '#544838']]); c.fillRect(0, 780, 1920, 300);
      for (let i = 0; i < 140; i++) { const x = D.rr(0, 1920), y = D.rr(800, 1070); D.ellipse(c, x, y, D.rr(10, 22), D.rr(5, 9), ['#4a4034', '#5a4e40'][i % 2], {lw: 1.2, ink: 'rgba(20,16,12,.6)'}); }
    },

    layers: [
      {y: BARREL.y, draw: (c, t) => {
        D.rect(c, BARREL.x - 44, BARREL.y - 110, 88, 110, '#3a3e44', {lw: 3}); for (const y of [-80, -30]) D.line(c, [[BARREL.x - 44, BARREL.y + y], [BARREL.x + 44, BARREL.y + y]], {lw: 3});
        for (let k = 0; k < 5; k++) { const ph = t * 6 + k * 1.7, h = 50 + Math.sin(ph) * 18, x = BARREL.x - 30 + k * 15; D.poly(c, [[x - 12, BARREL.y - 108], [x + Math.sin(ph) * 4, BARREL.y - 108 - h], [x + 12, BARREL.y - 108]], k % 2 ? '#ffb040' : '#ff7a2a', {lw: 1.5}); }
        D.glow(c, BARREL.x, BARREL.y - 150, 260 + Math.sin(t * 9) * 20, 'rgba(255,140,60,.55)'); D.pool(c, BARREL.x, BARREL.y + 20, 320, 60, 'rgba(255,140,60,.9)', .35);
      }},
    ],

    under(c, t, g) {
      const blink = Math.sin(t * 5) > 0;
      D.glow(c, WRITER.x1 - 22, WRITER.y0 + 22, 14, g.flag('silver') ? 'rgba(60,255,110,1)' : blink ? 'rgba(255,190,60,1)' : 'rgba(80,60,20,.6)');
      D.glow(c, SENDER.x0 + 50, SENDER.y0 - 10, 18, Math.sin(t * 2) > -.3 ? 'rgba(255,40,30,1)' : 'rgba(80,20,10,.5)');
    },

    async onEnter(g) {
      if (!g.flag('sankenIntro')) {
        g.setFlag('sankenIntro');
        const s = g.ctx.actors.siri; s.facing = 1;
        await g.lines([
          ['elin', 'Det gamla Kiruna. Det sjönk inte bort. Det hamnade bara under golvet.'],
          ['siri', 'Stopp där. Långsamt. Vem skickade dig?'],
          ['elin', 'Ingen. En radio.'],
          ['gunnar', 'Hej Siri. Gunnar. Folkradion.'],
          ['siri', 'Gunnar? Jag trodde att de stängde av dig 2040.'],
          ['gunnar', 'De försökte. Jag är envis. Och batteridriven.'],
        ]);
      }
    },

    hotspots: {
      spricka: {name: 'Spricka i taket', walk: false, area: [[680, 0], [1080, 0], [1080, 90], [680, 90]],
        look: 'Ljuset från torgets falska himmel sipprar ner genom en spricka i golvet. Härifrån ser den ut precis som vad den är: en lampa.', use: 'Jag når inte. Och jag vill inte råka trilla upp på torget igen.'},
      banderoll: {name: 'Banderoll', walk: false, area: [[860, 250], [1240, 250], [1240, 372], [860, 372]],
        look: '"Tjälen." Tjälen är frosten i marken som lyfter upp allt som byggts slarvigt. Bra namn för en motståndsrörelse.', use: 'Den sitter bra där den sitter.'},
      huset: {name: 'Gammalt hus', walk: [700, 860], face: 'left', area: HOUSE,
        look: 'Ett rött trähus med vita knutar. Det här var någons kök en gång. Nu är det någons tak.',
        use: g => g.lines([['elin', 'Jag tittar in genom fönstret.'], ['elin', 'En kaffekopp på bordet. En almanacka från 2037. Någon flyttade härifrån väldigt snabbt.']])},
      eldtunna: {name: 'Eldtunna', walk: [1000, 830], face: 'left', area: [[BARREL.x - 50, BARREL.y - 190], [BARREL.x + 50, BARREL.y - 190], [BARREL.x + 50, BARREL.y], [BARREL.x - 50, BARREL.y]],
        look: 'En tunna med eld. Den enda värmen här nere som inte kommer från SVEA.', use: 'Jag värmer händerna. Det är första gången på hela natten som jag gör något för min egen skull.',
        items: {korsordstidning: async g => { await g.say('elin', 'Jag kunde elda upp den.'); await g.say('gunnar', 'Bengt-Göran skulle aldrig förlåta dig. Han har fyrtio till, men ändå.'); }}},
      kortskrivare: {name: 'Kortskrivare', walk: [1400, 800], face: 'back', area: [[WRITER.x0, WRITER.y0], [WRITER.x1, WRITER.y0], [WRITER.x1, WRITER.y1], [WRITER.x0, WRITER.y1]],
        look: 'En hembyggd maskin med en springa för malmkort. Lysdioden blinkar otåligt.',
        use: g => g.say('siri', 'Rör inte den. Den är min. Och den biter.'),
        items: {malmkort: g => g.say('siri', 'Händerna bort från maskinen. Jag skriver om kort. Inte du. Och inte gratis.')}},
      sandare: {name: 'Piratsändare', walk: [1520, 800], face: 'back', area: [[SENDER.x0 - 80, SENDER.y0], [SENDER.x1, SENDER.y0], [SENDER.x1, SENDER.y1], [SENDER.x0 - 80, SENDER.y1]],
        look: 'Tjälens sändare. Antennen går upp genom sprickan. De sänder på 101,5 varje natt, vilket här inne betyder hela tiden.',
        use: g => g.lines([['gunnar', 'En kollega! Hej, kollega.'], ['siri', 'Den svarar inte. Den har bättre manér än du.']])},
      trappa: {name: 'Upp till torget', exit: true, walk: [1690, 860], face: 'right', area: STAIRS,
        look: 'Trappan upp mot gränden och torget.', use: g => g.goto('torget', 'fromSanken')},
      siri: {name: 'Siri Niva', actor: 'siri', walk: [1120, 820], face: 'right',
        look: 'Siri Niva. Före detta sprängare, nuvarande problem för SVEA. Hon har skyddsglasögon i pannan och misstro i blicken.',
        use: g => g.dialog('siri'),
        items: {
          goran: g => g.chapter.giveGoran(g),
          malmkort: g => g.lines([['siri', 'Ett bronskort som tillhör en Bengt-Göran. Jag kan skriva om det.'], ['siri', 'Men först vill jag veta att du inte jobbar för henne. Visa mig något som bevisar att gruvan ljuger.']]),
          radio: g => g.lines([['gunnar', 'Siri, du har fått gråa hår.'], ['siri', 'Det är damm, Gunnar. Det är damm.']]),
          korsordstidning: g => g.say('siri', 'Korsord för vakter. Svaret är alltid "nej". Vi har en hel låda med dem. Bra att elda med.'),
        }},
    },
  };
})(window.JN);
