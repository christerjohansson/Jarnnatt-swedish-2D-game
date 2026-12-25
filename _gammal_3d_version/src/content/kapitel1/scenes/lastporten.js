// Scen 4 – Lastport 3: vägen in i Kupolen.
import * as THREE from 'three';
import * as L from '../../../engine/lib.js';

export default {
  name: 'Lastporten',
  seed: 303,
  camera: {pos: [-3, 2.3, 13], look: [1, 7.2, -14], fov: 54},
  walk: [[-10, -10.2], [10, -10.2], [10, 7], [-10, 7]],
  walkSpeed: 2.8,
  entries: {fromBangard: [-4.8, 1.2, 2.6], default: [-4.8, 1.2, 2.6]},
  ambience: {wind: .14, hum: .03},

  build(ctx, g) {
    const {scene} = ctx;
    scene.fog = new THREE.FogExp2(0x34435a, .0032);
    scene.background = new THREE.Color(0x34435a);
    ctx.sky = L.sky(scene, {glowStrength: 1.2});
    L.ground(scene, (x, z) => (Math.abs(x) < 25 && z > -20) ? 0 : (L.fbm(x * .03, z * .03) - .5) * 3, {size: 400, seg: 120,
      darkFn: (x, z) => Math.abs(x) < 3 && z > -16 ? .5 * (1 - Math.abs(x) / 3) : 0});
    L.railway(scene, new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 40), new THREE.Vector3(0, 0, -17)]));

    // Kupolen bakom porten
    L.domeCity(scene, new THREE.Vector3(0, 0, -124), {});
    // portbyggnaden
    const block = new THREE.Group(); scene.add(block);
    const conc = new THREE.MeshStandardMaterial({color: 0x555a61, roughness: .95});
    L.box(12, 22, 8, conc, -10.5, 11, -17, block); L.box(12, 22, 8, conc, 10.5, 11, -17, block);
    L.box(9.2, 11, 8, conc, 0, 16.5, -17, block);
    for (const x of [-16.6, -4.4, 4.4, 16.6]) L.box(.6, 22.2, 8.4, L.M.dark, x, 11.1, -17, block);
    L.box(33.6, .8, 8.6, L.M.snow, 0, 22.4, -17, block);
    // insidan: varmt ljus
    const inside = new THREE.Mesh(new THREE.PlaneGeometry(9, 11), new THREE.MeshBasicMaterial({color: 0xffb46a}));
    inside.position.set(0, 5.5, -19); scene.add(inside);
    const ig = L.glow(0xff9a45, 26, .4); ig.position.set(0, 5.5, -16); scene.add(ig);
    const il = new THREE.PointLight(0xffa860, 0, 40, 1.6); il.position.set(0, 5, -12); scene.add(il); ctx.obj.insideLight = il;
    // portblad
    const doorM = new THREE.MeshStandardMaterial({color: 0x6a717a, roughness: .55, metalness: .5});
    const dl = new THREE.Group(), dr = new THREE.Group(); scene.add(dl, dr);
    for (const [grp, sx] of [[dl, -1], [dr, 1]]) {
      L.box(4.6, 11, .5, doorM, 0, 5.5, 0, grp);
      for (let y = 1; y < 11; y += 1.6) L.box(4.4, .12, .1, L.M.dark, 0, y, .3, grp);
      for (let k = 0; k < 6; k++) L.box(.62, .5, .08, k % 2 ? L.M.red : new THREE.MeshStandardMaterial({color: 0xd6c34a}), -1.9 + k * .76, .5, .3, grp);
      grp.position.set(sx * 2.3, 0, -12.9);
    }
    ctx.obj.doors = [dl, dr];
    const gateHit = new THREE.Group(); gateHit.add(dl.clone(), dr.clone()); gateHit.children.forEach(c => c.visible = false);
    ctx.hotspot('port', dl); ctx.hotspot('port', dr);
    // skylt ovanför
    const big = L.textPlane(['KUPOLEN', 'LASTPORT 3'], 8, 2.4, {bg: '#1f2a36', fg: '#ffcf8a', font: 'bold 115px Helvetica, Arial', emissive: .9});
    big.position.set(0, 13.8, -12.95); scene.add(big);
    // propagandaskylt med klotter
    const prop = L.textPlane(['TRYGGT.', 'VARMT.', 'TILLSAMMANS.'], 4, 3, {bg: '#c9d6e0', fg: '#1d3550', font: 'bold 125px Helvetica, Arial', extra: (g2, c) => {
      g2.save(); g2.translate(c.width * .5, c.height * .86); g2.rotate(-.06); g2.fillStyle = '#c0281c'; g2.font = 'italic bold 96px "Comic Sans MS", cursive'; g2.fillText('tills malmen tar slut', 0, 0); g2.restore();
    }});
    prop.position.set(-10.5, 5.5, -12.95); scene.add(prop); ctx.hotspot('propaganda', prop);
    // kortläsare
    const scan = new THREE.Group(); scan.position.set(5.6, 0, -9.2); scene.add(scan);
    L.box(.6, 1.4, .4, L.M.steel, 0, .7, 0, scan);
    L.box(.5, .4, .05, L.M.dark, 0, 1.15, .21, scan);
    const lamp = L.glow(0xff3020, .6, 1); lamp.position.set(0, 1.5, .22); scan.add(lamp); ctx.obj.scanLamp = lamp;
    const slot = L.box(.3, .05, .05, new THREE.MeshBasicMaterial({color: 0xffb46a}), 0, .9, .21, scan);
    const sl = new THREE.Mesh(new THREE.PlaneGeometry(.44, .14), new THREE.MeshBasicMaterial({color: 0x9fd8ff}));
    sl.position.set(0, 1.18, .235); scan.add(sl);
    ctx.hotspot('skanner', scan);
    // SVEA-högtalare
    const horn = new THREE.Group(); horn.position.set(-6.5, 10, -12.7); scene.add(horn);
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(.7, .2, 1.2, 16, 1, true), new THREE.MeshStandardMaterial({color: 0xbfc6cf, metalness: .6, roughness: .4, side: THREE.DoubleSide}));
    cone.rotation.x = Math.PI / 2 - .3; horn.add(cone); L.box(.3, .3, .5, L.M.dark, 0, .1, -.5, horn);
    const hornLed = L.glow(0x7fb8ff, .9, .9); hornLed.position.set(0, -.3, .5); horn.add(hornLed); ctx.obj.hornLed = hornLed;
    ctx.hotspot('hogtalare', horn); ctx.anchor('svea', horn);
    // strålkastare på taket
    for (const x of [-12, 12]) {
      const s = L.glow(0xffd6a0, 3.5, .7); s.position.set(x, 21.5, -12.6); scene.add(s);
      const sp = new THREE.SpotLight(0xffd0a0, 260, 45, .45, .6, 1.6); sp.position.set(x, 21, -12); sp.target.position.set(x * .3, 0, 2); scene.add(sp, sp.target);
    }
    // vägvisare tillbaka
    const post = new THREE.Group(); post.position.set(-9.6, 0, 5.2); scene.add(post);
    L.box(.12, 2.2, .12, L.M.wood, 0, 1.1, 0, post);
    const s = L.textPlane(['←  BANGÅRDEN'], 1.6, .4, {bg: '#d6c9a8', fg: '#2a1f14', font: 'bold 130px Helvetica, Arial'}); s.position.set(0, 2.0, .08); s.rotation.y = .6; post.add(s);
    ctx.hotspot('tillbaka', post);
    // drönare
    const drn = L.drone(scene); ctx.obj.drone = drn; ctx.hotspot('dronare', drn);
    L.lamp(scene, 8.5, 0, -2, -1, 0, {intensity: 70});
    const front = new THREE.PointLight(0xffb070, 140, 30, 1.8); front.position.set(0, 7, -6); scene.add(front);

    scene.add(new THREE.HemisphereLight(0x5f78a0, 0x1c222c, .6));
    const moon = new THREE.DirectionalLight(0x9fb7da, .5); moon.position.set(-40, 60, 40); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024);
    Object.assign(moon.shadow.camera, {left: -30, right: 30, top: 30, bottom: -30}); scene.add(moon);
    const snow = L.snowfall(scene, {count: 3500, x: [-20, 20], y: [0, 22], z: [-14, 12]});
    ctx.onUpdate((dt, t) => {
      snow(dt, t); ctx.sky.uniforms.time.value = t;
      drn.position.set(3 + Math.sin(t * .4) * 4, 8 + Math.sin(t * .9) * .5, -5 + Math.cos(t * .3) * 2); drn.rotation.y = Math.sin(t * .4) * .8;
      hornLed.material.opacity = ctx.g.speaking?.id === 'svea' ? .6 + Math.random() * .4 : .5;
    });
    ctx.g = g;
  },

  refresh(g, ctx) {
    const open = g.flag('portOppen');
    ctx.obj.doors[0].position.x = open ? -6.6 : -2.3; ctx.obj.doors[1].position.x = open ? 6.6 : 2.3;
    ctx.obj.insideLight.intensity = open ? 900 : 0;
    ctx.obj.scanLamp.material.color.set(open ? 0x40ff70 : 0xff3020);
  },

  async onEnter(g) {
    if (!g.flag('portIntro')) {
      g.setFlag('portIntro');
      await g.lines([
        ['elin', 'Lastport 3. Här åker malmen in i Kupolen. Eller ut. Det är oklart åt vilket håll en gruva går när man tänker efter.'],
        ['svea', 'Hej! Välkommen till Lastport 3. Kom ihåg att le. Du är på bild.'],
      ]);
    }
  },

  hotspots: {
    port: {
      name: 'Lastport', walk: [0, -9.6],
      look: 'Elva meter stål. Den öppnas för tåg och för folk med malmkort. Jag är varken eller.',
      use: async g => { await g.say('elin', 'Jag knackar.'); g.sound.clank(); await g.wait(400); await g.say('elin', 'Det ekar i ungefär en vecka.'); },
      items: {
        jarnstang: 'Jag har en järnstång. Porten har elva meter stål. Jag tror inte att det blir en jämn match.',
        malmkort: 'Porten har ingen kortläsare. Kortläsaren har en kortläsare. Den står där borta.',
      },
    },
    skanner: {
      name: 'Kortläsare', walk: [4.8, -8.4], face: [5.6, -9.2],
      look: 'En kortläsare. Den har en liten skylt: "Le! Du är på bild."',
      use: async g => {
        g.sound.beep(false);
        await g.say('svea', 'Hej! Jag ser att du inte har något malmkort. Det är helt okej. Det är bara olagligt.');
      },
      items: {
        jarnstang: async g => { await g.say('elin', 'Jag skulle kunna bända upp den.'); await g.say('svea', 'Det skulle jag inte rekommendera. Jag har din bild nu. Fin mössa, förresten.'); },
        korsordstidning: async g => { await g.say('svea', 'Det där är en korsordstidning. Den har ingen behörighet. Men den har fyrtio rutor med ordet "nej" i.'); },
        malmkort: async (g, ctx) => {
          g.sound.beep(true);
          await g.wait(400);
          await g.lines([
            ['svea', 'Välkommen, Bengt-Göran Lahti.'],
            ['svea', 'Du har krympt sedan i morse. Och bytt mössa. Och tappat mustaschen.'],
            ['svea', '...'],
            ['svea', 'Det är helt okej! Vi bejakar personlig utveckling. Bronsnivå godkänd.'],
          ]);
          g.sound.rumble(3);
          const [dl, dr] = ctx.obj.doors;
          for (let i = 0; i <= 60; i++) { const k = L.smooth(i / 60); dl.position.x = -2.3 - 4.3 * k; dr.position.x = 2.3 + 4.3 * k; ctx.obj.insideLight.intensity = 900 * k; await g.wait(33); }
          g.setFlag('portOppen'); g.refresh();
          await g.lines([
            ['gunnar', 'Hon gick på det.'],
            ['elin', 'Hon gick på det lite för lätt.'],
            ['gunnar', 'En maskin som bara vill att siffrorna ska stämma. Den ser det den vill se.'],
            ['elin', 'Precis som malmen i vagnen. Målad slagg och hundrafyra procent.'],
            ['elin', 'Kom, Gunnar. Pappa väntar. Han vet bara inte om det.'],
          ]);
          await g.walkTo(0, -9.8);
          await g.moveObject(g.player, 0, -15, 2.4);
          await g.endChapter({
            title: 'Kapitel 1 · Slut',
            lines: [
              'Elin och Radio-Gunnar är inne i Kupolen. Malmkortet säger att hon heter Bengt-Göran. Hon har kallats värre saker.',
              'Någonstans långt under staden, bortom hiss 9, ställer en mätare fortfarande frågor till maskinerna.',
              '<b>Kapitel 2</b> · En annan stad. En annan röst. Samma natt.',
            ],
            flags: ['elin.iKupolen'],
          });
        },
      },
    },
    hogtalare: {
      name: 'SVEA:s högtalare', walk: [-5.5, -8.5], face: [-6.5, -12.7],
      look: 'SVEA:s högtalare. Den ser vänlig ut. Det är det som är det otäcka.',
      use: g => g.dialog('hogtalare'),
      items: {
        korsordstidning: async g => {
          await g.lines([
            ['elin', 'Fyra bokstäver. Den som ser allt.'],
            ['svea', 'SVEA! Det är ju jag! Vad roligt. Jag ser verkligen allt.'],
            ['svea', 'Till exempel ser jag att du har Bengt-Görans korsordstidning.'],
            ['elin', 'Jag hittade den.'],
            ['svea', 'Det tror jag på! Jag tror på alla. Det är effektivare så.'],
          ]);
        },
        radio: async g => { await g.say('gunnar', 'Ska jag prata med henne? Vi har en historia. Den är ensidig, men lång.'); },
      },
    },
    propaganda: {
      name: 'Propagandaskylt', walk: false,
      look: g => g.lines([
        ['elin', '"Tryggt. Varmt. Tillsammans."'],
        ['elin', 'Och under, med röd sprayfärg: "tills malmen tar slut". Någon här inne tycker som jag.'],
      ]),
      use: 'Jag tar inte bort klottret. Det är det ärligaste i hela Kiruna.',
    },
    dronare: {
      name: 'Drönare', walk: false,
      look: 'Den följer mig med kameran. Jag följer den med blicken. Vi är två om det här.',
      use: 'Den svävar för högt. Och den har säkert en reservdrönare.',
    },
    tillbaka: {
      name: 'Tillbaka till bangården', exit: true, walk: [-9.2, 5.6],
      look: 'Tillbaka mot bangården, vaktkuren och Bengt-Görans korsord.',
      use: g => g.goto('bangarden', 'fromPort'),
    },
  },
};
