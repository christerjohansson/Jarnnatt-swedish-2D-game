// Scen 1 – Malmvagnen: Elin vaknar i en malmvagn på bangården.
import * as THREE from 'three';
import * as L from '../../../engine/lib.js';

export default {
  name: 'Malmvagnen',
  seed: 11,
  camera: {pos: [1.6, 3.6, 8.2], look: [0.1, 1.25, -0.6], fov: 50},
  walk: [[-1.4, -1.2], [4.5, -1.2], [4.5, 1.2], [-1.4, 1.2]],
  walkSpeed: 1.6,
  entries: {start: [3.4, 0.3, -2.0], default: [2.8, 0.3, -2.0]},
  ambience: {wind: .16},

  build(ctx) {
    const {scene} = ctx;
    scene.fog = new THREE.FogExp2(0x24304a, .035);
    scene.background = new THREE.Color(0x0c1424);
    ctx.sky = L.sky(scene, {glowStrength: .5});

    const rustIn = new THREE.MeshStandardMaterial({color: 0x5a2e1c, roughness: .92, metalness: .3});
    // marken under vagnen, underrede, hjul och grannvagnar
    const gnd = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), L.M.snow); gnd.rotation.x = -Math.PI / 2; gnd.position.y = -1.35; gnd.receiveShadow = true; scene.add(gnd);
    L.box(10, .5, 2.6, L.M.dark, 0, -.45, 0, scene);
    for (const sx of [-3.8, 3.8]) for (const sz of [-1.2, 1.2]) { const w = L.cyl(.55, .55, .3, L.M.dark, 14); w.rotation.x = Math.PI / 2; w.position.set(sx, -.8, sz); scene.add(w); }
    for (const z of [-.72, .72]) L.box(60, .14, .14, L.M.rail, 0, -1.25, z, scene);
    for (const x of [-12.5, 12.5]) { const w = L.oreWagon(scene, x, -1.35, 0); w.rotation.y = 0; }
    // golv och väggar
    L.box(10.3, .2, 3.4, rustIn, 0, -.1, 0, scene);
    const wallN = L.box(10.3, 3.8, .15, rustIn, 0, 1.9, -1.68, scene);
    // främre väggen är bortskuren (dockskåpsvy) – bara en låg kant och snittytor
    L.box(10.3, .35, .15, rustIn, 0, .17, 1.68, scene);
    for (const x of [-5.1, 5.1]) L.box(.16, 3.9, .16, L.M.dark, x, 1.95, 1.7, scene);
    L.box(10.4, .16, .16, L.M.dark, 0, 3.9, 1.7, scene);
    L.box(.15, 3.8, 3.4, rustIn, -5.1, 1.9, 0, scene);
    L.box(.15, 3.8, 3.4, rustIn, 5.1, 1.9, 0, scene);
    for (let x = -4.6; x <= 4.6; x += 1.55) for (const z of [-1.58]) L.box(.12, 3.7, .08, L.M.rustLight, x, 1.85, z, scene);
    for (const z of [-1.7]) { L.box(10.5, .18, .32, L.M.rust, 0, 3.86, z, scene); L.box(10.5, .12, .36, L.M.snow, 0, 4.0, z, scene); }
    for (const x of [-5.15, 5.15]) { L.box(.32, .18, 3.6, L.M.rust, x, 3.86, 0, scene); L.box(.36, .12, 3.6, L.M.snow, x, 4.0, 0, scene); }
    // snö i hörnen
    for (const [x, z, s] of [[4.6, 1.3, 1], [4.4, -1.3, .8], [-1.2, 1.35, .7], [3.0, 1.45, .5]]) {
      const d = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8), L.M.snow); d.scale.set(.7 * s, .18 * s, .35 * s); d.position.set(x, 0, z); scene.add(d);
    }

    // malmhögen
    const pile = new THREE.Group(); scene.add(pile);
    const rockMs = [0x55585c, 0x4a4d52, 0x605f5c, 0x3f4247].map(c => new THREE.MeshStandardMaterial({color: c, roughness: .95, flatShading: true}));
    for (let i = 0; i < 260; i++) {
      const x = L.rr(-5, -1.4), z = L.rr(-1.55, 1.55);
      const hmax = 1.5 * L.smooth(Math.min(1, (-1.4 - x) / 3.2)) + .15;
      const y = L.rr(0, hmax);
      const r = L.rr(.12, .3);
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), rockMs[i % 4]);
      m.position.set(x, y, z); m.rotation.set(L.rr(0, 3), L.rr(0, 3), L.rr(0, 3)); m.castShadow = true; m.receiveShadow = true; pile.add(m);
    }
    const sn = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10), L.M.snow); sn.scale.set(1.6, .25, 1.2); sn.position.set(-3.8, 1.5, .1); pile.add(sn);
    ctx.hotspot('malmhog', pile);
    // järnstången sticker ut ur högen
    const bar = L.cyl(.05, .05, 1.3, L.M.rust, 6); bar.position.set(-1.75, .45, .7); bar.rotation.set(.3, 0, 1.0); scene.add(bar);
    ctx.obj.bar = bar; ctx.hotspot('malmhog', bar);

    // bottenluckan
    const hatch = new THREE.Group(); hatch.position.set(1.2, 0, 0); scene.add(hatch);
    L.box(1.6, .06, .08, L.M.steel, 0, .03, -.72, hatch); L.box(1.6, .06, .08, L.M.steel, 0, .03, .72, hatch);
    L.box(.08, .06, 1.52, L.M.steel, -.78, .03, 0, hatch); L.box(.08, .06, 1.52, L.M.steel, .78, .03, 0, hatch);
    const hole = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 1.4), new THREE.MeshBasicMaterial({color: 0x9fb0c6}));
    hole.rotation.x = -Math.PI / 2; hole.position.y = .005; hatch.add(hole);
    const flap = new THREE.Group(); flap.position.set(0, .04, -.7); hatch.add(flap);
    L.box(1.5, .05, 1.4, L.M.rustLight, 0, 0, .7, flap);
    L.box(.25, .08, .12, L.M.dark, .55, .05, 1.3, flap);
    ctx.obj.flap = flap; ctx.hotspot('lucka', hatch);

    // skylt på väggen
    const sign = L.textPlane(['NORDMALM AB · VAGN 0447', 'FÅR EJ BETRÄDAS AV OBEHÖRIGA'], 2.2, .6, {bg: '#c9b98f', fg: '#2a1f14', font: 'bold 70px Helvetica, Arial'});
    sign.position.set(2.6, 2.4, -1.6); scene.add(sign); ctx.hotspot('skylt', sign);
    ctx.hotspot('vagg', wallN);

    // SVEA-kamera på kanten
    const cam = new THREE.Group(); cam.position.set(-4.95, 3.75, -1.3); scene.add(cam);
    L.box(.3, .2, .4, L.M.dark, 0, 0, 0, cam);
    const led = L.glow(0xff2a1a, .5, 1); led.position.set(.18, .02, .1); cam.add(led); ctx.obj.led = led;
    ctx.hotspot('kamera', cam);

    // himlen (osynlig klickyta över öppningen)
    const skyHit = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), new THREE.MeshBasicMaterial({transparent: true, opacity: 0, depthWrite: false}));
    skyHit.rotation.x = -Math.PI / 2; skyHit.position.set(-2, 6.5, -2); scene.add(skyHit); ctx.hotspot('himmel', skyHit);

    // ljus
    scene.add(new THREE.HemisphereLight(0x6a84b0, 0x2a2018, .9));
    const fill = new THREE.PointLight(0x9fb4d8, 6, 14, 1.5); fill.position.set(1, 3.2, 3); scene.add(fill);
    const moon = new THREE.DirectionalLight(0xa8bfe0, .8); moon.position.set(-6, 14, 4); moon.castShadow = true;
    moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, {left: -8, right: 8, top: 8, bottom: -8}); scene.add(moon);
    const sodium = new THREE.PointLight(0xff9b4e, 90, 22, 2); sodium.position.set(3.5, 6.5, -3.2); scene.add(sodium);
    const sg = L.glow(0xff9a45, 6, .6); sg.position.copy(sodium.position); scene.add(sg);
    const snowUp = L.snowfall(scene, {count: 900, x: [-5, 5], y: [0, 9], z: [-1.6, 3], size: .05});
    ctx.onUpdate((dt, t) => {
      snowUp(dt, t); ctx.sky.uniforms.time.value = t;
      led.material.opacity = (Math.sin(t * 3) > 0) ? 1 : .25;
      sodium.intensity = 60 + Math.sin(t * 1.3) * 6;
    });
  },

  refresh(g, ctx) {
    ctx.obj.bar.visible = !g.flag('harStang');
    ctx.obj.flap.rotation.x = g.flag('luckaOppen') ? -1.9 : 0;
  },

  async onEnter(g, entry) {
    if (entry === 'start') {
      g.player.rotation.y = -2.2;
      await g.wait(500);
      await g.lines([
        ['elin', 'Aj.'],
        ['elin', 'Jag minns drönare. Och en vänlig röst som sa "tack för ditt samarbete". Jag samarbetade inte.'],
        ['elin', 'Och nu ligger jag i en malmvagn. Det här är inte min bästa vecka.'],
      ]);
    }
  },

  hotspots: {
    malmhog: {
      name: 'Malmhög', walk: [-1.15, .35], face: [-3, .3],
      look: g => g.flag('harStang')
        ? g.lines([['elin', 'Nu när jag tittar närmare... det här är inte järnmalm. Det är slagg. Någon har målat slagg grått.'], ['elin', 'Varför skulle man göra det? Ingen förfalskar väl skräp?']])
        : g.say('elin', 'Järnmalm. Den är förvånansvärt lätt. Och det sticker ut något rostigt ur den.'),
      use: async g => {
        if (g.flag('harStang')) return g.say('elin', 'Jag har grävt klart. Mina naglar har sagt upp sig.');
        await g.say('elin', 'Om jag bara drar lite...');
        g.sound.clank(); g.setFlag('harStang'); g.refresh(); g.give('jarnstang');
        await g.say('elin', 'En järnstång. Det finns ingen gud i det här landskapet, men det finns uppenbarligen skrot.');
      },
    },
    lucka: {
      name: 'Bottenlucka', walk: [2.25, .55], face: [1.2, 0],
      look: g => g.flag('luckaOppen')
        ? 'Luckan är öppen. Under den: spår, snö och en mycket kort framtid som skrotsamlare om jag stannar här.'
        : 'En tömningslucka. Det är där malmen åker ut. Och snart jag, om ingen hittar mig först.',
      use: async (g, ctx) => {
        if (!g.flag('luckaOppen')) return g.lines([['elin', 'Den sitter fast. Spärren har frusit.'], ['elin', 'Jag skulle behöva något att bända med.']]);
        await g.say('elin', 'Det är inte högt. Det är bara mörkt, kallt och okänt. Tre av mina favoritsaker.');
        await g.walkTo(1.2, 0);
        const p = g.player, y0 = p.position.y;
        for (let i = 0; i < 20; i++) { p.position.y = y0 - i * i * .012; await g.wait(16); }
        g.sound.thud();
        await g.goto('bangarden', 'fromWagon');
      },
      items: {
        jarnstang: async g => {
          await g.say('elin', 'Hävstångsprincipen. Arkimedes hade varit stolt. Eller i alla fall inte förvånad.');
          g.sound.clank(); await g.wait(300); g.sound.thud();
          g.setFlag('luckaOppen'); g.refresh();
          await g.say('elin', 'Öppen. Och jag har kvar stången. Den börjar kännas som en vän.');
        },
      },
    },
    vagg: {
      name: 'Vagnsvägg', walk: false,
      look: 'Fyra meter rostig plåt. Jag är skrotsamlare, inte stavhoppare.',
      use: async g => { await g.say('elin', 'Jag försöker klättra.'); await g.wait(600); await g.say('elin', 'Nej.'); },
      items: {jarnstang: 'Jag bankar på väggen. Någon någonstans bankar inte tillbaka. Jag är ensam med mitt bankande.'},
    },
    skylt: {
      name: 'Skylt', walk: false,
      look: g => g.lines([
        ['elin', '"Nordmalm AB. Vagn 0447. Får ej beträdas av obehöriga."'],
        ['elin', 'Jag är definitivt obehörig. Och jag beträder den. Det känns som ett lagbrott åt båda hållen.'],
      ]),
      use: 'Jag skulle kunna ta med den som souvenir. Men vem vill minnas det här?',
    },
    kamera: {
      name: 'Kamera', walk: false,
      look: 'En kamera. Den blinkar vänligt. Det gör det värre.',
      use: async g => { await g.say('elin', 'Jag vinkar.'); await g.wait(500); await g.say('elin', 'Den vinkar inte tillbaka. Typiskt.'); },
      items: {jarnstang: 'Frestande. Men slår jag sönder den kommer någon och lagar den. Och då är vi två här.'},
    },
    himmel: {
      name: 'Norrsken', walk: false,
      look: 'Norrsken. Det enda här ute som fortfarande är gratis.',
      use: 'Jag når inte. Och Nordmalm skulle säkert ta betalt.',
    },
  },
};
