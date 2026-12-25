// Scen 1 – Malmvagnen (tecknad 2D, genomskuren vagn sedd från sidan).
window.JN = window.JN || {}; JN.scenes = JN.scenes || {}; JN.scenes.kap1 = JN.scenes.kap1 || {};
(function (JN) {
  const D = JN.D, INK = D.INK;
  const WALL = {x0: 150, x1: 1770, y0: 240, y1: 760};
  const FLOOR = [[150, 760], [1770, 760], [1805, 884], [115, 884]];
  const HATCH = [[905, 792], [1105, 792], [1118, 852], [892, 852]];
  const PILE = [[150, 762], [150, 470], [240, 430], [360, 452], [470, 520], [580, 610], [690, 700], [760, 770], [720, 860], [150, 870]];
  const SIGN = {x: 1300, y: 420, w: 360, h: 84};

  JN.scenes.kap1.malmvagnen = {
    name: 'Malmvagnen', seed: 11,
    walk: [[760, 790], [1730, 790], [1760, 872], [740, 872]],
    depth: [[790, .9], [872, 1.0]],
    walkSpeed: 220,
    entries: {start: [1480, 836, -1, 'front'], default: [1300, 836, -1]},
    ambience: {wind: .16},
    snow: {count: 180, area: [0, 0, 1920, 900]},

    paint(c) {
      D.sky(c, {horizon: 760, glowX: 1500, glowColor: 'rgba(255,140,60,.35)'});
      // grannvagnar i kanterna
      for (const [x0, x1] of [[-200, 90], [1830, 2120]]) { D.rect(c, x0, 300, x1 - x0, 520, '#3a2218', {lw: 3}); D.hatch(c, D.polyPath([[x0, 300], [x1, 300], [x1, 820], [x0, 820]]), {gap: 8, alpha: .5, x0, y0: 300, x1, y1: 820}); D.rect(c, x0, 292, x1 - x0, 14, '#dbe3ec', {lw: 2}); }
      // mark och räls under
      c.fillStyle = D.vgrad(c, 880, 1080, [[0, '#7d8ca4'], [1, '#aeb9c9']]); c.fillRect(0, 880, 1920, 200);
      D.line(c, [[0, 1040], [1920, 1040]], {lw: 8, ink: '#15181e'}); D.line(c, [[0, 1036], [1920, 1036]], {lw: 2.5, ink: '#8a8f98'});
      // underrede och hjul
      D.rect(c, 170, 884, 1580, 60, '#1b1d22', {lw: 3});
      for (const x of [380, 560, 1360, 1540]) { D.ellipse(c, x, 990, 62, 62, '#22252c', {lw: 3}); D.ellipse(c, x, 990, 22, 22, '#3a3e46', {lw: 2}); }
      // bakvägg
      c.fillStyle = D.vgrad(c, WALL.y0, WALL.y1, [[0, '#7a3e26'], [1, '#4a2416']]); c.fillRect(WALL.x0, WALL.y0, WALL.x1 - WALL.x0, WALL.y1 - WALL.y0);
      for (let i = 0; i < 40; i++) { const x = D.rr(WALL.x0, WALL.x1), y = D.rr(WALL.y0 + 20, WALL.y0 + 200); D.line(c, [[x, y], [x + D.rr(-6, 6), y + D.rr(60, 240)]], {lw: D.rr(2, 6), ink: 'rgba(40,16,8,.35)'}); }
      for (let x = WALL.x0 + 110; x < WALL.x1; x += 170) {
        D.rect(c, x, WALL.y0 + 6, 26, WALL.y1 - WALL.y0 - 6, '#8a4a2c', {lw: 2.5});
        D.line(c, [[x + 20, WALL.y0 + 10], [x + 20, WALL.y1 - 4]], {lw: 3, ink: '#5a2c18'});
        for (let y = WALL.y0 + 40; y < WALL.y1; y += 60) D.ellipse(c, x + 13, y, 2.6, 2.6, '#3a1c10', {lw: 1});
      }
      D.hatch(c, D.polyPath([[WALL.x0, WALL.y0], [WALL.x1, WALL.y0], [WALL.x1, WALL.y0 + 160], [WALL.x0, WALL.y0 + 160]]), {gap: 10, alpha: .25, x0: WALL.x0, y0: WALL.y0, x1: WALL.x1, y1: WALL.y0 + 160});
      D.rect(c, WALL.x0, WALL.y0, WALL.x1 - WALL.x0, WALL.y1 - WALL.y0, null, {lw: 3});
      // skylt
      D.sign(c, SIGN.x, SIGN.y, SIGN.w, SIGN.h, ['NORDMALM AB · VAGN 0447', 'FÅR EJ BETRÄDAS AV OBEHÖRIGA'], {bg: '#cdbd92', fg: '#2a1f14', font: 'bold 18px Helvetica', rot: .015});
      // ändväggar i perspektiv
      D.poly(c, [[115, 228], [150, WALL.y0], [150, 760], [115, 884]], '#3a1c10', {lw: 3});
      D.poly(c, [[1805, 228], [1770, WALL.y0], [1770, 760], [1805, 884]], '#3a1c10', {lw: 3});
      // överkant med snö
      D.rect(c, 108, 222, 1704, 22, '#5a2c18', {lw: 3}); D.blob(c, [[104, 224], [600, 206], [1200, 210], [1816, 222], [1816, 232], [104, 232]], '#dbe3ec', {lw: 2});
      // golv
      D.poly(c, FLOOR, '#5a2c1a', {lw: 3});
      for (let i = 1; i < 5; i++) { const t = i / 5; D.line(c, [[D.lerp(150, 115, t), D.lerp(760, 884, t)], [D.lerp(1770, 1805, t), D.lerp(760, 884, t)]], {lw: 1.4, ink: 'rgba(25,10,6,.55)'}); }
      for (const [x, y, w] of [[1650, 790, 120], [1500, 860, 90], [800, 860, 70]]) D.blob(c, [[x - w / 2, y + 6], [x, y - 8], [x + w / 2, y + 6], [x, y + 10]], '#dbe3ec', {lw: 1.5});
      // malmhög av stenar
      D.poly(c, PILE, '#3b3d42', {lw: 3});
      for (let i = 0; i < 420; i++) {
        const x = D.rr(150, 760), y = D.rr(430, 870);
        if (!inside(PILE, x, y)) continue;
        const r = D.rr(10, 22), n = 6, pts = [];
        for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + D.rr(-.3, .3); pts.push([x + Math.cos(a) * r * D.rr(.7, 1.1), y + Math.sin(a) * r * D.rr(.6, .9)]); }
        D.poly(c, pts, ['#4e5156', '#5c5e62', '#45474c', '#66676a'][i % 4], {lw: 1.6});
        D.line(c, [pts[0], pts[2]], {lw: .8, ink: 'rgba(255,255,255,.12)'});
      }
      D.blob(c, [[150, 470], [240, 424], [360, 446], [450, 496], [400, 500], [250, 470], [150, 490]], '#dbe3ec', {lw: 2});
      // klippkant framtill (dockskåpsvy)
      D.rect(c, 100, 880, 1720, 18, '#14161b', {lw: 2});
      D.rect(c, 100, 214, 16, 680, '#14161b', {lw: 2}); D.rect(c, 1804, 214, 16, 680, '#14161b', {lw: 2});
      // natriumljus från bangården
      D.glow(c, 1580, 120, 420, 'rgba(255,150,70,.35)');
    },

    under(c, t, g) {
      // bottenluckan
      const open = g.flag('luckaOppen');
      D.poly(c, HATCH, open ? '#9fb0c6' : '#7a4428', {lw: 3});
      if (open) {
        D.poly(c, [[HATCH[0][0] + 10, HATCH[0][1] + 8], [HATCH[1][0] - 10, HATCH[1][1] + 8], [HATCH[2][0] - 14, HATCH[2][1] - 4], [HATCH[3][0] + 14, HATCH[3][1] - 4]], '#c9d3df', {lw: 1.5});
        D.poly(c, [[905, 792], [1105, 792], [1110, 700], [910, 704]], '#8a4a2c', {lw: 3});
        D.hatch(c, D.polyPath([[905, 792], [1105, 792], [1110, 700], [910, 704]]), {gap: 8, alpha: .4, x0: 900, y0: 690, x1: 1120, y1: 800});
      } else {
        for (let i = 1; i < 4; i++) D.line(c, [[D.lerp(905, 892, i / 4), D.lerp(792, 852, i / 4)], [D.lerp(1105, 1118, i / 4), D.lerp(792, 852, i / 4)]], {lw: 1.2, ink: 'rgba(25,10,6,.6)'});
        D.rect(c, 1060, 826, 30, 12, '#2a2c32', {lw: 1.5});
      }
      // järnstången i högen
      if (!g.flag('harStang')) { D.limb(c, [650, 742], [790, 680], 9, 8, '#6a3a22', {lw: 2.2}); D.line(c, [[700, 716], [760, 690]], {lw: 1.2, ink: '#a8603a'}); }
      // kameran blinkar
      D.rect(c, 168, 246, 54, 30, '#1c1f25', {lw: 2.5}); D.rect(c, 210, 252, 18, 18, '#2a2e36', {lw: 2});
      if (Math.sin(t * 3) > 0) D.glow(c, 222, 260, 24, 'rgba(255,40,30,1)');
    },

    async onEnter(g, entry) {
      if (entry === 'start') {
        await g.wait(500);
        await g.lines([
          ['elin', 'Aj.'],
          ['elin', 'Jag minns drönare. Och en vänlig röst som sa "tack för ditt samarbete". Jag samarbetade inte.'],
          ['elin', 'Och nu står jag i en malmvagn. Det här är inte min bästa vecka.'],
        ]);
        g.player.view = 'side';
      }
    },

    hotspots: {
      himmel: {name: 'Norrsken', walk: false, area: [[0, 0], [1920, 0], [1920, 205], [0, 205]],
        look: 'Norrsken. Det enda här ute som fortfarande är gratis.', use: 'Jag når inte. Och Nordmalm skulle säkert ta betalt.'},
      vagg: {name: 'Vagnsvägg', walk: false, area: [[WALL.x0, WALL.y0], [WALL.x1, WALL.y0], [WALL.x1, WALL.y1], [WALL.x0, WALL.y1]],
        look: 'Fyra meter rostig plåt. Jag är skrotsamlare, inte stavhoppare.',
        use: async g => { await g.say('elin', 'Jag försöker klättra.'); await g.wait(600); await g.say('elin', 'Nej.'); },
        items: {jarnstang: 'Jag bankar på väggen. Någon någonstans bankar inte tillbaka. Jag är ensam med mitt bankande.'}},
      skylt: {name: 'Skylt', walk: false, area: [[SIGN.x - SIGN.w / 2, SIGN.y - SIGN.h / 2], [SIGN.x + SIGN.w / 2, SIGN.y - SIGN.h / 2], [SIGN.x + SIGN.w / 2, SIGN.y + SIGN.h / 2], [SIGN.x - SIGN.w / 2, SIGN.y + SIGN.h / 2]],
        look: g => g.lines([['elin', '"Nordmalm AB. Vagn 0447. Får ej beträdas av obehöriga."'], ['elin', 'Jag är definitivt obehörig. Och jag beträder den. Det känns som ett lagbrott åt båda hållen.']]),
        use: 'Jag skulle kunna ta med den som souvenir. Men vem vill minnas det här?'},
      kamera: {name: 'Kamera', walk: false, area: [[160, 238], [236, 238], [236, 284], [160, 284]],
        look: 'En kamera. Den blinkar vänligt. Det gör det värre.',
        use: async g => { await g.say('elin', 'Jag vinkar.'); await g.wait(500); await g.say('elin', 'Den vinkar inte tillbaka. Typiskt.'); },
        items: {jarnstang: 'Frestande. Men slår jag sönder den kommer någon och lagar den. Och då är vi två här.'}},
      malmhog: {name: 'Malmhög', walk: [800, 826], face: 'left', area: PILE,
        look: g => g.flag('harStang')
          ? g.lines([['elin', 'Nu när jag tittar närmare... det här är inte järnmalm. Det är slagg. Någon har målat slagg grått.'], ['elin', 'Varför skulle man göra det? Ingen förfalskar väl skräp?']])
          : g.say('elin', 'Järnmalm. Den är förvånansvärt lätt. Och det sticker ut något rostigt ur den.'),
        use: async g => {
          if (g.flag('harStang')) return g.say('elin', 'Jag har grävt klart. Mina naglar har sagt upp sig.');
          await g.say('elin', 'Om jag bara drar lite...');
          g.player.pose = 'reach'; await g.wait(400); g.player.pose = null;
          g.sound.clank(); g.setFlag('harStang'); g.give('jarnstang');
          await g.say('elin', 'En järnstång. Det finns ingen gud i det här landskapet, men det finns uppenbarligen skrot.');
        }},
      lucka: {name: 'Bottenlucka', walk: [1215, 834], face: 'left', area: [[892, 700], [1118, 700], [1118, 856], [892, 856]],
        look: g => g.flag('luckaOppen')
          ? 'Luckan är öppen. Under den: spår, snö och en mycket kort framtid som skrotsamlare om jag stannar här.'
          : 'En tömningslucka. Det är där malmen åker ut. Och snart jag, om ingen hittar mig först.',
        use: async g => {
          if (!g.flag('luckaOppen')) return g.lines([['elin', 'Den sitter fast. Spärren har frusit.'], ['elin', 'Jag skulle behöva något att bända med.']]);
          await g.say('elin', 'Det är inte högt. Det är bara mörkt, kallt och okänt. Tre av mina favoritsaker.');
          await g.walkTo(1005, 822);
          const p = g.player; p.view = 'front';
          for (let i = 0; i < 14; i++) { p.y += i * 1.6; p.alpha = 1 - i / 14; await g.wait(22); }
          p.alpha = 1; g.sound.thud();
          await g.goto('bangarden', 'fromWagon');
        },
        items: {jarnstang: async g => {
          await g.say('elin', 'Hävstångsprincipen. Arkimedes hade varit stolt. Eller i alla fall inte förvånad.');
          // bändrörelse: stången mot luckans kant, båda händerna trycker nedåt i tre tag
          const p = g.player; p.view = 'side'; p.facing = -1; p.pose = 'pry'; p.pryK = 0;
          for (let tag = 0; tag < 3; tag++) {
            for (let i = 0; i <= 12; i++) { p.pryK = i / 12; await g.wait(35); }
            g.sound.clank();
            for (let i = 12; i >= (tag < 2 ? 4 : 0); i--) { p.pryK = i / 12; await g.wait(25); }
          }
          g.sound.thud(); g.setFlag('luckaOppen'); await g.wait(250);
          p.pose = null; p.pryK = 0;
          await g.say('elin', 'Öppen. Och jag har kvar stången. Den börjar kännas som en vän.');
        }}},
    },
  };
  function inside(poly, x, y) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
})(window.JN);
