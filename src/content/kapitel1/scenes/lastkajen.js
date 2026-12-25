// Scen 5 – Lastkajen innanför porten: ett malmband som går i cirkel.
window.JN = window.JN || {}; JN.scenes = JN.scenes || {}; JN.scenes.kap1 = JN.scenes.kap1 || {};
(function (JN) {
  const D = JN.D, INK = D.INK;
  const BELT = {x0: 250, x1: 1700, y: 600, h: 34};
  const BOARD = {x0: 330, x1: 760, y0: 150, y1: 262};
  const GEAR = {x: 1625, y: 560, r: 46};
  const PANEL = {x0: 1030, x1: 1110, y0: 540, y1: 660};
  const ARCH = [[1850, 300], [1920, 286], [1920, 1000], [1850, 930]];
  const N = 26;                                           // stenar på bandet
  const GORAN = 7;                                        // stenen som heter Göran
  const rockAt = (i, off) => { const L = BELT.x1 - BELT.x0; return BELT.x1 - ((i * L / N + off) % L + L) % L; };

  JN.scenes.kap1.lastkajen = {
    name: 'Lastkajen', seed: 501,
    walk: [[300, 722], [1720, 722], [1880, 1050], [60, 1050]],
    depth: [[722, .78], [1050, 1.08]],
    walkSpeed: 300,
    entries: {fromPort: [210, 880, 1], fromTorget: [1700, 860, -1], default: [210, 880, 1]},
    ambience: {wind: 0, hum: .05},
    actors: {aina: {design: 'aina', x: 1180, y: 770, facing: -1, view: 'side'}},

    paint(c) {
      // tak med fackverk
      c.fillStyle = D.vgrad(c, 0, 130, [[0, '#1a1512'], [1, '#2e241c']]); c.fillRect(0, 0, 1920, 130);
      for (let x = -40; x < 1960; x += 160) { D.line(c, [[x, 0], [x + 80, 120]], {lw: 5, ink: '#120e0b'}); D.line(c, [[x + 160, 0], [x + 80, 120]], {lw: 5, ink: '#120e0b'}); }
      D.line(c, [[0, 122], [1920, 122]], {lw: 10, ink: '#120e0b'});
      // bakvägg i korrugerad plåt
      c.fillStyle = D.vgrad(c, 120, 700, [[0, '#5a4a3a'], [1, '#3a3028']]); c.fillRect(0, 120, 1920, 580);
      for (let x = 0; x < 1920; x += 22) D.line(c, [[x, 124], [x, 700]], {lw: 2, ink: 'rgba(20,14,10,.35)'});
      for (let i = 0; i < 30; i++) { const x = D.rr(0, 1900); D.line(c, [[x, 130], [x + D.rr(-3, 3), D.rr(260, 520)]], {lw: D.rr(3, 8), ink: 'rgba(90,40,20,.25)'}); }
      // produktionstavlan
      D.rect(c, BOARD.x0, BOARD.y0, BOARD.x1 - BOARD.x0, BOARD.y1 - BOARD.y0, '#1a1c20', {lw: 4});
      c.fillStyle = '#ffb040'; c.font = 'bold 24px "Courier New", monospace'; c.fillText('PRODUKTION IDAG', BOARD.x0 + 26, BOARD.y0 + 34);
      c.font = 'bold 64px "Courier New", monospace'; c.fillText('104 %', BOARD.x0 + 110, BOARD.y0 + 96);
      D.glow(c, (BOARD.x0 + BOARD.x1) / 2, BOARD.y0 + 60, 260, 'rgba(255,170,60,.35)');
      // hål i väggen: in och ut
      for (const [x0, x1, txt] of [[110, 250, 'TILL KROSSEN'], [1700, 1840, 'FRÅN GRUVAN']]) {
        D.rect(c, x0, 470, x1 - x0, 190, '#0b0a09', {lw: 4}); D.rect(c, x0 - 14, 456, x1 - x0 + 28, 20, '#4a3a2c', {lw: 3});
        for (let k = 0; k < 6; k++) D.line(c, [[x0 + 8 + k * 22, 480], [x0 + 8 + k * 22, 540]], {lw: 6, ink: 'rgba(60,40,30,.8)'});  // gummiridå
        D.sign(c, (x0 + x1) / 2, 420, 170, 40, [txt], {font: 'bold 18px Helvetica', bg: '#e8d24a', fg: '#1a1a1a', lw: 3});
      }
      D.curve(c, [250, 380], [975, 300], [1700, 380], {lw: 3, ink: 'rgba(255,220,120,.4)'});
      // band: stöd och rullar
      for (let x = BELT.x0 + 40; x < BELT.x1; x += 140) { D.rect(c, x - 8, BELT.y + BELT.h, 16, 100, '#2a2c30', {lw: 2.5}); D.line(c, [[x - 30, BELT.y + BELT.h + 100], [x + 30, BELT.y + BELT.h + 100]], {lw: 6}); }
      D.rect(c, BELT.x0, BELT.y + 8, BELT.x1 - BELT.x0, BELT.h, '#262829', {lw: 3});
      D.rect(c, BELT.x0, BELT.y + BELT.h + 2, BELT.x1 - BELT.x0, 14, '#3a3d42', {lw: 2.5});
      for (let x = BELT.x0 + 10; x < BELT.x1; x += 34) D.ellipse(c, x, BELT.y + BELT.h + 9, 5, 5, '#55595f', {lw: 1.5});
      // kugghjulshus vid högra änden
      D.rect(c, GEAR.x - 70, GEAR.y - 62, 140, 120, '#e0c040', {lw: 3});
      for (let i = 0; i < 6; i++) D.poly(c, [[GEAR.x - 70 + i * 24, GEAR.y + 58], [GEAR.x - 58 + i * 24, GEAR.y + 58], [GEAR.x - 46 + i * 24, GEAR.y + 40], [GEAR.x - 58 + i * 24, GEAR.y + 40]], '#1a1a1a', {ink: null});
      // kontrollpanel med nödstopp
      D.rect(c, PANEL.x0, PANEL.y0, PANEL.x1 - PANEL.x0, PANEL.y1 - PANEL.y0, '#3e444c', {lw: 3});
      D.rect(c, PANEL.x0 + 14, PANEL.y0 + 64, 52, 18, '#ece4d2', {lw: 1.5}); c.fillStyle = '#a0331f'; c.font = 'bold 8px Helvetica'; c.fillText('UR FUNKTION', PANEL.x0 + 17, PANEL.y0 + 76);
      D.rect(c, PANEL.x0 + 30, PANEL.y1, 20, 70, '#2a2e34', {lw: 2});
      // golv
      c.fillStyle = D.vgrad(c, 700, 1080, [[0, '#4a4642'], [1, '#6a645c']]); c.fillRect(0, 700, 1920, 380);
      for (let i = 0; i < 12; i++) D.line(c, [[960 + (i - 6) * 70, 700], [960 + (i - 6) * 260, 1080]], {lw: 1.2, ink: 'rgba(20,18,16,.35)'});
      D.poly(c, [[0, 712], [1920, 712], [1920, 724], [0, 724]], '#e8d24a', {lw: 1.5});
      for (let x = 0; x < 1920; x += 60) D.poly(c, [[x, 712], [x + 30, 712], [x + 24, 724], [x - 6, 724]], '#1a1a1a', {ink: null});
      // porten vi kom in genom (stängd)
      D.poly(c, [[0, 240], [70, 252], [70, 930], [0, 1000]], '#5e656e', {lw: 3}); D.line(c, [[35, 250], [35, 960]], {lw: 2.5});
      // valvet mot torget
      D.poly(c, ARCH, '#ffd59a', {lw: 3}); D.glow(c, 1900, 600, 300, 'rgba(255,200,120,.45)');
      D.sign(c, 1800, 250, 160, 40, ['TORGET  →'], {font: 'bold 18px Helvetica', lw: 3});
      // hängande lampor
      for (const x of [880, 1200, 1480]) { D.line(c, [[x, 120], [x, 190]], {lw: 2.5}); D.poly(c, [[x - 34, 214], [x + 34, 214], [x + 14, 190], [x - 14, 190]], '#2e3238', {lw: 2.5}); D.glow(c, x, 220, 260, 'rgba(255,170,80,.45)'); D.pool(c, x, 820, 380, 70, 'rgba(255,170,80,.9)', .3); }
    },

    under(c, t, g, ctx) {
      const stopped = g.flag('bandStopp');
      if (!stopped) ctx.off = (t * 60) % 100000; else if (ctx.off == null) ctx.off = 0;
      for (let i = 0; i < N; i++) {
        if (i === GORAN && (g.has('goran') || g.flag('goranTagen'))) continue;
        let x = rockAt(i, ctx.off);
        if (stopped && i === GORAN) x = 900;
        if (x < BELT.x0 + 8 || x > BELT.x1 - 8) continue;
        const s = 13 + (i * 7) % 9, pts = []; D.seed(i + 11);
        for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; pts.push([x + Math.cos(a) * s * D.rr(.8, 1.15), BELT.y + 4 - s * .6 + Math.sin(a) * s * .7]); }
        D.poly(c, pts, i === GORAN ? '#6a6c70' : ['#55585c', '#4a4d52', '#606266'][i % 3], {lw: 2});
        if (i === GORAN) { c.fillStyle = '#f2f0e8'; c.font = 'bold 13px Helvetica'; c.fillText('G', x - 4, BELT.y + 4); ctx.goranX = x; }
      }
      // kugghjulet
      c.save(); c.translate(GEAR.x, GEAR.y - 8); c.rotate(stopped ? .3 : t * 1.4);
      for (let k = 0; k < 10; k++) { c.save(); c.rotate(k / 10 * Math.PI * 2); D.rect(c, -7, -GEAR.r - 9, 14, 14, '#8a8f98', {lw: 2}); c.restore(); }
      D.ellipse(c, 0, 0, GEAR.r, GEAR.r, '#8a8f98', {lw: 3}); D.ellipse(c, 0, 0, 12, 12, '#3a3e46', {lw: 2}); c.restore();
      if (stopped) { D.limb(c, [GEAR.x - 40, GEAR.y - 70], [GEAR.x + 10, GEAR.y + 14], 9, 8, '#6a3a22', {lw: 2.2}); }
      // nödstoppsknappen
      D.ellipse(c, (PANEL.x0 + PANEL.x1) / 2, PANEL.y0 + 32, 20, 20, '#c0281c', {lw: 3});
      if (!stopped && Math.sin(t * 4) > 0) D.glow(c, (PANEL.x0 + PANEL.x1) / 2, PANEL.y0 + 32, 30, 'rgba(255,60,40,.6)');
      D.glow(c, (BOARD.x0 + BOARD.x1) / 2, BOARD.y0 + 70, 200, `rgba(255,160,60,${.12 + .06 * Math.sin(t * 2)})`);
    },

    refresh(g) {},

    async onEnter(g, entry) {
      g.setFlag('iKupolen');
      if (entry === 'fromPort' && !g.flag('kajIntro')) {
        g.setFlag('kajIntro');
        await g.lines([
          ['elin', 'Varmt. Det är det första. Det andra är ljudet. Ett band som aldrig slutar gå.'],
          ['gunnar', 'Välkommen till Kupolen. Här är det alltid dag och alltid hundrafyra procent.'],
          ['aina', 'Ny? Du har fel hjälm. Du har ingen hjälm. Det är det felaktigaste man kan ha.'],
        ]);
      }
    },

    hotspots: {
      tavla: {name: 'Produktionstavla', walk: false, area: [[BOARD.x0, BOARD.y0], [BOARD.x1, BOARD.y0], [BOARD.x1, BOARD.y1], [BOARD.x0, BOARD.y1]],
        look: '"Produktion i dag: hundrafyra procent." Tavlan har inga siffror som kan ändras. De är målade.', use: 'Jag når inte. Och den har inget att säga som jag inte redan vet.'},
      porten: {name: 'Lastporten', walk: [180, 860], face: 'left', area: [[0, 240], [70, 252], [70, 930], [0, 1000]],
        look: 'Porten har stängt bakom mig. Kupolen släpper gärna in folk. Ut är en annan avdelning.', use: 'Den är låst. Och jag har inget där ute att gå tillbaka till.'},
      tunnelIn: {name: 'Till krossen', walk: false, area: [[100, 400], [260, 400], [260, 660], [100, 660]],
        look: 'Bandet försvinner in i väggen. "Till krossen." Jag hör ingen kross. Jag hör bara bandet.', use: 'Jag kryper inte in i en kross. Även om den kanske inte finns.'},
      tunnelUt: {name: 'Från gruvan', walk: false, area: [[1690, 400], [1850, 400], [1850, 660], [1690, 660]],
        look: g => g.lines([['elin', '"Från gruvan." Bandet kommer ut här. Med samma stenar som åkte in där borta.'], ['gunnar', 'Det är en mycket kort gruva.']]),
        use: 'Det är mörkt där inne. Och det luktar varm gummimatta.'},
      panel: {name: 'Nödstopp', walk: [1070, 740], face: 'back', area: [[PANEL.x0, PANEL.y0], [PANEL.x1, PANEL.y0], [PANEL.x1, PANEL.y1], [PANEL.x0, PANEL.y1]],
        look: 'En stor röd nödstoppsknapp. Lappen under säger "Ur funktion". Lappen är gammal nog att rösta.',
        use: async g => { g.sound.beep(false); await g.say('elin', 'Jag trycker.'); await g.wait(500); await g.say('elin', 'Inget händer. Det är den ärligaste knappen i hela Kupolen.'); }},
      kugghjul: {name: 'Kugghjul', walk: [1560, 740], face: 'back', area: [[GEAR.x - 72, GEAR.y - 66], [GEAR.x + 72, GEAR.y - 66], [GEAR.x + 72, GEAR.y + 60], [GEAR.x - 72, GEAR.y + 60]],
        look: g => g.flag('bandStopp') ? 'Min järnstång sitter fast i kugghjulet. Bandet står still. Jag har aldrig varit så stolt över en stång.' : 'Kugghjulet som driver bandet. Det har snurrat i tolv år utan att någon frågat varför.',
        use: g => g.flag('bandStopp') ? g.say('elin', 'Jag låter stången sitta. Bandet behöver vila.') : g.say('elin', 'Jag stoppar inte in handen. Jag behöver båda.'),
        items: {jarnstang: async g => {
          await g.say('elin', 'Ett kugghjul och en järnstång. De borde träffas.');
          g.player.pose = 'reach'; await g.wait(300); g.player.pose = null;
          g.sound.clank(); g.sound.thud(); g.take('jarnstang'); g.setFlag('bandStopp'); g.sound.ambience({wind: 0, hum: 0});
          await g.wait(400);
          await g.lines([
            ['aina', '...'],
            ['aina', 'Det är tyst.'],
            ['aina', 'Det har inte varit tyst sedan 2039. Jag tar rast. Det har jag rätt till. Tolv år retroaktivt.'],
          ]);
        }}},
      band: {name: 'Malmband', walk: g => [g.ctx?.goranX || 900, 740], face: 'back', area: [[BELT.x0, BELT.y - 40], [BELT.x1, BELT.y - 40], [BELT.x1, BELT.y + BELT.h + 16], [BELT.x0, BELT.y + BELT.h + 16]],
        look: g => g.has('goran') ? 'Bandet står still. Stenarna ser lättade ut.' : 'Malm på väg till krossen. Eller från gruvan. Den sten med ett vitt G har jag sett åka förbi tre gånger nu.',
        use: async g => {
          if (g.has('goran') || g.flag('goranTagen')) return g.say('elin', 'Resten av stenarna heter ingenting. Jag tar inte med mig främlingar.');
          if (!g.flag('bandStopp')) return g.lines([['elin', 'Jag försöker ta stenen med G på.'], ['elin', 'Den åker förbi. Bandet går för fort. Eller jag är för långsam. Låt oss säga bandet.']]);
          g.player.pose = 'reach'; await g.wait(300); g.player.pose = null;
          g.give('goran');
          await g.lines([['elin', 'Stenen med G på. Den är lätt. Målad slagg, precis som i vagnen.'], ['aina', 'Det där är Göran. Ta hand om honom. Han har sett mer av den här lastkajen än någon annan.']]);
        }},
      torget: {name: 'Till torget', exit: true, walk: [1800, 900], face: 'right', area: ARCH, look: 'Ett valv med varmt ljus. Torget, enligt skylten.', use: g => g.goto('torget', 'fromKaj')},
      aina: {name: 'Aina', actor: 'aina', walk: [1060, 800], face: 'right',
        look: 'En kvinna i orange overall och bygghjälm. Hon ser ut att ha räknat varenda sten i Kiruna. Två gånger.',
        use: g => g.dialog('aina'),
        items: {
          goran: g => g.say('aina', 'Göran! Du har honom. Bra. Han förtjänar att se världen. Den del som inte är ett band.'),
          malmkort: g => g.lines([['aina', 'Bengt-Göran Lahti? Han är längre än du. Och har mustasch.'], ['elin', 'Det är en gammal bild.'], ['aina', 'Det är inte bilden som är problemet.']]),
          radio: g => g.lines([['gunnar', 'God kväll, Aina!'], ['aina', 'Folkradion? Jag trodde du var död.'], ['gunnar', 'Jag är bara tyst ibland. Som du.']]),
        }},
    },
  };
})(window.JN);
