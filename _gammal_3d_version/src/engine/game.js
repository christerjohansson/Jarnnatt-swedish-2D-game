// Järnnatt – spelmotorns kärna: scener, hotspots, gång, repliker, dialog, inventarie, radio, sparning.
import * as THREE from 'three';
import * as L from './lib.js';
import {createRenderer} from './render.js';
import {Sound} from './audio.js';

const SAVE_KEY = 'jarnnatt.save.v1';
const GLOBAL_KEY = 'jarnnatt.global.v1';
const $ = id => document.getElementById(id);
const wait = ms => new Promise(r => setTimeout(r, ms));
const pick = a => a[Math.floor(Math.random() * a.length)];

export class Game {
  constructor({canvas, fast = false}) {
    this.view = createRenderer(canvas);
    this.canvas = canvas;
    this.sound = new Sound();
    this.fast = fast;
    this.chapter = null; this.def = null; this.ctx = null;
    this.state = this.freshState();
    this.global = this.loadGlobal();
    this.busy = 0; this.selected = null; this.hover = null;
    this.raycaster = new THREE.Raycaster(); this.mouse = new THREE.Vector2();
    this.clock = new THREE.Clock(); this.t = 0;
    this.walkTarget = null; this.walkResolve = null; this.movers = [];
    this.skip = null;
    this.bindInput(); this.bindUI();
    this.view.renderer.setAnimationLoop(() => this.frame());
  }

  freshState() { return {chapterId: null, scene: null, inv: [], flags: {}, pos: null}; }

  // ---------- state ----------
  flag(k) { return this.state.flags[k]; }
  setFlag(k, v = true) { this.state.flags[k] = v; }
  has(item) { return this.state.inv.includes(item); }
  give(item) {
    if (this.has(item)) return;
    this.state.inv.push(item); this.renderInventory();
    const el = $('inv').querySelector(`[data-item="${item}"]`); if (el) { el.classList.add('new'); setTimeout(() => el.classList.remove('new'), 1500); }
    this.sound.tone(660, .12, 'triangle', .08); this.sound.tone(990, .2, 'triangle', .08, .1);
  }
  take(item) { this.state.inv = this.state.inv.filter(i => i !== item); if (this.selected === item) this.selected = null; this.renderInventory(); }
  // flaggor som gäller över alla kapitel (storyns röda tråd)
  gflag(k) { return this.global[k]; }
  setGlobal(k, v = true) { this.global[k] = v; try { localStorage.setItem(GLOBAL_KEY, JSON.stringify(this.global)); } catch (e) {} }
  loadGlobal() { try { return JSON.parse(localStorage.getItem(GLOBAL_KEY)) || {}; } catch (e) { return {}; } }

  save() {
    if (!this.chapter || !this.player) return;
    this.state.pos = [this.player.position.x, this.player.position.z, this.player.rotation.y];
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.state)); } catch (e) {}
  }
  static readSave() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { return null; } }
  static clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }

  // ---------- kapitel ----------
  async startChapter(chapter, saved = null) {
    this.chapter = chapter;
    this.state = saved ? saved : {...this.freshState(), chapterId: chapter.id, inv: [...(chapter.startInventory || [])]};
    this.renderInventory();
    $('bar').hidden = false;
    if (!saved && chapter.intro) await this.card(chapter.intro);
    await this.goto(saved ? saved.scene : chapter.startScene, saved ? 'load' : 'start');
  }

  async card({title, lines = [], button = 'Fortsätt', ms}) {
    const c = $('card');
    c.innerHTML = `<div class="card-in"><h2>${title}</h2>${lines.map(l => `<p>${l}</p>`).join('')}${button ? `<button>${button}</button>` : ''}</div>`;
    c.hidden = false; requestAnimationFrame(() => c.classList.add('on'));
    await new Promise(res => {
      if (this.fast) return setTimeout(res, 50);
      if (button) c.querySelector('button').onclick = () => { this.sound.init(); res(); };
      else setTimeout(res, ms || 3000);
    });
    c.classList.remove('on'); await wait(this.fast ? 10 : 600); c.hidden = true;
  }

  // ---------- scenbyte ----------
  async goto(sceneId, entry = 'default') {
    this.busy++;
    try {
      await this.fade(1);
      if (this.ctx) { this.def.onLeave?.(this); L.disposeScene(this.ctx.scene); }
      const def = this.chapter.scenes[sceneId];
      if (!def) throw new Error('Okänd scen: ' + sceneId);
      this.def = def; this.state.scene = sceneId;
      const scene = new THREE.Scene();
      const cam = new THREE.PerspectiveCamera(def.camera.fov || 45, 16 / 9, .1, 4000);
      cam.position.set(...def.camera.pos); cam.lookAt(new THREE.Vector3(...def.camera.look));
      const ctx = this.ctx = {THREE, L, scene, camera: cam, hot: {}, anchors: {}, obj: {}, updaters: [], g: this};
      ctx.hotspot = (id, obj) => { obj.traverse(o => { o.userData.hotspot = id; }); ctx.hot[id] = obj; return obj; };
      ctx.anchor = (name, obj) => { ctx.anchors[name] = obj; return obj; };
      ctx.onUpdate = fn => ctx.updaters.push(fn);
      L.seedRandom(def.seed || 42);
      def.build(ctx, this);
      // spelaren
      const hero = this.chapter.hero;
      this.player = L.person(hero.look); this.player.traverse(o => { if (o.isMesh) o.castShadow = true; });
      if (def.playerScale) this.player.scale.setScalar(def.playerScale);
      scene.add(this.player); ctx.anchors[hero.id] = this.player;
      const e = entry === 'load' && this.state.pos ? this.state.pos : (def.entries[entry] || def.entries.default);
      this.player.position.set(e[0], def.floorY || 0, e[1]); this.player.rotation.y = e[2] || 0;
      this.player.visible = def.hidePlayer ? false : true;
      this.walkTarget = null; this.movers = [];
      this.view.setView(scene, cam);
      this.sound.ambience(def.ambience || {wind: .12});
      def.refresh?.(this, ctx);
      this.selected = null; this.renderInventory(); this.updateRadioButton();
      this.save();
      await this.fade(0);
      if (def.onEnter) await def.onEnter(this, entry, ctx);
    } finally { this.busy--; this.updateCursor(); }
  }

  async fade(to) {
    const f = $('fade'); f.style.opacity = to;
    await wait(this.fast ? 20 : 650);
  }

  // ---------- huvudloop ----------
  frame() {
    const dt = Math.min(.05, this.clock.getDelta()); this.t += dt;
    if (this.ctx) {
      this.stepWalk(dt);
      for (const m of this.movers) m(dt);
      for (const u of this.ctx.updaters) u(dt, this.t, this);
      this.positionSpeech();
      this.view.render(this.t);
    }
  }

  // ---------- gång ----------
  clampWalk(x, z) {
    const poly = this.def.walk;
    const inside = (() => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, zi] = poly[i], [xj, zj] = poly[j];
      if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; })();
    if (inside) return [x, z];
    let best = null, bd = 1e9;
    for (let i = 0; i < poly.length; i++) {
      const [ax, az] = poly[i], [bx, bz] = poly[(i + 1) % poly.length];
      const vx = bx - ax, vz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)));
      const px = ax + vx * t, pz = az + vz * t, d = (px - x) ** 2 + (pz - z) ** 2;
      if (d < bd) { bd = d; best = [px, pz]; }
    }
    // dra in punkten en aning mot mitten
    const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length, cz = poly.reduce((s, p) => s + p[1], 0) / poly.length;
    return [best[0] + (cx - best[0]) * .02, best[1] + (cz - best[1]) * .02];
  }
  walkTo(x, z) {
    const [tx, tz] = this.clampWalk(x, z);
    if (this.walkResolve) this.walkResolve(false);
    return new Promise(res => { this.walkTarget = new THREE.Vector3(tx, this.player.position.y, tz); this.walkResolve = res; });
  }
  stepWalk(dt) {
    const p = this.player; if (!p) return;
    let moving = false;
    if (this.walkTarget) {
      const d = this.walkTarget.clone().sub(p.position); d.y = 0;
      const dist = d.length(), speed = (this.def.walkSpeed || 2.4) * (this.fast ? 20 : 1);
      if (dist < .05) { this.walkTarget = null; const r = this.walkResolve; this.walkResolve = null; r && r(true); }
      else {
        moving = true;
        const step = Math.min(dist, speed * dt); p.position.addScaledVector(d.normalize(), step);
        const target = Math.atan2(d.x, d.z); let diff = target - p.rotation.y;
        diff = Math.atan2(Math.sin(diff), Math.cos(diff)); p.rotation.y += diff * Math.min(1, dt * 10);
      }
    }
    L.animatePerson(p, dt, moving);
  }
  async face(x, z) {
    const p = this.player, target = Math.atan2(x - p.position.x, z - p.position.z);
    for (let i = 0; i < (this.fast ? 1 : 12); i++) {
      let diff = target - p.rotation.y; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      p.rotation.y += diff * .35; await wait(16);
    }
    if (this.fast) p.rotation.y = target;
  }
  // flytta valfritt objekt (t.ex. en NPC) – med gånganimation om det är en person
  moveObject(obj, x, z, speed = 1.6) {
    return new Promise(res => {
      const fn = dt => {
        const d = new THREE.Vector3(x - obj.position.x, 0, z - obj.position.z), dist = d.length();
        if (dist < .05) { L.animatePerson(obj, dt, false); this.movers = this.movers.filter(m => m !== fn); res(); return; }
        obj.position.addScaledVector(d.normalize(), Math.min(dist, speed * dt * (this.fast ? 20 : 1)));
        obj.rotation.y = Math.atan2(d.x, d.z); L.animatePerson(obj, dt, true);
      };
      this.movers.push(fn);
    });
  }
  wait(ms) { return wait(this.fast ? Math.min(ms, 20) : ms); }

  // ---------- repliker ----------
  speaker(who) {
    if (who === 'hero') who = this.chapter.hero.id;
    return {id: who, ...(this.chapter.speakers[who] || {name: who, color: '#fff'})};
  }
  async say(who, text) {
    const sp = this.speaker(who), el = $('speech');
    el.innerHTML = (sp.anchor === false || !this.anchorFor(sp) ? `<b>${sp.name}</b>` : '') + text;
    el.style.color = sp.color; el.dataset.who = sp.id; el.hidden = false;
    this.positionSpeech(); this.speaking = sp;
    if (sp.blip) this.sound.tone(sp.blip, .05, 'square', .025);
    const ms = this.fast ? 5 : Math.max(1500, 700 + text.length * 52);
    await new Promise(res => { const t = setTimeout(res, ms); this.skip = () => { clearTimeout(t); res(); }; });
    this.skip = null; el.hidden = true; this.speaking = null;
    await wait(this.fast ? 0 : 120);
  }
  // kort: g.lines([['elin','...'],['gunnar','...']])
  async lines(arr) { for (const [w, t] of arr) await this.say(w, t); }
  anchorFor(sp) {
    if (!this.ctx) return null;
    const name = sp.anchor === undefined ? sp.id : sp.anchor;
    return name ? this.ctx.anchors[name] : null;
  }
  positionSpeech() {
    const el = $('speech'); if (el.hidden || !this.speaking) return;
    const a = this.anchorFor(this.speaking), r = this.canvas.getBoundingClientRect();
    if (!a || !a.visible && a !== this.player) { el.style.left = '50%'; el.style.top = '9%'; el.classList.add('top'); return; }
    el.classList.remove('top');
    const v = new THREE.Vector3(); a.getWorldPosition(v); v.y += (this.speaking.lift ?? 2.3) * (a.scale?.y || 1);
    v.project(this.ctx.camera);
    const x = (v.x * .5 + .5) * r.width, y = (-v.y * .5 + .5) * r.height;
    const w = el.offsetWidth, h = el.offsetHeight;
    el.style.left = Math.max(w / 2 + 12, Math.min(r.width - w / 2 - 12, x)) + 'px';
    el.style.top = Math.max(h + 12, Math.min(r.height - 90, y)) + 'px';
  }

  // ---------- dialogträd ----------
  async dialog(id) {
    const d = this.chapter.dialogs[id]; if (!d) return;
    this.busy++;
    try {
      let node = typeof d.start === 'function' ? d.start(this) : d.start;
      const used = this.state.flags['_used_' + id] || (this.state.flags['_used_' + id] = {});
      while (node) {
        const n = d.nodes[node];
        if (n.lines) await this.lines(n.lines);
        if (n.run) await n.run(this);
        if (n.end) break;
        const opts = (n.options || d.nodes[d.hub || 'hub']?.options || []).filter(o => (!o.when || o.when(this)) && !(o.once && used[o.t]));
        if (!opts.length) break;
        const choice = await this.choose(opts.map(o => o.t));
        const o = opts[choice];
        if (o.once) used[o.t] = true;
        if (o.say !== false) await this.say('hero', o.t);
        if (o.run) await o.run(this);
        if (o.end) { if (o.reply) await this.lines(o.reply); break; }
        node = o.go || d.hub || 'hub';
      }
    } finally { this.busy--; this.save(); this.refresh(); }
  }
  choose(options) {
    const box = $('dialog');
    box.innerHTML = options.map((t, i) => `<button data-i="${i}">${t}</button>`).join('');
    box.hidden = false;
    if (this.fast && this.autoChoose) { const i = this.autoChoose(options); box.hidden = true; return Promise.resolve(i); }
    return new Promise(res => {
      box.onclick = e => { const b = e.target.closest('button'); if (!b) return; box.hidden = true; box.onclick = null; this.sound.tone(520, .05, 'square', .03); res(+b.dataset.i); };
    });
  }

  // ---------- interaktion ----------
  hotspotDef(id) { return this.def.hotspots[id]; }
  activeHotspots() {
    return Object.entries(this.ctx.hot).filter(([id]) => { const h = this.def.hotspots[id]; return h && (!h.when || h.when(this)); }).map(([, o]) => o);
  }
  async run(handler, fallback) {
    if (handler == null) handler = fallback;
    if (typeof handler === 'string') return this.say('hero', handler);
    if (Array.isArray(handler)) { for (const h of handler) await this.run(h); return; }
    if (typeof handler === 'function') return handler(this, this.ctx);
  }
  async interact(id, verb = 'use', item = null, point = null) {
    const h = this.hotspotDef(id); if (!h) return;
    this.busy++;
    try {
      const obj = this.ctx.hot[id];
      const center = new THREE.Vector3(); new THREE.Box3().setFromObject(obj).getCenter(center);
      if (verb !== 'look' && h.walk !== false) {
        const wp = h.walk || (point ? [point.x, point.z] : [center.x, center.z]);
        await this.walkTo(wp[0], wp[1]);
      }
      const f = h.face || [center.x, center.z];
      await this.face(f[0], f[1]);
      const D = this.chapter.defaults;
      if (verb === 'look') await this.run(h.look, pick(D.look));
      else if (item) {
        const ih = h.items?.[item] ?? h.anyItem;
        await this.run(ih, pick(D.item(this.chapter.items[item].name, h.name)));
      } else await this.run(h.use ?? h.talk, pick(D.use));
    } finally { this.busy--; this.selected = null; this.renderInventory(); this.refresh(); this.save(); }
  }
  refresh() { this.def?.refresh?.(this, this.ctx); this.updateRadioButton(); this.updateCursor(); }

  // ---------- input ----------
  bindInput() {
    const c = this.canvas;
    const setMouse = e => { const r = c.getBoundingClientRect(); this.mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); this.mx = e.clientX; this.my = e.clientY; };
    const pickHot = () => {
      if (!this.ctx) return null;
      this.raycaster.setFromCamera(this.mouse, this.ctx.camera);
      const hits = this.raycaster.intersectObjects(this.activeHotspots(), true).filter(h => h.object.visible);
      for (const h of hits) { let o = h.object; while (o && !o.userData.hotspot) o = o.parent; if (o) return {id: o.userData.hotspot, point: h.point}; }
      return null;
    };
    const groundPoint = () => {
      this.raycaster.setFromCamera(this.mouse, this.ctx.camera);
      const p = new THREE.Vector3(); return this.raycaster.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -(this.def.floorY || 0)), p) ? p : null;
    };
    c.addEventListener('pointermove', e => { setMouse(e); this.hover = this.busy ? null : pickHot(); this.updateCursor(); });
    c.addEventListener('contextmenu', e => e.preventDefault());
    let pressT = 0, longTimer = null;
    c.addEventListener('pointerdown', e => {
      this.sound.init();
      if (this.skip) { this.skip(); return; }
      if (this.busy || !this.ctx) return;
      setMouse(e);
      const hit = pickHot();
      if (e.pointerType === 'touch') {
        pressT = performance.now();
        longTimer = setTimeout(() => { longTimer = null; if (hit) this.interact(hit.id, 'look'); }, 520);
        c.addEventListener('pointerup', () => { if (longTimer) { clearTimeout(longTimer); longTimer = null; this.click(hit, groundPoint(), 0); } }, {once: true});
        return;
      }
      this.click(hit, groundPoint(), e.button);
    });
    addEventListener('keydown', e => {
      if (e.key === ' ' || e.key === 'Escape' || e.key === 'Enter') { if (this.skip) { this.skip(); e.preventDefault(); } }
      if (e.key === 'Escape' && this.selected) { this.selected = null; this.renderInventory(); this.updateCursor(); }
    });
  }
  click(hit, gp, button) {
    if (button === 2) {
      if (this.selected) { this.selected = null; this.renderInventory(); this.updateCursor(); return; }
      if (hit) this.interact(hit.id, 'look');
      return;
    }
    if (hit) { this.interact(hit.id, this.selected ? 'item' : 'use', this.selected, hit.point); return; }
    if (this.selected) { this.selected = null; this.renderInventory(); this.updateCursor(); return; }
    if (gp && !this.def.hidePlayer) this.walkTo(gp.x, gp.z);
  }
  updateCursor() {
    const lab = $('label');
    if (this.busy || !this.ctx) { lab.hidden = true; this.canvas.style.cursor = this.busy ? 'wait' : 'default'; return; }
    const h = this.hover && this.hotspotDef(this.hover.id);
    let text = '';
    if (this.selected) text = `Använd ${this.chapter.items[this.selected].name}` + (h ? ` med ${h.name}` : ' med …');
    else if (h) text = h.name;
    this.canvas.style.cursor = h ? (h.exit ? 'e-resize' : 'pointer') : (this.selected ? 'copy' : 'crosshair');
    if (!text) { lab.hidden = true; return; }
    lab.textContent = text; lab.hidden = false;
    lab.style.left = (this.mx || 0) + 'px'; lab.style.top = ((this.my || 0) - 28) + 'px';
  }

  // ---------- UI: inventarie, radio, meny ----------
  bindUI() {
    $('inv').addEventListener('click', e => {
      const b = e.target.closest('[data-item]'); if (!b || this.busy) return;
      const id = b.dataset.item, it = this.chapter.items[id];
      if (this.selected && this.selected !== id) {
        const combo = this.chapter.combine?.[[this.selected, id].sort().join('+')];
        const sel = this.selected; this.selected = null; this.renderInventory();
        this.busy++; this.run(combo, `${this.chapter.items[sel].name} och ${it.name}? Det blir inget av det.`).finally(() => { this.busy--; this.updateCursor(); });
        return;
      }
      if (it.onClick) { this.selected = null; this.renderInventory(); this.busy++; this.run(it.onClick).finally(() => { this.busy--; this.updateCursor(); }); return; }
      this.selected = this.selected === id ? null : id; this.renderInventory(); this.updateCursor();
    });
    $('inv').addEventListener('contextmenu', e => {
      e.preventDefault(); const b = e.target.closest('[data-item]'); if (!b || this.busy) return;
      this.busy++; this.run(this.chapter.items[b.dataset.item].look).finally(() => { this.busy--; this.updateCursor(); });
    });
    $('inv').addEventListener('pointermove', e => {
      const b = e.target.closest('[data-item]'); const lab = $('label');
      if (!b) { lab.hidden = true; return; }
      lab.textContent = this.chapter.items[b.dataset.item].name; lab.hidden = false; lab.style.left = e.clientX + 'px'; lab.style.top = (e.clientY - 34) + 'px';
    });
    $('inv').addEventListener('pointerleave', () => { $('label').hidden = true; });
    $('radioBtn').onclick = () => { if (!this.busy) this.openRadio(); };
    $('menuBtn').onclick = () => this.openMenu();
    const dial = $('dial');
    dial.addEventListener('input', () => this.tune(+dial.value));
    $('radioClose').onclick = () => this.closeRadio();
    $('radioListen').onclick = async () => {
      const st = this.currentStation; if (!st) return;
      this.closeRadio(); this.busy++;
      try { await this.run(st.run); } finally { this.busy--; this.save(); this.refresh(); }
    };
  }
  renderInventory() {
    if (!this.chapter) return;
    $('inv').innerHTML = this.state.inv.map(id => {
      const it = this.chapter.items[id];
      return `<button class="item${this.selected === id ? ' sel' : ''}" data-item="${id}" title="${it.name}">${it.icon}</button>`;
    }).join('');
  }
  updateRadioButton() { $('radioBtn').hidden = !(this.chapter?.radio && this.has(this.chapter.radio.item)); }
  openRadio() {
    if (!this.chapter.radio) return;
    this.sound.init();
    $('radio').hidden = false; this.radioOpen = true;
    this.tune(+$('dial').value);
  }
  closeRadio() { $('radio').hidden = true; this.radioOpen = false; this.sound.setStatic(0); }
  stations() { return this.chapter.radio.stations.filter(s => !s.when || s.when(this)); }
  tune(f) {
    $('freq').textContent = f.toFixed(1) + ' MHz';
    const st = this.stations().map(s => ({s, d: Math.abs(s.f - f)})).sort((a, b) => a.d - b.d)[0];
    const locked = st && st.d <= .25;
    this.currentStation = locked ? st.s : null;
    $('station').textContent = locked ? st.s.name : (st && st.d < 1 ? '…något där…' : 'brus');
    $('radioListen').disabled = !locked;
    $('needle').style.left = ((f - 87.5) / (108 - 87.5) * 100) + '%';
    this.sound.setStatic(locked ? .01 : Math.min(.12, .03 + (st ? st.d : 3) * .03));
  }
  openMenu() {
    const m = $('menu'); m.hidden = !m.hidden;
    m.querySelector('[data-a=sound]').textContent = 'Ljud: ' + (this.sound.enabled ? 'på' : 'av');
    m.onclick = e => {
      const a = e.target.dataset.a; if (!a) return;
      if (a === 'close') m.hidden = true;
      if (a === 'sound') { this.sound.setEnabled(!this.sound.enabled); e.target.textContent = 'Ljud: ' + (this.sound.enabled ? 'på' : 'av'); }
      if (a === 'help') { m.hidden = true; $('help').hidden = false; }
      if (a === 'title') { this.save(); location.reload(); }
    };
    $('help').onclick = () => { $('help').hidden = true; };
  }

  // ---------- kapitelslut ----------
  async endChapter({title, lines, flags = []}) {
    this.busy++;
    flags.forEach(f => this.setGlobal(f));
    this.setGlobal(this.chapter.id + '.klar');
    Game.clearSave();
    await this.fade(1);
    await this.card({title, lines, button: 'Till titelskärmen'});
    if (!this.fast) location.reload();
  }
}
