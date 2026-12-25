// Järnnatt – 2D-motorn: tecknade scener, figurer, gång, repliker, dialog, inventarie, radio, sparning.
window.JN = window.JN || {};
(function (JN) {
  const D = JN.D, F = JN.Figure;
  const SAVE_KEY = 'jarnnatt.save.v2', GLOBAL_KEY = 'jarnnatt.global.v1';
  const $ = id => document.getElementById(id);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const inPoly = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };

  const svgCur = (svg, x, y, fb) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}") ${x} ${y}, ${fb}`;
  const CUR = {
    def: svgCur('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><circle cx="16" cy="16" r="9" fill="none" stroke="#12151d" stroke-width="5"/><circle cx="16" cy="16" r="9" fill="none" stroke="#ffb46a" stroke-width="2.4"/><circle cx="16" cy="16" r="2.2" fill="#ffb46a" stroke="#12151d"/></svg>', 16, 16, 'crosshair'),
    hot: svgCur('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><g stroke-linecap="round"><path d="M16 2v7M16 23v7M2 16h7M23 16h7" stroke="#12151d" stroke-width="5"/><path d="M16 2v7M16 23v7M2 16h7M23 16h7" stroke="#ffd28f" stroke-width="2.4"/></g><circle cx="16" cy="16" r="7" fill="rgba(255,180,106,.35)" stroke="#12151d" stroke-width="4.5"/><circle cx="16" cy="16" r="7" fill="none" stroke="#ffd28f" stroke-width="2"/></svg>', 16, 16, 'pointer'),
    exit: svgCur('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="32"><rect x="3" y="7" width="26" height="16" rx="2" fill="#d6c9a8" stroke="#12151d" stroke-width="2.5"/><path d="M29 4l9 11-9 11z" fill="#d6c9a8" stroke="#12151d" stroke-width="2.5" stroke-linejoin="round"/><path d="M8 15h18" stroke="#2a1f14" stroke-width="2.5"/></svg>', 20, 15, 'e-resize'),
  };
  // Radio-Gunnar som sänder (ersätter den vanliga vänteanimationen)
  const CUR_RADIO = `<svg viewBox="0 0 58 58"><path class="wave" d="M44 9a10 10 0 0 1 0 14"/><path class="wave w2" d="M48 5a16 16 0 0 1 0 22"/><path class="wave w3" d="M52 1a22 22 0 0 1 0 30"/>
    <line x1="34" y1="22" x2="44" y2="10" stroke="#12151d" stroke-width="4" stroke-linecap="round"/><line x1="34" y1="22" x2="44" y2="10" stroke="#c9ccd2" stroke-width="2" stroke-linecap="round"/>
    <rect x="6" y="20" width="40" height="28" rx="5" fill="#7a6545" stroke="#12151d" stroke-width="3"/><circle cx="18" cy="34" r="8" fill="#2a241c" stroke="#12151d" stroke-width="2"/>
    <g fill="#5a4a34"><circle cx="15" cy="31" r="1.3"/><circle cx="21" cy="31" r="1.3"/><circle cx="15" cy="37" r="1.3"/><circle cx="21" cy="37" r="1.3"/><circle cx="18" cy="34" r="1.3"/></g>
    <rect x="29" y="26" width="13" height="7" rx="1" fill="#f3dca8" stroke="#12151d" stroke-width="1.6"/><rect class="needle" x="31" y="26.5" width="1.8" height="6" fill="#b8261a"/>
    <circle cx="32" cy="41" r="2.6" fill="#2a241c" stroke="#12151d"/><circle cx="39" cy="41" r="2.6" fill="#2a241c" stroke="#12151d"/></svg>`;
  // SVEA:s kameraöga
  const CUR_EYE = `<svg viewBox="0 0 58 58"><g class="eye"><path d="M5 29C14 15 44 15 53 29C44 43 14 43 5 29Z" fill="#eaf1fb" stroke="#12151d" stroke-width="3"/>
    <g class="iris"><circle cx="29" cy="29" r="10" fill="#7fb8ff" stroke="#12151d" stroke-width="2.5"/><circle cx="29" cy="29" r="4.5" fill="#12151d"/><circle cx="32" cy="26" r="1.8" fill="#fff"/></g></g></svg>`;

  class Game {
    constructor({canvas, fast = false}) {
      this.canvas = canvas; this.c = canvas.getContext('2d');
      this.fast = fast; this.sound = new JN.Sound();
      this.chapter = null; this.def = null; this.ctx = null;
      this.state = this.freshState(); this.global = this.loadGlobal();
      this.busy = 0; this.selected = null; this.hover = null; this.mx = 0; this.my = 0; this.vx = 0; this.vy = 0;
      this.t = 0; this.last = performance.now();
      this.grain = D.grainCanvas(); this.vig = D.vignette();
      this.resize(); addEventListener('resize', () => this.resize());
      this.bindInput(); this.bindUI();
      const loop = now => { this.frame(now); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
    }
    freshState() { return {chapterId: null, scene: null, inv: [], flags: {}, pos: null}; }

    // ---------- tillstånd ----------
    flag(k) { return this.state.flags[k]; }
    setFlag(k, v = true) { this.state.flags[k] = v; }
    has(i) { return this.state.inv.includes(i); }
    give(i) {
      if (this.has(i)) return; this.state.inv.push(i); this.renderInventory();
      const el = $('inv').querySelector(`[data-item="${i}"]`); if (el) { el.classList.add('new'); setTimeout(() => el.classList.remove('new'), 1500); }
      this.sound.tone(660, .12, 'triangle', .08); this.sound.tone(990, .2, 'triangle', .08, .1);
    }
    take(i) { this.state.inv = this.state.inv.filter(x => x !== i); if (this.selected === i) this.selected = null; this.renderInventory(); }
    gflag(k) { return this.global[k]; }
    setGlobal(k, v = true) { this.global[k] = v; try { localStorage.setItem(GLOBAL_KEY, JSON.stringify(this.global)); } catch (e) {} }
    loadGlobal() { try { return JSON.parse(localStorage.getItem(GLOBAL_KEY)) || {}; } catch (e) { return {}; } }
    save() {
      if (!this.chapter || !this.player) return;
      this.state.pos = [this.player.x, this.player.y, this.player.facing];
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.state)); } catch (e) {}
    }
    static readSave() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { return null; } }
    static clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }

    // ---------- skärm ----------
    resize() {
      const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr);
      this.canvas.style.width = w + 'px'; this.canvas.style.height = h + 'px';
      const s = Math.min(w / D.W, h / D.H); this.view = {s, ox: (w - D.W * s) / 2, oy: (h - D.H * s) / 2, dpr};
    }
    toScreen(x, y) { const v = this.view; return [v.ox + x * v.s, v.oy + y * v.s]; }
    toVirtual(cx, cy) { const v = this.view; return [(cx - v.ox) / v.s, (cy - v.oy) / v.s]; }

    // ---------- kapitel ----------
    async startChapter(chapter, saved = null) {
      this.chapter = chapter;
      this.state = saved ? saved : {...this.freshState(), chapterId: chapter.id, inv: [...(chapter.startInventory || [])]};
      this.renderInventory(); $('bar').hidden = false;
      if (!saved && chapter.intro) await this.card(chapter.intro);
      await this.goto(saved ? saved.scene : chapter.startScene, saved ? 'load' : 'start');
    }
    async card({title, lines = [], button = 'Fortsätt'}) {
      const c = $('card');
      c.innerHTML = `<div class="card-in"><h2>${title}</h2>${lines.map(l => `<p>${l}</p>`).join('')}${button ? `<button>${button}</button>` : ''}</div>`;
      c.hidden = false; requestAnimationFrame(() => c.classList.add('on'));
      await new Promise(res => { if (this.fast) return setTimeout(res, 30); c.querySelector('button').onclick = () => { this.sound.init(); res(); }; });
      c.classList.remove('on'); await sleep(this.fast ? 10 : 600); c.hidden = true;
    }

    // ---------- scener ----------
    async goto(id, entry = 'default') {
      this.busy++;
      try {
        await this.fade(1);
        if (this.def?.onLeave) this.def.onLeave(this, this.ctx);
        const def = this.chapter.scenes[id]; if (!def) throw new Error('Okänd scen: ' + id);
        this.def = def; this.state.scene = id;
        const ctx = this.ctx = {g: this, obj: {}, actors: {}, layers: [], snow: null};
        D.seed(def.seed || 7);
        const bg = D.canvas(); def.paint(bg.getContext('2d'), ctx, this); ctx.bg = bg;
        for (const L of def.layers || []) {
          const layer = {...L};
          if (L.paint) { const c = D.canvas(); L.paint(c.getContext('2d'), ctx, this); layer.canvas = c; }
          ctx.layers.push(layer);
        }
        for (const [k, a] of Object.entries(def.actors || {})) ctx.actors[k] = {id: k, phase: 0, t: 0, visible: true, view: 'side', facing: 1, ...a};
        const hero = this.chapter.hero;
        const e = entry === 'load' && this.state.pos ? this.state.pos : (def.entries[entry] || def.entries.default);
        this.player = ctx.actors[hero.id] = {id: hero.id, design: hero.design, x: e[0], y: e[1], facing: e[2] || 1, view: e[3] || 'side', phase: 0, t: 0, visible: !def.hidePlayer};
        if (def.snow) ctx.snow = this.makeSnow(def.snow);
        this.walkTarget = null; this.movers = [];
        this.sound.ambience(def.ambience || {wind: .12});
        def.refresh?.(this, ctx);
        this.selected = null; this.renderInventory(); this.updateRadioButton(); this.save();
        await this.fade(0);
        if (def.onEnter) await def.onEnter(this, entry, ctx);
      } finally { this.busy--; this.updateCursor(); }
    }
    async fade(to) { $('fade').style.opacity = to; await sleep(this.fast ? 20 : 600); }
    makeSnow({count = 260, area = [0, 0, 1920, 1080]}) {
      const p = []; for (let i = 0; i < count; i++) p.push({x: D.rr(area[0], area[2]), y: D.rr(area[1], area[3]), z: Math.random(), w: Math.random() * 6});
      return {p, area};
    }
    depthScale(y) {
      const [[y0, s0], [y1, s1]] = this.def.depth || [[0, 1], [1080, 1]];
      return s0 + (s1 - s0) * Math.max(0, Math.min(1, (y - y0) / (y1 - y0))) * 1 + 0 * (y > y1 ? (y - y1) / (y1 - y0) * (s1 - s0) : 0);
    }

    // ---------- huvudloop ----------
    frame(now) {
      const dt = Math.min(.05, (now - this.last) / 1000); this.last = now; this.t += dt;
      const c = this.c, v = this.view;
      c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#05080e'; c.fillRect(0, 0, this.canvas.width, this.canvas.height);
      if (!this.ctx) return;
      this.stepWalk(dt); for (const m of [...this.movers]) m(dt);
      c.setTransform(v.dpr * v.s, 0, 0, v.dpr * v.s, v.dpr * v.ox, v.dpr * v.oy);
      c.save(); c.beginPath(); c.rect(0, 0, D.W, D.H); c.clip();
      c.drawImage(this.ctx.bg, 0, 0);
      this.def.under?.(c, this.t, this, this.ctx);
      // djupsortering: lager med baslinje + figurer
      const items = [];
      for (const L of this.ctx.layers) if (!L.when || L.when(this)) items.push({y: L.y, draw: () => L.canvas ? c.drawImage(L.canvas, 0, 0) : L.draw(c, this.t, this, this.ctx)});
      for (const a of Object.values(this.ctx.actors)) if (a.visible) {
        a.t = this.t; a.scale = (a.scaleMul || 1) * this.depthScale(a.y);
        items.push({y: a.y, draw: () => { c.globalAlpha = a.alpha ?? 1; F.draw(c, a); c.globalAlpha = 1; }});
      }
      items.sort((a, b) => a.y - b.y).forEach(i => i.draw());
      this.def.over?.(c, this.t, this, this.ctx);
      if (this.ctx.snow) this.drawSnow(c, dt);
      // efterbehandling: vinjett + korn
      c.drawImage(this.vig, 0, 0);
      c.globalAlpha = .9; c.fillStyle = c.createPattern(this.grain, 'repeat');
      c.save(); c.translate((Math.random() * 256) | 0, (Math.random() * 256) | 0); c.fillRect(-256, -256, D.W + 256, D.H + 256); c.restore(); c.globalAlpha = 1;
      if (this.debugHot) this.drawDebug(c);
      c.restore();
      this.positionSpeech();
      this.updateBusyCursor();
    }
    drawSnow(c, dt) {
      const {p, area} = this.ctx.snow;
      c.fillStyle = '#eef3fa';
      for (const s of p) {
        s.y += (30 + s.z * 70) * dt; s.x += (Math.sin(this.t * .8 + s.w) * 12 + 10) * dt;
        if (s.y > area[3]) { s.y = area[1]; s.x = D.rr(area[0], area[2]); }
        const r = .8 + s.z * 2.2; c.globalAlpha = .35 + s.z * .55; c.beginPath(); c.arc(s.x, s.y, r, 0, 6.283); c.fill();
      }
      c.globalAlpha = 1;
    }
    drawDebug(c) {
      c.save(); c.lineWidth = 2;
      c.strokeStyle = '#0f0'; c.beginPath(); this.def.walk.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.stroke();
      c.strokeStyle = '#f0f'; for (const [id, h] of Object.entries(this.def.hotspots)) { const a = this.hotArea(id); if (!a) continue; c.beginPath(); a.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.stroke(); c.fillStyle = '#f0f'; c.font = '16px sans-serif'; c.fillText(id, a[0][0], a[0][1]); }
      c.restore();
    }

    // ---------- gång ----------
    clampWalk(x, y) {
      const poly = this.def.walk; if (inPoly(poly, x, y)) return [x, y];
      let best = null, bd = 1e12;
      for (let i = 0; i < poly.length; i++) {
        const [ax, ay] = poly[i], [bx, by] = poly[(i + 1) % poly.length], vx = bx - ax, vy = by - ay;
        const t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy))), px = ax + vx * t, py = ay + vy * t, d = (px - x) ** 2 + (py - y) ** 2;
        if (d < bd) { bd = d; best = [px, py]; }
      }
      const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length, cy = poly.reduce((s, p) => s + p[1], 0) / poly.length;
      return [best[0] + (cx - best[0]) * .02, best[1] + (cy - best[1]) * .02];
    }
    walkTo(x, y) {
      const [tx, ty] = this.clampWalk(x, y);
      if (this.walkResolve) this.walkResolve(false);
      return new Promise(res => { this.walkTarget = [tx, ty]; this.walkResolve = res; });
    }
    stepActor(a, target, dt, speed) {
      const dx = target[0] - a.x, dy = (target[1] - a.y), dist = Math.hypot(dx, dy * 1.6);
      if (dist < 2) { a.moving = false; return true; }
      const sc = this.depthScale(a.y), v = speed * sc * (this.fast ? 25 : 1) * dt;
      const k = Math.min(1, v / dist); a.x += dx * k; a.y += dy * k; a.moving = true;
      a.phase += dt * 7.5 * (this.fast ? 0 : 1) + (this.fast ? .3 : 0);
      if (Math.abs(dx) > Math.abs(dy) * 1.2) { a.view = 'side'; a.facing = dx > 0 ? 1 : -1; }
      else a.view = dy < 0 ? 'back' : 'front';
      return false;
    }
    stepWalk(dt) {
      const p = this.player; if (!p) return;
      if (this.walkTarget) {
        if (this.stepActor(p, this.walkTarget, dt, this.def.walkSpeed || 260)) {
          this.walkTarget = null; p.moving = false; if (p.view === 'back') p.view = 'side';
          const r = this.walkResolve; this.walkResolve = null; r && r(true);
        }
      } else p.moving = false;
    }
    async face(dir) {
      const p = this.player;
      if (dir === 'front' || dir === 'back') { p.view = dir; return; }
      if (Array.isArray(dir)) { const dx = dir[0] - p.x; if (Math.abs(dx) < 30 && dir[1] < p.y) p.view = 'back'; else { p.view = 'side'; p.facing = dx >= 0 ? 1 : -1; } }
      else if (dir === 'left' || dir === 'right') { p.view = 'side'; p.facing = dir === 'left' ? -1 : 1; }
      await sleep(this.fast ? 0 : 120);
    }
    moveObject(a, x, y, speed = 200) {
      return new Promise(res => {
        const fn = dt => { if (this.stepActor(a, [x, y], dt, speed)) { a.moving = false; this.movers = this.movers.filter(m => m !== fn); res(); } };
        this.movers.push(fn);
      });
    }
    wait(ms) { return sleep(this.fast ? Math.min(ms, 15) : ms); }

    // ---------- repliker ----------
    speaker(who) { if (who === 'hero') who = this.chapter.hero.id; return {id: who, ...(this.chapter.speakers[who] || {name: who, color: '#fff'})}; }
    async say(who, text) {
      const sp = this.speaker(who), el = $('speech');
      const actor = this.anchorActor(sp);
      const isHero = sp.id === this.chapter.hero.id;
      el.className = [isHero ? 'hero' : '', sp.style || '', actor ? '' : 'top'].join(' ').trim();
      el.style.setProperty('--who', sp.color);
      el.innerHTML = `<span class="who">${sp.name}</span>` + text; el.hidden = false;
      this.speaking = sp; if (actor) actor.talk = true;
      this.positionSpeech();
      if (sp.blip) this.sound.tone(sp.blip, .05, 'square', .025);
      const ms = this.fast ? 4 : Math.max(1500, 700 + text.length * 52);
      await new Promise(res => { const t = setTimeout(res, ms); this.skip = () => { clearTimeout(t); res(); }; });
      this.skip = null; el.hidden = true; this.speaking = null; if (actor) actor.talk = false;
      await sleep(this.fast ? 0 : 120);
    }
    async lines(arr) { for (const [w, t] of arr) await this.say(w, t); }
    anchorActor(sp) {
      if (!this.ctx) return null;
      const name = sp.anchor === undefined ? sp.id : sp.anchor;
      if (name === false) return null;
      const a = this.ctx.actors[name];
      if (a && a.visible) return a;
      const pt = this.def.anchors?.[name];
      return pt ? {x: pt[0], y: pt[1], fixed: true} : null;
    }
    positionSpeech() {
      const el = $('speech'); if (el.hidden || !this.speaking) return;
      const a = this.anchorActor(this.speaking);
      if (!a) { el.style.left = '50%'; el.style.top = '7%'; return; }
      const vy = a.fixed ? a.y : F.headTop(a) - 10;
      const [sx, sy] = this.toScreen(a.x, vy), w = el.offsetWidth, h = el.offsetHeight;
      const left = Math.max(w / 2 + 12, Math.min(innerWidth - w / 2 - 12, sx + w * .18));
      el.style.left = left + 'px';
      el.style.top = Math.max(h + 12, Math.min(innerHeight - 100, sy - 24)) + 'px';
      const tail = Math.max(14, Math.min(w - 14, sx - (left - w / 2)));
      el.style.setProperty('--tail', tail + 'px');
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
          const o = opts[await this.choose(opts.map(o => o.t))];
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
      box.innerHTML = options.map((t, i) => `<button data-i="${i}">${t}</button>`).join(''); box.hidden = false;
      if (this.fast && this.autoChoose) { box.hidden = true; return Promise.resolve(this.autoChoose(options)); }
      return new Promise(res => { box.onclick = e => { const b = e.target.closest('button'); if (!b) return; box.hidden = true; box.onclick = null; this.sound.tone(520, .05, 'square', .03); res(+b.dataset.i); }; });
    }

    // ---------- interaktion ----------
    hotArea(id) {
      const h = this.def.hotspots[id]; if (!h) return null;
      if (h.actor) { const a = this.ctx.actors[h.actor]; if (!a || !a.visible) return null; const [x0, y0, x1, y1] = F.bounds({...a, scale: this.depthScale(a.y) * (a.scaleMul || 1)}); return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; }
      return typeof h.area === 'function' ? h.area(this, this.ctx) : h.area;
    }
    pickHot(x, y) {
      const ids = Object.keys(this.def.hotspots).filter(id => { const h = this.def.hotspots[id]; return !h.when || h.when(this); });
      // figurer först, sedan i omvänd ordning (senast definierade ligger överst)
      ids.sort((a, b) => (this.def.hotspots[b].actor ? 1 : 0) - (this.def.hotspots[a].actor ? 1 : 0) || (this.def.hotspots[a].z || 0) - (this.def.hotspots[b].z || 0));
      for (const id of ids.reverse()) { const a = this.hotArea(id); if (a && inPoly(a, x, y)) return id; }
      return null;
    }
    async run(h, fallback) {
      if (h == null) h = fallback;
      if (typeof h === 'string') return this.say('hero', h);
      if (Array.isArray(h)) { for (const x of h) await this.run(x); return; }
      if (typeof h === 'function') return h(this, this.ctx);
    }
    async interact(id, verb = 'use', item = null, point = null) {
      const h = this.def.hotspots[id]; if (!h) return;
      this.busy++;
      try {
        const area = this.hotArea(id) || [[this.player.x, this.player.y]];
        const cx = area.reduce((s, p) => s + p[0], 0) / area.length, cy = area.reduce((s, p) => s + p[1], 0) / area.length;
        if (verb !== 'look' && h.walk !== false) {
          const wp = (typeof h.walk === 'function' ? h.walk(this, this.ctx) : h.walk) || (point ? point : [cx, cy]);
          await this.walkTo(wp[0], wp[1]);
        }
        await this.face(h.face || [cx, cy]);
        const Dft = this.chapter.defaults;
        if (verb === 'look') await this.run(h.look, pick(Dft.look));
        else if (item) await this.run(h.items?.[item] ?? h.anyItem, pick(Dft.item(this.chapter.items[item].name, h.name)));
        else await this.run(h.use ?? h.talk, pick(Dft.use));
      } finally { this.busy--; this.selected = null; this.renderInventory(); this.refresh(); this.save(); }
    }
    refresh() { this.def?.refresh?.(this, this.ctx); this.updateRadioButton(); this.updateCursor(); }

    // ---------- inmatning ----------
    bindInput() {
      const c = this.canvas;
      const setMouse = e => { this.mx = e.clientX; this.my = e.clientY; [this.vx, this.vy] = this.toVirtual(e.clientX, e.clientY); };
      addEventListener('pointermove', e => { this.mx = e.clientX; this.my = e.clientY; });
      c.addEventListener('pointermove', e => { setMouse(e); this.hover = (this.busy || !this.ctx) ? null : this.pickHot(this.vx, this.vy); this.updateCursor(); });
      c.addEventListener('contextmenu', e => e.preventDefault());
      let longT = null;
      c.addEventListener('pointerdown', e => {
        this.sound.init();
        if (this.skip) { this.skip(); return; }
        if (this.busy || !this.ctx) return;
        setMouse(e); const hit = this.pickHot(this.vx, this.vy), pt = [this.vx, this.vy];
        if (e.pointerType === 'touch') {
          longT = setTimeout(() => { longT = null; if (hit) this.interact(hit, 'look'); }, 520);
          c.addEventListener('pointerup', () => { if (longT) { clearTimeout(longT); longT = null; this.click(hit, pt, 0); } }, {once: true});
          return;
        }
        this.click(hit, pt, e.button);
      });
      addEventListener('keydown', e => {
        if ([' ', 'Escape', 'Enter'].includes(e.key) && this.skip) { this.skip(); e.preventDefault(); }
        if (e.key === 'Escape' && this.selected) { this.selected = null; this.renderInventory(); this.updateCursor(); }
        if (e.key === 'F2') this.debugHot = !this.debugHot;
      });
    }
    click(hit, pt, button) {
      if (button === 2) {
        if (this.selected) { this.selected = null; this.renderInventory(); this.updateCursor(); return; }
        if (hit) this.interact(hit, 'look'); return;
      }
      if (hit) { this.interact(hit, this.selected ? 'item' : 'use', this.selected, null); return; }
      if (this.selected) { this.selected = null; this.renderInventory(); this.updateCursor(); return; }
      if (!this.def.hidePlayer) this.walkTo(pt[0], pt[1]);
    }
    updateCursor() {
      const lab = $('label');
      this.updateBusyCursor();
      if (this.busy || !this.ctx) { lab.hidden = true; this.canvas.style.cursor = this.busy ? 'none' : CUR.def; return; }
      const h = this.hover && this.def.hotspots[this.hover];
      let text = this.selected ? `Använd ${this.chapter.items[this.selected].name}` + (h ? ` med ${h.name}` : ' med …') : (h ? h.name : '');
      this.canvas.style.cursor = h ? (h.exit ? CUR.exit : CUR.hot) : CUR.def;
      if (!text) { lab.hidden = true; return; }
      lab.textContent = text; lab.hidden = false; lab.style.left = this.mx + 'px'; lab.style.top = (this.my - 28) + 'px';
    }

    // egen pekare: Radio-Gunnar sänder medan något händer, SVEA:s öga när hon pratar, föremålet när det är valt
    updateBusyCursor() {
      const cur = $('cur'); if (!cur) return;
      let mode = null;
      if (this.busy && this.ctx) mode = this.speaking?.id === 'svea' || this.speaking?.id === 'sveaRadio' ? 'svea' : 'radio';
      else if (this.selected && this.ctx) mode = 'item:' + this.selected;
      if (mode !== this.curMode) {
        this.curMode = mode;
        if (!mode) cur.hidden = true;
        else {
          cur.hidden = false;
          if (mode === 'radio') cur.innerHTML = CUR_RADIO + (this.speaking ? '' : '');
          else if (mode === 'svea') cur.innerHTML = CUR_EYE;
          else cur.innerHTML = `<div style="position:absolute;left:22px;top:20px;width:40px;height:40px;filter:drop-shadow(0 2px 2px #000)">${this.chapter.items[this.selected].icon}</div>`;
        }
      }
      const tip = this.busy && this.skip ? '<div class="tip">klicka för att hoppa över</div>' : '';
      if (mode === 'radio' || mode === 'svea') { const t = cur.querySelector('.tip'); if (!!t !== !!tip) { if (t) t.remove(); else cur.insertAdjacentHTML('beforeend', tip); } }
      cur.style.left = this.mx + 'px'; cur.style.top = this.my + 'px';
    }

    // ---------- UI ----------
    bindUI() {
      $('inv').addEventListener('click', e => {
        const b = e.target.closest('[data-item]'); if (!b || this.busy) return;
        const id = b.dataset.item, it = this.chapter.items[id];
        if (this.selected && this.selected !== id) {
          const combo = this.chapter.combine?.[[this.selected, id].sort().join('+')], sel = this.selected;
          this.selected = null; this.renderInventory(); this.busy++;
          this.run(combo, `${this.chapter.items[sel].name} och ${it.name}? Det blir inget av det.`).finally(() => { this.busy--; this.updateCursor(); });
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
        const b = e.target.closest('[data-item]'), lab = $('label'); if (!b) { lab.hidden = true; return; }
        lab.textContent = this.chapter.items[b.dataset.item].name; lab.hidden = false; lab.style.left = e.clientX + 'px'; lab.style.top = (e.clientY - 34) + 'px';
      });
      $('inv').addEventListener('pointerleave', () => { $('label').hidden = true; });
      $('radioBtn').onclick = () => { if (!this.busy) this.openRadio(); };
      $('menuBtn').onclick = () => this.openMenu();
      const dial = $('dial'); dial.addEventListener('input', () => this.tune(+dial.value));
      $('radioClose').onclick = () => this.closeRadio();
      $('radioListen').onclick = async () => {
        const st = this.currentStation; if (!st) return;
        this.closeRadio(); this.busy++;
        try { await this.run(st.run); } finally { this.busy--; this.save(); this.refresh(); }
      };
    }
    renderInventory() {
      if (!this.chapter) return;
      $('inv').innerHTML = this.state.inv.map(id => { const it = this.chapter.items[id]; return `<button class="item${this.selected === id ? ' sel' : ''}" data-item="${id}" title="${it.name}">${it.icon}</button>`; }).join('');
    }
    updateRadioButton() { $('radioBtn').hidden = !(this.chapter?.radio && this.has(this.chapter.radio.item)); }
    openRadio() { if (!this.chapter.radio) return; this.sound.init(); $('radio').hidden = false; this.tune(+$('dial').value); }
    closeRadio() { $('radio').hidden = true; this.sound.setStatic(0); }
    tune(f) {
      $('freq').textContent = f.toFixed(1) + ' MHz';
      const st = this.chapter.radio.stations.filter(s => !s.when || s.when(this)).map(s => ({s, d: Math.abs(s.f - f)})).sort((a, b) => a.d - b.d)[0];
      const locked = st && st.d <= .25; this.currentStation = locked ? st.s : null;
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
    async endChapter({title, lines, flags = []}) {
      this.busy++;
      flags.forEach(f => this.setGlobal(f)); this.setGlobal(this.chapter.id + '.klar');
      Game.clearSave(); await this.fade(1);
      await this.card({title, lines, button: 'Till titelskärmen'});
      if (!this.fast) location.reload();
    }
  }
  JN.Game = Game;
})(window.JN);
