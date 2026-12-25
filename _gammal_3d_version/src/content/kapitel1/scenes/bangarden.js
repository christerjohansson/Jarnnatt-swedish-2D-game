// Scen 2 – Bangården vid Kupolen.
import * as THREE from 'three';
import * as L from '../../../engine/lib.js';

const DOME = new THREE.Vector3(-37, 0, -335);
const track = new THREE.CatmullRomCurve3([
  new THREE.Vector3(.6, 0, 60), new THREE.Vector3(.3, 0, 20), new THREE.Vector3(0, 0, -20),
  new THREE.Vector3(-4, 0, -70), new THREE.Vector3(-15, 0, -150), new THREE.Vector3(-28, 0, -235), new THREE.Vector3(-36, 0, -300)]);
const samples = track.getSpacedPoints(300);
const trackDist = (x, z) => { let m = 1e9; for (const p of samples) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < m) m = d; } return Math.sqrt(m); };
function groundH(x, z) {
  if (Math.abs(x) < 16 && z > -22 && z < 30) return 0;
  let h = (L.fbm(x * .018 + 10, z * .018 + 4) - .5) * 7 + (L.fbm(x * .09, z * .09) - .5) * 1.1;
  const f = L.smooth(Math.min(1, Math.max(0, (trackDist(x, z) - 3) / 14)));
  const yard = L.smooth(Math.min(1, Math.max(0, (Math.max(Math.abs(x) - 16, -22 - z) ) / 12)));
  h *= f * yard;
  const dd = Math.hypot(x - DOME.x, z - DOME.z);
  return h * (1 - L.smooth(Math.min(1, Math.max(0, (130 - dd) / 40))));
}

function hut(scene, x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const wall = new THREE.MeshStandardMaterial({color: 0x5d4a3c, roughness: .9});
  L.box(3.2, 3, 4.2, wall, 0, 1.5, 0, g); L.box(3.8, .5, 4.8, L.M.snow, 0, 3.25, 0, g);
  L.box(.06, 3.02, .1, L.M.dark, -1.62, 1.5, -2.1, g); L.box(.06, 3.02, .1, L.M.dark, -1.62, 1.5, 2.1, g);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .9), new THREE.MeshBasicMaterial({color: 0xffc070}));
  win.position.set(-1.61, 1.8, -.7); win.rotation.y = -Math.PI / 2; g.add(win);
  const door = L.box(.08, 2.1, .95, new THREE.MeshStandardMaterial({color: 0x3c2e24, roughness: .9}), -1.64, 1.05, 1.25, g);
  const knob = L.glow(0xffc070, .2, .7); knob.position.set(-1.7, 1.05, .9); g.add(knob);
  const wg = L.glow(0xffa050, 5, .55); wg.position.set(-2.0, 1.8, -.7); g.add(wg);
  const hl = new THREE.PointLight(0xffa860, 30, 12, 2); hl.position.set(-2.6, 1.9, -.7); g.add(hl);
  const pipe = L.cyl(.12, .12, 1.4, L.M.dark, 6); pipe.position.set(1, 4, 1); g.add(pipe);
  const sign = L.textPlane(['VAKT'], 1, .32, {bg: '#d6c9a8', fg: '#2a1f14', font: 'bold 200px Helvetica, Arial'}); sign.position.set(-1.62, 2.75, .2); sign.rotation.y = -Math.PI / 2; g.add(sign);
  // bom
  const bom = new THREE.Group(); bom.position.set(-2.2, 0, -2.6); g.add(bom);
  L.box(.3, 1.1, .3, L.M.steel, 0, .55, 0, bom);
  for (let i = 0; i < 6; i++) L.box(.14, .14, .6, i % 2 ? L.M.red : L.M.snow, 0, 1.1, -.35 - i * .6, bom);
  return {g, door, win};
}

function car(scene, x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, -.3, z); g.rotation.y = ry; scene.add(g);
  const red = new THREE.MeshStandardMaterial({color: 0x7a2b22, roughness: .7, metalness: .3});
  const glass = new THREE.MeshStandardMaterial({color: 0x0d1218, roughness: .15, metalness: .9});
  L.box(4.6, 1.0, 1.8, red, 0, .8, 0, g); L.box(3.0, .85, 1.7, red, -.6, 1.72, 0, g);
  L.box(3.1, .3, 1.8, L.M.snow, -.6, 2.28, 0, g); L.box(1.4, .25, 1.82, L.M.snow, 1.6, 1.42, 0, g);
  L.box(.05, .7, 1.5, glass, .92, 1.75, 0, g); L.box(2.8, .6, .05, glass, -.6, 1.78, .86, g); L.box(2.8, .6, .05, glass, -.6, 1.78, -.86, g);
  for (const sx of [-1.5, 1.5]) for (const sz of [-.9, .9]) { const w = L.cyl(.34, .34, .22, L.M.dark, 12); w.rotation.x = Math.PI / 2; w.position.set(sx, .34, sz); g.add(w); }
  L.box(.1, .25, 1.4, L.M.steel, 2.32, .6, 0, g);
  const d = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8), L.M.snow); d.scale.set(2.4, .5, 1.3); d.position.set(.9, .15, 1); g.add(d);
  return g;
}

export default {
  name: 'Bangården',
  seed: 1977,
  camera: {pos: [2.5, 4.4, 21], look: [-2, 3.6, -40], fov: 46},
  walk: [[-7.5, 9], [11, 9], [11, -1.8], [7.2, -1.8], [7.2, -12.5], [-7.5, -12.5]],
  walkSpeed: 3.0,
  entries: {fromWagon: [2.3, -11.6, 0], fromHut: [6.4, -5.2, -1.4], fromPort: [-3.6, -11.2, .3], default: [2.3, -11.6, 0]},
  ambience: {wind: .18},

  build(ctx, g) {
    const {scene} = ctx;
    scene.fog = new THREE.FogExp2(0x3a4a60, .0034);
    scene.background = new THREE.Color(0x3a4a60);
    ctx.sky = L.sky(scene, {towards: DOME.clone().sub(new THREE.Vector3(2.5, 0, 21))});
    L.ridge(scene, 1250, 95, 0x2f3d52, 3.1, 20);
    L.ridge(scene, 1100, 60, 0x34445a, 9.7, 20);
    L.ground(scene, groundH, {size: 1300, seg: 190, darkFn: (x, z) => { const d = trackDist(x, z); return d < 3.2 ? .55 * (1 - d / 3.2) : 0; }});
    L.railway(scene, track);

    // tåget som Elin kom med
    const train = new THREE.Group(); scene.add(train);
    const w1 = L.oreWagon(scene, 0, 0, -19.5, Math.PI / 2, 0, {number: '0447'});
    const w2 = L.oreWagon(scene, 0, 0, -31.5, Math.PI / 2, 0, {number: '0446'});
    const w3 = L.oreWagon(scene, -.4, 0, -43.5, Math.PI / 2 + .02, 0, {number: '0445'});
    [w1, w2, w3].forEach(w => { scene.remove(w); train.add(w); });
    ctx.hotspot('vagnar', train);

    // vaktkur + vakt
    const h = hut(scene, 9.4, -6.6, 0);
    ctx.hotspot('dorr', h.g);
    const vakt = L.person({coat: 0x2e3a4a, legs: 0x23262b, hat: 0x2e3a4a, scarf: 0x8a7a3a, pack: false, cap: true, mustache: true, height: 1.04});
    vakt.position.set(6.6, 0, -3.4); vakt.rotation.y = -Math.PI / 2 - .3; scene.add(vakt);
    const paper = L.box(.3, .02, .22, new THREE.MeshStandardMaterial({color: 0xe8e0cf}), .05, 1.18, .32, vakt); paper.rotation.x = -.6;
    vakt.userData.holdArm = vakt.userData.holdArmR = true; vakt.userData.parts.armL.rotation.x = -1.1; vakt.userData.parts.armR.rotation.x = -1.1;
    ctx.obj.vakt = vakt; ctx.hotspot('vakt', vakt); ctx.anchor('vakt', vakt);

    // bilen
    ctx.hotspot('bil', car(scene, -10.2, -.5, 1.25));

    // lyktor
    const lp1 = L.lamp(scene, -5, 0, -6, 1, 0);
    const lp2 = L.lamp(scene, 4.4, 0, 5.5, -1, 0, {intensity: 120});
    ctx.hotspot('lykta', lp2.group);
    L.lamp(scene, 4.6, 0, -36, -1, 0, {intensity: 120});
    for (let i = 0; i < 6; i++) { const p = track.getPointAt(.28 + i * .11); L.lamp(scene, p.x + (i % 2 ? 4.5 : -4.5), groundH(p.x, p.z), p.z, i % 2 ? -1 : 1, 0, {light: false}); }

    // skylt mot Kupolen (utgång)
    const post = new THREE.Group(); post.position.set(-4.2, 0, -13.2); scene.add(post);
    L.box(.12, 2.2, .12, L.M.wood, 0, 1.1, 0, post);
    const s = L.textPlane(['KUPOLEN', 'LASTPORT 3  →'], 1.6, .6, {bg: '#d6c9a8', fg: '#2a1f14', font: 'bold 130px Helvetica, Arial'});
    s.position.set(.0, 2.0, .08); s.rotation.y = .5; post.add(s);
    ctx.hotspot('skylt', post);

    // bakgrund: Kupolen, lavtornet, grävaren, kraftledningar, träd
    ctx.hotspot('kupolen', L.domeCity(scene, DOME, {gateTowards: track.getPointAt(.97)}));
    const smoke = L.headframe(scene, 62, -310);
    ctx.hotspot('gravare', L.excavator(scene, 44, -2.2, -96, -.3));
    L.pylons(scene, -30, 2, -22, -62, 7, groundH);
    for (const [x, z, s2] of [[-14, 12, 2.4], [-18, 4, 1.8], [-22, 15, 2.6], [15, 13, 2.2], [19, 6, 1.7], [23, 16, 2.5], [-30, -18, 2.4], [-36, -8, 2],
      [-28, -45, 1.9], [30, -15, 2.1], [40, -35, 2.4], [-55, -80, 2.2], [70, -120, 2.3], [-20, -110, 1.6]]) L.birch(scene, x, groundH(x, z), z, s2);
    for (let i = 0; i < 70; i++) {
      const x = L.rr(-200, 200), z = L.rr(-260, -50);
      if (trackDist(x, z) < 12 || (Math.abs(x - 40) < 40 && z > -130 && z < -60)) continue;
      L.rnd() < .55 ? L.birch(scene, x, groundH(x, z), z, L.rr(1.4, 2.6)) : L.spruce(scene, x, groundH(x, z), z, L.rr(5, 11));
    }
    L.mist(scene, 36, [-160, 120, 80, 200], [1, 6], [-320, -70]);

    // drönaren
    const dr = L.drone(scene); ctx.obj.drone = dr; ctx.hotspot('dronare', dr);

    // ljus
    scene.add(new THREE.HemisphereLight(0x5f78a0, 0x1c222c, .7));
    const moon = new THREE.DirectionalLight(0x9fb7da, .85);
    moon.position.set(-120, 90, -160); moon.target.position.set(4, 0, -4); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
    Object.assign(moon.shadow.camera, {left: -40, right: 40, top: 40, bottom: -40, near: 10, far: 500}); moon.shadow.bias = -.0008;
    scene.add(moon, moon.target);
    const snow = L.snowfall(scene, {count: 6000, x: [-30, 30], y: [0, 25], z: [-60, 14]});

    ctx.onUpdate((dt, t) => {
      snow(dt, t); smoke(t); ctx.sky.uniforms.time.value = t;
      lp2.light.intensity = Math.sin(t * 23) > .82 || Math.sin(t * 2.1) > .97 ? 20 : 120;
      lp2.glow.material.opacity = lp2.light.intensity > 50 ? .55 : .1;
      dr.position.set(Math.sin(t * .23) * 9 - 1, 9 + Math.sin(t * .7) * .6, -12 + Math.cos(t * .31) * 6);
      dr.rotation.y = t * .3;
    });

    // vakten går iväg (anropas av radion)
    ctx.leaveGuard = async () => {
      vakt.userData.holdArm = vakt.userData.holdArmR = false;
      await g.wait(400);
      await g.moveObject(vakt, 3.2, -12, 1.8);
      await g.moveObject(vakt, 2.6, -15.5, 1.8);
      vakt.visible = false;
    };
  },

  refresh(g, ctx) {
    ctx.obj.vakt.visible = !g.flag('vaktBorta');
  },

  async onEnter(g, entry) {
    if (entry === 'fromWagon' && !g.flag('bangardIntro')) {
      g.setFlag('bangardIntro');
      g.player.rotation.y = 0;
      await g.lines([
        ['elin', 'Uff.'],
        ['elin', 'Bangården. Kupolen ser större ut härifrån. Och varmare. Det är det som är grejen med Kupolen.'],
        ['elin', 'Någonstans där inne är pappa. Om man ska tro det sista brevet. Det var tre år sedan.'],
      ]);
    }
    if (entry === 'fromHut' && g.has('malmkort') && !g.flag('kortKommentar')) {
      g.setFlag('kortKommentar');
      await g.say('gunnar', 'Ett riktigt malmkort. Nu saknas bara en mustasch.');
    }
  },

  hotspots: {
    bil: {
      name: 'Gammal kombi', walk: [-7.2, -.2],
      look: 'En gammal kombi. Svensk, fyrkantig och övergiven. Vi har mycket gemensamt.',
      use: async g => {
        if (g.has('radio')) return g.say('elin', 'Det finns inget mer i bilen. Bara en undanglömd vante och ganska mycket nostalgi.');
        await g.say('elin', 'Handskfacket... ett paket tuggummi från förra årtusendet. Och en radio.');
        g.give('radio');
        g.sound.setStatic(.08); await g.wait(700); g.sound.setStatic(0); g.sound.jingle();
        await g.lines([
          ['gunnar', '...och det var vädret. Kallt. I morgon: kallt. Nästa vecka: ni anar det.'],
          ['elin', 'En radio som pratar.'],
          ['gunnar', 'En radio som SÄNDER, tack. Radio-Gunnar, Folkradion Norrbotten. I sändning sedan 2029. Och vem lyssnar?'],
          ['elin', 'Elin. Rautio.'],
          ['gunnar', 'En lyssnare! Min första på elva år. Jag har en tävling. Du har vunnit.'],
          ['elin', 'Vad har jag vunnit?'],
          ['gunnar', 'Mig.'],
          ['elin', '...Toppen.'],
          ['gunnar', 'Jag kan för övrigt ställa in mig på vilken frekvens som helst. Vakter, maskiner, reklam. Klicka på radioknappen så vrider vi.'],
        ]);
        g.refresh();
      },
      items: {jarnstang: 'Jag skulle kunna bända loss något. Men bilen har lidit nog.'},
    },
    vakt: {
      name: 'Vakten', walk: [5.2, -3.0], face: [6.6, -3.4],
      look: 'En vakt med korsord. Han ser inte ut att ha ont om tid. Eller om något annat.',
      use: g => g.dialog('vakt'),
      items: {
        jarnstang: async g => { await g.say('elin', 'Jag skulle kunna...'); await g.say('vakt', 'Det där är en järnstång. Jag ser den. Lägg ner den. Eller håll den. Men tyst.'); },
        radio: async g => { await g.say('vakt', 'Är det en radio? Spelar den dansband?'); await g.say('gunnar', 'Över min döda transistor.'); },
      },
    },
    dorr: {
      name: 'Vaktkur', walk: [7.6, -5.4], face: [8, -5.6],
      look: g => g.flag('vaktBorta') ? 'Vaktkuren. Lampan lyser och ingen är hemma. Som många hem i Norrbotten.' : 'En vaktkur med en vakt utanför. Han ser ut att ha stått där sedan istiden.',
      use: async g => {
        if (!g.flag('vaktBorta')) {
          await g.say('vakt', 'Där inne är det personalutrymme. Du är inte personal. Du är knappt ens publik.');
          return;
        }
        await g.goto('vaktkuren', 'default');
      },
    },
    vagnar: {
      name: 'Malmvagnar', walk: false,
      look: 'Vagnarna jag kom med. Vagn 0447 ser skyldig ut.',
      use: 'Jag har redan varit där inne. Jag rekommenderar det inte.',
    },
    lykta: {
      name: 'Gatlykta', walk: false,
      look: 'Den blinkar. Antingen är det en trasig glödlampa eller morsekod. Jag hoppas på glödlampan.',
      use: 'Jag är skrotsamlare, inte elektriker. Fast det är ungefär samma sak, men med fler stötar.',
    },
    skylt: {
      name: 'Spåret mot Kupolen', exit: true, walk: [-3.8, -12.2],
      look: '"Kupolen. Lastport 3." Pilen pekar mot värmen.',
      use: g => g.goto('lastporten', 'fromBangard'),
    },
    kupolen: {
      name: 'Kupolen', walk: false,
      look: 'Kupolen. Där inne är det tjugo grader varmt året runt. Här ute är det minus trettio och man får tänka själv.',
      use: 'Jag kommer inte åt den härifrån. Spåret leder dit, förbi tåget.',
    },
    gravare: {
      name: 'Skovelhjulsgrävare', walk: false,
      look: 'En skovelhjulsgrävare. Ingen har rört den på år. Snön har gjort den till ett monument över något ingen minns.',
      use: 'Den är tre våningar hög och full av rost. Nej tack.',
    },
    dronare: {
      name: 'Drönare', walk: false,
      look: 'En patrulldrönare. Den surrar runt som en geting med anställningsavtal.',
      use: 'Jag vinkar inte. Den vet redan att jag är här.',
      items: {jarnstang: 'Jag kastar inte stången efter den. Jag har bara en stång.'},
    },
  },
};
