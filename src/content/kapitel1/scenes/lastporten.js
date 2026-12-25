// Scen 4 – Lastport 3 (tecknad 2D).
window.JN = window.JN || {}; JN.scenes = JN.scenes || {}; JN.scenes.kap1 = JN.scenes.kap1 || {};
(function (JN) {
  const D = JN.D, INK = D.INK;
  const BLD = {x0: 250, x1: 1670, y0: 170, y1: 790};
  const GATE = {x0: 762, x1: 1158, y0: 330, y1: 790};
  const PROP = {x: 470, y: 540, w: 250, h: 180};
  const SCAN = {x: 1300, y0: 690, y1: 800};
  const HORN = [600, 300];

  function doors(c, k) {
    const w = (GATE.x1 - GATE.x0) / 2, off = k * (w + 6);
    for (const s of [-1, 1]) {
      const x0 = s < 0 ? GATE.x0 - off : (GATE.x0 + w) + off, x1 = x0 + w;
      c.save(); c.beginPath(); c.rect(GATE.x0 - w - 10, GATE.y0, (GATE.x1 - GATE.x0) + 2 * w + 20, GATE.y1 - GATE.y0); c.clip();
      D.rect(c, x0, GATE.y0, w, GATE.y1 - GATE.y0, '#5e656e', {lw: 3});
      for (let y = GATE.y0 + 40; y < GATE.y1 - 40; y += 54) D.line(c, [[x0 + 8, y], [x1 - 8, y]], {lw: 2.5, ink: '#2a2e34'});
      D.hatch(c, D.polyPath([[x0, GATE.y0], [x1, GATE.y0], [x1, GATE.y1], [x0, GATE.y1]]), {gap: 9, alpha: .25, x0, y0: GATE.y0, x1, y1: GATE.y1});
      for (let i = 0; i < 6; i++) D.rect(c, x0 + i * w / 6, GATE.y1 - 40, w / 6, 26, i % 2 ? '#b83a24' : '#d6c34a', {lw: 1.5});
      c.restore();
    }
  }

  JN.scenes.kap1.lastporten = {
    name: 'Lastporten', seed: 303,
    walk: [[200, 806], [1720, 806], [1880, 1050], [40, 1050]],
    depth: [[806, .7], [1050, 1.05]],
    walkSpeed: 300,
    entries: {fromBangard: [240, 940, 1], default: [240, 940, 1]},
    anchors: {svea: [HORN[0] + 40, HORN[1] + 110]},
    ambience: {wind: .14, hum: .03},
    snow: {count: 260},

    paint(c) {
      D.sky(c, {horizon: 790, glowX: 960, glowColor: 'rgba(255,140,60,.5)'});
      // Kupolens krökning bakom byggnaden
      c.save(); c.beginPath(); c.ellipse(960, 820, 1300, 720, 0, Math.PI, 0); c.closePath(); c.fillStyle = D.vgrad(c, 100, 800, [[0, '#262e3c'], [1, '#1a202b']]); c.fill(); c.clip();
      for (let i = 0; i < 1400; i++) { const x = D.rr(-300, 2200), y = D.rr(90, 800); if (D.rnd() > .35 + .5 * (y / 800)) continue; c.fillStyle = `rgba(255,${170 + D.rnd() * 60 | 0},90,${D.rr(.4, 1)})`; c.fillRect(x, y, D.rr(3, 6), D.rr(2, 5)); }
      for (let k = -9; k <= 9; k++) { const a = k / 9.5 * Math.PI / 2; c.beginPath(); c.ellipse(960, 820, Math.abs(Math.sin(a)) * 1300, 720, 0, Math.PI, 0); c.strokeStyle = 'rgba(10,12,18,.85)'; c.lineWidth = 4; c.stroke(); }
      for (const f of [.3, .55, .78]) { const yy = 820 - 720 * Math.sin(f * Math.PI / 2), hw = 1300 * Math.cos(f * Math.PI / 2); D.curve(c, [960 - hw, yy], [960, yy + 26], [960 + hw, yy], {lw: 4, ink: 'rgba(10,12,18,.85)'}); }
      c.restore();
      c.beginPath(); c.ellipse(960, 820, 1300, 720, 0, Math.PI, 0); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
      // mark
      c.fillStyle = D.vgrad(c, 790, 1080, [[0, '#8796ad'], [1, '#c4cedb']]); c.fillRect(0, 790, 1920, 290);
      // portbyggnaden
      D.rect(c, BLD.x0, BLD.y0, BLD.x1 - BLD.x0, BLD.y1 - BLD.y0, '#545a63', {lw: 3.5});
      D.hatch(c, D.polyPath([[BLD.x0, BLD.y0], [BLD.x1, BLD.y0], [BLD.x1, BLD.y1], [BLD.x0, BLD.y1]]), {gap: 12, alpha: .18, x0: BLD.x0, y0: BLD.y0, x1: BLD.x1, y1: BLD.y1});
      for (const x of [BLD.x0 + 20, 700, 1220, BLD.x1 - 60]) { D.rect(c, x, BLD.y0, 40, BLD.y1 - BLD.y0, '#3f444c', {lw: 2.5}); }
      for (let i = 0; i < 40; i++) { const x = D.rr(BLD.x0, BLD.x1); if (x > GATE.x0 - 30 && x < GATE.x1 + 30) continue; D.line(c, [[x, BLD.y0 + D.rr(10, 60)], [x + D.rr(-4, 4), BLD.y0 + D.rr(120, 420)]], {lw: D.rr(2, 6), ink: 'rgba(20,22,28,.22)'}); }
      D.blob(c, [[BLD.x0 - 20, BLD.y0 + 4], [BLD.x0 + 300, BLD.y0 - 16], [960, BLD.y0 - 10], [BLD.x1 + 20, BLD.y0 + 4], [BLD.x1 + 10, BLD.y0 + 14], [BLD.x0, BLD.y0 + 14]], '#dbe3ec', {lw: 2.5});
      // portöppningens insida (syns när porten öppnas)
      D.rect(c, GATE.x0, GATE.y0, GATE.x1 - GATE.x0, GATE.y1 - GATE.y0, '#ffbf7a', {lw: 3});
      for (let i = 0; i < 8; i++) D.rect(c, GATE.x0 + 30 + i * 46, GATE.y0 + 220 + (i % 3) * 30, 30, 200, '#e8a060', {ink: null, alpha: .6});
      D.rect(c, GATE.x0 - 26, GATE.y0 - 26, GATE.x1 - GATE.x0 + 52, 26, '#3a3f46', {lw: 3});
      // stor skylt
      D.rect(c, 750, 205, 420, 92, '#1f2a36', {lw: 3});
      c.fillStyle = '#ffd28f'; c.font = 'bold 40px Helvetica, Arial'; c.textAlign = 'center'; c.fillText('KUPOLEN', 960, 245); c.font = 'bold 26px Helvetica, Arial'; c.fillText('LASTPORT 3', 960, 282); c.textAlign = 'left';
      D.glow(c, 960, 250, 260, 'rgba(255,190,110,.35)');
      // propagandaskylt med klotter
      D.sign(c, PROP.x, PROP.y, PROP.w, PROP.h, ['TRYGGT.', 'VARMT.', 'TILLSAMMANS.'], {bg: '#c9d6e0', fg: '#1d3550', font: 'bold 30px Helvetica'});
      c.save(); c.translate(PROP.x - 10, PROP.y + 76); c.rotate(-.07); c.fillStyle = '#c0281c'; c.font = 'italic bold 24px "Comic Sans MS", "Marker Felt", cursive'; c.textAlign = 'center'; c.fillText('tills malmen tar slut', 0, 0); c.restore();
      // SVEA-högtalare
      D.poly(c, [[HORN[0] - 40, HORN[1] - 30], [HORN[0] + 20, HORN[1] - 12], [HORN[0] + 20, HORN[1] + 12], [HORN[0] - 40, HORN[1] + 30]], '#bfc6cf', {lw: 3});
      D.rect(c, HORN[0] + 20, HORN[1] - 10, 26, 20, '#22262d', {lw: 2.5});
      // strålkastare
      for (const x of [380, 1540]) { D.rect(c, x - 24, BLD.y0 + 10, 48, 26, '#2a2e36', {lw: 2.5}); D.glow(c, x, BLD.y0 + 40, 120, 'rgba(255,214,160,.6)'); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .07; c.fillStyle = '#ffe0b0'; c.beginPath(); c.moveTo(x - 20, BLD.y0 + 36); c.lineTo(x - 260 * Math.sign(x - 960), 1080); c.lineTo(x + 260 * Math.sign(960 - x) * -1 + (x < 960 ? 360 : -360), 1080); c.closePath(); c.fill(); c.restore(); }
      // spåret in genom porten
      for (let i = 0; i < 18; i++) { const t = i / 17, y = 1080 - (1080 - 795) * (1 - Math.pow(1 - t, 1.6)), hw = D.lerp(250, 120, t); D.rect(c, 960 - hw, y - 6 * (1 - t) - 3, hw * 2, 8 * (1 - t) + 4, '#2e2722', {lw: 1.5}); }
      for (const s of [-1, 1]) { D.line(c, [[960 + s * 170, 1080], [960 + s * 80, 795]], {lw: 8, ink: '#15181e'}); D.line(c, [[960 + s * 170, 1077], [960 + s * 80, 793]], {lw: 2.5, ink: '#8a8f98'}); }
      // kortläsare
      D.rect(c, SCAN.x - 22, SCAN.y0, 44, SCAN.y1 - SCAN.y0, '#2a2f36', {lw: 3});
      D.rect(c, SCAN.x - 16, SCAN.y0 + 12, 32, 22, '#9fd8ff', {lw: 2}); D.rect(c, SCAN.x - 12, SCAN.y0 + 46, 24, 6, '#ffb46a', {lw: 1.5});
      // vägvisare tillbaka
      D.rect(c, 96, 820, 8, 110, '#3a2a20', {lw: 2}); D.sign(c, 100, 830, 150, 34, ['←  BANGÅRDEN'], {font: 'bold 15px Helvetica', rot: .03, lw: 2.5});
      // gatlykta till höger
      D.poly(c, [[1736, 806], [1739, 420], [1745, 420], [1748, 806]], '#22262d', {lw: 2.5}); D.poly(c, [[1742, 420], [1682, 410], [1680, 420], [1742, 430]], '#22262d', {lw: 2});
      D.glow(c, 1690, 424, 130, 'rgba(255,160,70,.75)'); D.pool(c, 1660, 830, 260, 50, 'rgba(255,160,70,.9)', .45);
      D.pool(c, 960, 840, 420, 70, 'rgba(255,180,110,.9)', .3);
    },

    under(c, t, g, ctx) {
      const k = ctx.doorK ?? (g.flag('portOppen') ? 1 : 0);
      if (k > 0) D.glow(c, 960, 600, 360 * k + 60, 'rgba(255,170,90,.6)');
      doors(c, k);
      D.glow(c, SCAN.x, SCAN.y0 - 6, 18, k > 0 ? 'rgba(60,255,110,1)' : 'rgba(255,40,30,1)');
      if (g.speaking?.id === 'svea') D.glow(c, HORN[0] - 40, HORN[1], 40 + Math.random() * 20, 'rgba(120,180,255,.8)');
      // drönare
      const dx = 1100 + Math.sin(t * .4) * 260, dy = 420 + Math.sin(t * .9) * 18; ctx.drone = [dx, dy];
      c.save(); c.translate(dx, dy); D.poly(c, [[-24, 0], [24, 0], [16, 10], [-16, 10]], '#1c2028', {lw: 2}); for (const s of [-1, 1]) { D.line(c, [[s * 20, 0], [s * 36, -8]], {lw: 2}); D.ellipse(c, s * 38, -10, 14, 3, 'rgba(160,170,190,.35)', {lw: 1}); } c.restore();
      D.glow(c, dx, dy + 10, 20, 'rgba(255,40,30,.9)');
    },

    async onEnter(g) {
      if (!g.flag('portIntro')) {
        g.setFlag('portIntro');
        await g.lines([['elin', 'Lastport 3. Här åker malmen in i Kupolen. Eller ut. Det är oklart åt vilket håll en gruva går när man tänker efter.'], ['svea', 'Hej! Välkommen till Lastport 3. Kom ihåg att le. Du är på bild.']]);
      }
    },

    hotspots: {
      port: {name: 'Lastport', walk: [960, 830], face: 'back', area: [[GATE.x0, GATE.y0], [GATE.x1, GATE.y0], [GATE.x1, GATE.y1], [GATE.x0, GATE.y1]],
        look: 'Tolv meter stål. Den öppnas för tåg och för folk med malmkort. Jag är varken eller.',
        use: async g => { await g.say('elin', 'Jag knackar.'); g.sound.clank(); await g.wait(400); await g.say('elin', 'Det ekar i ungefär en vecka.'); },
        items: {jarnstang: 'Jag har en järnstång. Porten har tolv meter stål. Jag tror inte att det blir en jämn match.', malmkort: 'Porten har ingen kortläsare. Kortläsaren har en kortläsare. Den står där borta.'}},
      propaganda: {name: 'Propagandaskylt', walk: false, area: [[PROP.x - PROP.w / 2, PROP.y - PROP.h / 2], [PROP.x + PROP.w / 2, PROP.y - PROP.h / 2], [PROP.x + PROP.w / 2, PROP.y + PROP.h / 2], [PROP.x - PROP.w / 2, PROP.y + PROP.h / 2]],
        look: g => g.lines([['elin', '"Tryggt. Varmt. Tillsammans."'], ['elin', 'Och under, med röd sprayfärg: "tills malmen tar slut". Någon här inne tycker som jag.']]),
        use: 'Jag tar inte bort klottret. Det är det ärligaste i hela Kiruna.'},
      hogtalare: {name: 'SVEA:s högtalare', walk: [640, 830], face: 'back', area: [[HORN[0] - 50, HORN[1] - 40], [HORN[0] + 56, HORN[1] - 40], [HORN[0] + 56, HORN[1] + 40], [HORN[0] - 50, HORN[1] + 40]],
        look: 'SVEA:s högtalare. Den ser vänlig ut. Det är det som är det otäcka.',
        use: g => g.dialog('hogtalare'),
        items: {
          korsordstidning: g => g.lines([['elin', 'Fyra bokstäver. Den som ser allt.'], ['svea', 'SVEA! Det är ju jag! Vad roligt. Jag ser verkligen allt.'], ['svea', 'Till exempel ser jag att du har Bengt-Görans korsordstidning.'], ['elin', 'Jag hittade den.'], ['svea', 'Det tror jag på! Jag tror på alla. Det är effektivare så.']]),
          radio: g => g.say('gunnar', 'Ska jag prata med henne? Vi har en historia. Den är ensidig, men lång.'),
        }},
      dronare: {name: 'Drönare', walk: false, area: (g, ctx) => { const [x, y] = ctx.drone || [1100, 420]; return [[x - 50, y - 26], [x + 50, y - 26], [x + 50, y + 26], [x - 50, y + 26]]; },
        look: 'Den följer mig med kameran. Jag följer den med blicken. Vi är två om det här.', use: 'Den svävar för högt. Och den har säkert en reservdrönare.'},
      tillbaka: {name: 'Tillbaka till bangården', exit: true, walk: [210, 900], face: 'left', area: [[20, 800], [180, 800], [180, 930], [20, 930]],
        look: 'Tillbaka mot bangården, vaktkuren och Bengt-Görans korsord.', use: g => g.goto('bangarden', 'fromPort')},
      skanner: {name: 'Kortläsare', walk: [1236, 830], face: 'right', area: [[SCAN.x - 30, SCAN.y0 - 20], [SCAN.x + 30, SCAN.y0 - 20], [SCAN.x + 30, SCAN.y1], [SCAN.x - 30, SCAN.y1]],
        look: 'En kortläsare. Den har en liten skylt: "Le! Du är på bild."',
        use: async g => { g.sound.beep(false); await g.say('svea', 'Hej! Jag ser att du inte har något malmkort. Det är helt okej. Det är bara olagligt.'); },
        items: {
          jarnstang: g => g.lines([['elin', 'Jag skulle kunna bända upp den.'], ['svea', 'Det skulle jag inte rekommendera. Jag har din bild nu. Fin mössa, förresten.']]),
          korsordstidning: g => g.say('svea', 'Det där är en korsordstidning. Den har ingen behörighet. Men den har fyrtio rutor med ordet "nej" i.'),
          malmkort: async (g, ctx) => {
            g.player.pose = 'reach'; g.sound.beep(true); await g.wait(400); g.player.pose = null;
            await g.lines([
              ['svea', 'Välkommen, Bengt-Göran Lahti.'],
              ['svea', 'Du har krympt sedan i morse. Och bytt mössa. Och tappat mustaschen.'],
              ['svea', '...'],
              ['svea', 'Det är helt okej! Vi bejakar personlig utveckling. Bronsnivå godkänd.'],
            ]);
            g.sound.rumble(3);
            for (let i = 0; i <= 50; i++) { ctx.doorK = (1 - Math.cos(i / 50 * Math.PI)) / 2; await g.wait(40); }
            g.setFlag('portOppen');
            await g.lines([
              ['gunnar', 'Hon gick på det.'], ['elin', 'Hon gick på det lite för lätt.'],
              ['gunnar', 'En maskin som bara vill att siffrorna ska stämma. Den ser det den vill se.'],
              ['elin', 'Precis som malmen i vagnen. Målad slagg och hundrafyra procent.'],
              ['elin', 'Kom, Gunnar. Pappa väntar. Han vet bara inte om det.'],
            ]);
            await g.walkTo(960, 812);
            const p = g.player; await g.moveObject(p, 960, 790, 160);
            for (let i = 10; i >= 0; i--) { p.alpha = i / 10; await g.wait(50); }
            p.alpha = 1; g.setGlobal('elin.iKupolen');
            await g.goto('lastkajen', 'fromPort');
          },
        }},
    },
  };
})(window.JN);
