// Scen 3 – Vaktkuren (inifrån, "dockskåp" utan främre vägg).
import * as THREE from 'three';
import * as L from '../../../engine/lib.js';

function screenTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 320; const g = c.getContext('2d');
  g.fillStyle = '#06131f'; g.fillRect(0, 0, 512, 320);
  g.fillStyle = '#7fd0ff'; g.font = 'bold 34px Courier New, monospace';
  g.fillText('SVEA · BANGÅRD 3', 24, 50);
  g.font = '28px Courier New, monospace'; g.fillStyle = '#bfe6ff';
  ['PRODUKTION ......... 104 %', 'MEDBORGARNÖJDHET ... 104 %', 'VÄDER .............. 104 %', '', 'STATUS: ALLT ÄR BRA'].forEach((l, i) => g.fillText(l, 24, 110 + i * 40));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export default {
  name: 'Vaktkuren',
  seed: 5,
  camera: {pos: [0.4, 2.15, 5.1], look: [-0.2, 1.0, -0.6], fov: 50},
  walk: [[-1.6, -.75], [1.75, -.75], [1.75, 1.3], [-1.6, 1.3]],
  walkSpeed: 1.4,
  entries: {default: [1.45, .55, -1.9]},
  ambience: {wind: .05, hum: .02},

  build(ctx) {
    const {scene} = ctx;
    scene.background = new THREE.Color(0x05080e);
    const paint = new THREE.MeshStandardMaterial({color: 0x7d8f78, roughness: .9});
    const panel = new THREE.MeshStandardMaterial({color: 0x6a5240, roughness: .85});
    const floor = new THREE.MeshStandardMaterial({color: 0x4a3a2c, roughness: .8});
    L.box(4.6, .1, 3.4, floor, 0, -.05, 0, scene);
    L.box(4.6, 2.7, .1, paint, 0, 1.35, -1.65, scene);
    L.box(.1, 2.7, 3.4, paint, -2.25, 1.35, 0, scene);
    L.box(.1, 2.7, 3.4, paint, 2.25, 1.35, 0, scene);
    L.box(4.6, .1, 3.4, paint, 0, 2.7, 0, scene);
    L.box(4.5, .9, .04, panel, 0, .45, -1.58, scene); L.box(.04, .9, 3.3, panel, -2.18, .45, 0, scene); L.box(.04, .9, 3.3, panel, 2.18, .45, 0, scene);
    // främre "snitt"-kant så rummet läses som ett dockskåp
    L.box(4.7, .14, .14, L.M.dark, 0, 2.72, 1.7, scene); L.box(.14, 2.8, .14, L.M.dark, -2.3, 1.35, 1.7, scene); L.box(.14, 2.8, .14, L.M.dark, 2.3, 1.35, 1.7, scene);

    // fönster med natt
    const wc = document.createElement('canvas'); wc.width = 256; wc.height = 160; const wg = wc.getContext('2d');
    const gr = wg.createLinearGradient(0, 0, 0, 160); gr.addColorStop(0, '#0a1530'); gr.addColorStop(.7, '#2c3d5c'); gr.addColorStop(1, '#c8d2e0');
    wg.fillStyle = gr; wg.fillRect(0, 0, 256, 160); wg.fillStyle = 'rgba(80,220,150,.25)'; wg.fillRect(40, 10, 60, 50);
    for (let i = 0; i < 30; i++) { wg.fillStyle = 'rgba(255,255,255,.7)'; wg.fillRect(Math.random() * 256, Math.random() * 90, 1.5, 1.5); }
    const wt = new THREE.CanvasTexture(wc); wt.colorSpace = THREE.SRGBColorSpace;
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .9), new THREE.MeshBasicMaterial({map: wt}));
    win.position.set(-.7, 1.65, -1.59); scene.add(win);
    L.box(1.6, .06, .08, L.M.dark, -.7, 2.12, -1.57, scene); L.box(1.6, .06, .08, L.M.dark, -.7, 1.18, -1.57, scene);
    L.box(.06, .98, .08, L.M.dark, -.7, 1.65, -1.57, scene); L.box(.06, .98, .08, L.M.dark, -1.5, 1.65, -1.57, scene); L.box(.06, .98, .08, L.M.dark, .1, 1.65, -1.57, scene);
    ctx.hotspot('fonster', win);
    // element under fönstret
    const rad = new THREE.Group(); rad.position.set(-.7, .45, -1.5); scene.add(rad);
    for (let i = 0; i < 9; i++) L.box(.08, .55, .1, new THREE.MeshStandardMaterial({color: 0xd8d4c8, roughness: .6}), -.6 + i * .15, 0, 0, rad);

    // skrivbord med skärm, termos, korsord
    const wood = new THREE.MeshStandardMaterial({color: 0x8a6a48, roughness: .7});
    L.box(1.7, .06, .7, wood, 1.2, .78, -1.25, scene);
    for (const [x, z] of [[.42, -1.55], [1.98, -1.55], [.42, -.95], [1.98, -.95]]) L.box(.05, .78, .05, L.M.dark, x, .39, z, scene);
    const mon = new THREE.Group(); mon.position.set(1.45, .81, -1.38); scene.add(mon);
    L.box(.72, .5, .45, new THREE.MeshStandardMaterial({color: 0xcfc6b0, roughness: .7}), 0, .3, 0, mon);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(.6, .38), new THREE.MeshBasicMaterial({map: screenTex()}));
    scr.position.set(0, .31, .231); mon.add(scr);
    const ml = new THREE.PointLight(0x7fc8ff, 2.5, 3, 2); ml.position.set(0, .35, .6); mon.add(ml);
    ctx.hotspot('dator', mon);
    const thermos = L.cyl(.07, .07, .32, new THREE.MeshStandardMaterial({color: 0x9a2a1e, roughness: .4, metalness: .4}), 14); thermos.position.set(.65, .97, -1.2); scene.add(thermos);
    const cup = L.cyl(.08, .07, .05, L.M.dark, 12); cup.position.set(.65, 1.15, -1.2); scene.add(cup);
    ctx.hotspot('termos', thermos);
    const cross = L.textPlane(['KORSORD', 'FÖR VAKTER 212'], .34, .26, {bg: '#e8e0cf', fg: '#a0331f', font: 'bold 110px Helvetica'});
    cross.rotation.x = -Math.PI / 2; cross.rotation.z = .25; cross.position.set(.95, .815, -1.0); scene.add(cross);
    ctx.obj.cross = cross; ctx.hotspot('korsord', cross);
    const chair = new THREE.Group(); chair.position.set(1.1, 0, -.6); chair.rotation.y = .4; scene.add(chair);
    L.box(.5, .06, .5, L.M.dark, 0, .48, 0, chair); L.box(.5, .55, .06, L.M.dark, 0, .78, .25, chair);
    L.box(.05, .48, .05, L.M.steel, 0, .24, 0, chair);

    // hylla med loggbok
    L.box(.3, .04, 1.1, wood, -2.05, 1.25, -.7, scene);
    const book = new THREE.Group(); book.position.set(-2.02, 1.4, -.9); scene.add(book);
    L.box(.22, .26, .06, new THREE.MeshStandardMaterial({color: 0x2c4a6a}), 0, 0, 0, book);
    L.box(.22, .26, .05, new THREE.MeshStandardMaterial({color: 0x6a2c2c}), 0, 0, .08, book);
    L.box(.22, .3, .07, new THREE.MeshStandardMaterial({color: 0x2c2c2c}), 0, .02, .2, book);
    ctx.hotspot('loggbok', book);

    // jacka på krok
    const jacket = new THREE.Group(); jacket.position.set(-2.08, 1.55, .5); scene.add(jacket);
    const jm = new THREE.MeshStandardMaterial({color: 0x2e3a4a, roughness: .95});
    L.box(.18, .85, .62, jm, 0, -.25, 0, jacket); L.box(.2, .12, .66, jm, 0, .2, 0, jacket);
    L.box(.12, .2, .04, new THREE.MeshStandardMaterial({color: 0xc9a54a, metalness: .6, roughness: .3}), .1, .05, -.15, jacket);
    L.box(.06, .06, .14, L.M.steel, 0, .32, 0, jacket);
    ctx.hotspot('jacka', jacket);

    // affisch
    const poster = L.textPlane(['EN NÖJD MEDBORGARE', 'ÄR EN PRODUKTIV', 'MEDBORGARE', '— SVEA'], .9, 1.1, {bg: '#c9d6e0', fg: '#1d3550', font: 'bold 92px Helvetica'});
    poster.position.set(2.19, 1.6, -.6); poster.rotation.y = -Math.PI / 2; scene.add(poster); ctx.hotspot('affisch', poster);

    // dörr
    const door = new THREE.Group(); door.position.set(2.18, 0, .75); scene.add(door);
    L.box(.06, 2.1, .95, new THREE.MeshStandardMaterial({color: 0x3c2e24, roughness: .9}), 0, 1.05, 0, door);
    const knob = L.cyl(.04, .04, .08, L.M.steel, 8); knob.rotation.z = Math.PI / 2; knob.position.set(-.06, 1.0, -.35); door.add(knob);
    ctx.hotspot('dorr', door);

    // ljus
    const lampG = new THREE.Group(); lampG.position.set(0, 2.55, -.2); scene.add(lampG);
    L.cyl(.02, .02, .25, L.M.dark, 4).position.y = .1; lampG.add(L.cyl(.25, .12, .16, new THREE.MeshStandardMaterial({color: 0x4f6b4a}), 14));
    const bulb = L.glow(0xffd29a, .8, .9); bulb.position.y = -.1; lampG.add(bulb);
    const pl = new THREE.PointLight(0xffc88a, 9, 8, 1.6); pl.position.set(0, 2.3, -.2); pl.castShadow = true; pl.shadow.mapSize.set(1024, 1024); scene.add(pl);
    scene.add(new THREE.HemisphereLight(0x8aa0c0, 0x3a2c20, .35));
    const fill = new THREE.PointLight(0x8fb0e0, 1.5, 6, 2); fill.position.set(-.7, 1.6, -1.1); scene.add(fill);
    ctx.onUpdate((dt, t) => { pl.intensity = 9 + Math.sin(t * 50) * .15; ml.intensity = 2.5 + Math.sin(t * 13) * .3; });
  },

  refresh(g, ctx) { ctx.obj.cross.visible = !g.has('korsordstidning'); },

  async onEnter(g) {
    if (!g.flag('kurIntro')) {
      g.setFlag('kurIntro');
      await g.lines([
        ['elin', 'Varmt. Det luktar kaffe och regelefterlevnad.'],
        ['gunnar', 'Snabbt nu. Bengt-Göran är långsam, men han är inte evig.'],
      ]);
    }
  },

  hotspots: {
    jacka: {
      name: 'Vaktjacka', walk: [-1.45, .4], face: [-2.1, .5],
      look: 'Bengt-Görans jacka. Den har fler fickor än han har haft idéer.',
      use: async g => {
        if (g.has('malmkort')) return g.say('elin', 'Bara godispapper och ett kvitto på fyrtio korsordstidningar.');
        await g.say('elin', 'Bröstfickan... ett malmkort.');
        g.give('malmkort');
        await g.lines([
          ['elin', '"Bengt-Göran Lahti. Bronsnivå. Vakt." Fotot ser ut som en potatis med mustasch.'],
          ['gunnar', 'Det är ändå en bra bild av honom.'],
          ['elin', 'Jag lånar det. Jag lämnar tillbaka det. Någon gång. Förmodligen.'],
        ]);
      },
    },
    dator: {
      name: 'Övervakningsskärm', walk: [1.3, -.65],
      look: g => g.lines([
        ['elin', '"Produktion: hundrafyra procent. Medborgarnöjdhet: hundrafyra procent. Väder: hundrafyra procent."'],
        ['elin', 'Någon här gillar verkligen talet hundrafyra.'],
      ]),
      use: async g => {
        await g.say('elin', 'Den vill ha ett lösenord. Jag skriver "lösenord".');
        g.sound.beep(false);
        await g.say('svea', 'Fel lösenord, Bengt-Göran. Det är fjärde gången i dag. Jag är inte arg. Jag är bara besviken. Det är värre.');
        await g.say('elin', 'Hon tror att jag är han. Det kan vara användbart. Eller förolämpande.');
      },
      items: {jarnstang: 'Om jag slår sönder skärmen får Bengt-Göran skulden. Han förtjänar det inte. Han förtjänar ett lugnare jobb.'},
    },
    loggbok: {
      name: 'Loggbok', walk: [-1.4, -.55], face: [-2.1, -.9],
      look: 'Bangårdens loggbok. "Dag 4 012: inget hände. Dag 4 013: inget hände, men mer."',
      use: async g => {
        if (g.flag('pappaSpar')) return g.say('elin', '"Mätare M. Rautio, eskorterad till hiss 9. Destination: Djupet." Jag har läst det. Jag kommer att läsa det i drömmarna.');
        await g.say('elin', 'Jag bläddrar bakåt. Tre år sedan...');
        await g.wait(500);
        await g.lines([
          ['elin', '"Mätare M. Rautio, eskorterad till hiss 9. Destination: Djupet. Anledning: ställde frågor."'],
          ['elin', '...Pappa.'],
          ['gunnar', 'Djupet. Dit når inte min mottagning.'],
          ['elin', 'Då får vi gå dit ändå.'],
        ]);
        g.setFlag('pappaSpar'); g.setGlobal('elin.vetOmDjupet');
      },
    },
    termos: {
      name: 'Termos', walk: [.9, -.7],
      look: 'En termos med en lapp: "BENGT-GÖRANS. RÖR EJ. DET GÄLLER DIG, SVEN."',
      use: 'Jag är inte Sven, men jag rör den inte ändå. Lite respekt får man ha.',
    },
    korsord: {
      name: 'Korsord', walk: [.9, -.7], when: g => !g.has('korsordstidning'),
      look: '"Fyra bokstäver, den som ser allt." Han har skrivit S, V, E... och sedan suddat ut allt. Hårt.',
      use: async g => { g.give('korsordstidning'); g.refresh(); await g.say('elin', 'Jag tar med den. Han har ändå fastnat.'); },
    },
    fonster: {
      name: 'Fönster', walk: false,
      look: 'Bangården i blått mörker. Jag ser Bengt-Göran borta vid vagnarna. Han inspekterar med stort allvar och liten effekt.',
      use: 'Fönstret är igenfruset. Det är det enda här som fungerar som det ska.',
    },
    affisch: {
      name: 'Affisch', walk: false,
      look: '"En nöjd medborgare är en produktiv medborgare." Någon har ritat en liten mustasch på ordet "nöjd".',
      use: 'Jag rör inte propagandan. Den kan vara laddad.',
    },
    dorr: {
      name: 'Ut till bangården', exit: true, walk: [1.7, .75],
      look: 'Dörren ut. Kall på andra sidan. Som allt annat.',
      use: g => g.goto('bangarden', 'fromHut'),
    },
  },
};
