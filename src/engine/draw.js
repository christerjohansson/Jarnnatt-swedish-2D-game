// Järnnatt – ritverktyg för tecknad serietidningsstil (bläcklinjer, platta färger, skuggning).
window.JN = window.JN || {};
(function (JN) {
  const INK = '#12151d';
  let seed = 1;
  const D = {
    INK, W: 1920, H: 1080, lwk: 1,
    seed(s) { seed = s | 0 || 1; },
    rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; },
    rr(a, b) { return a + (b - a) * D.rnd(); },
    lerp(a, b, t) { return a + (b - a) * t; },
    canvas(w = 1920, h = 1080) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; },

    // polygon med fyllning och bläckkontur
    poly(ctx, pts, fill, {ink = INK, lw = 3, close = true, alpha = 1} = {}) {
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      if (close) ctx.closePath();
      ctx.globalAlpha = alpha;
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (ink && lw) { ctx.strokeStyle = ink; ctx.lineWidth = lw * D.lwk; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
      ctx.globalAlpha = 1;
    },
    // mjuk form: punkter som går genom kvadratiska kurvor (organiska konturer)
    blob(ctx, pts, fill, {ink = INK, lw = 3, alpha = 1} = {}) {
      const n = pts.length; ctx.beginPath();
      const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      let m = mid(pts[n - 1], pts[0]); ctx.moveTo(m[0], m[1]);
      for (let i = 0; i < n; i++) { const p = pts[i], q = mid(p, pts[(i + 1) % n]); ctx.quadraticCurveTo(p[0], p[1], q[0], q[1]); }
      ctx.closePath(); ctx.globalAlpha = alpha;
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (ink && lw) { ctx.strokeStyle = ink; ctx.lineWidth = lw * D.lwk; ctx.lineJoin = 'round'; ctx.stroke(); }
      ctx.globalAlpha = 1;
    },
    line(ctx, pts, {ink = INK, lw = 3, alpha = 1, dash} = {}) {
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.globalAlpha = alpha; ctx.strokeStyle = ink; ctx.lineWidth = lw * D.lwk; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (dash) ctx.setLineDash(dash); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    },
    curve(ctx, a, c, b, {ink = INK, lw = 3, alpha = 1} = {}) {
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(c[0], c[1], b[0], b[1]);
      ctx.globalAlpha = alpha; ctx.strokeStyle = ink; ctx.lineWidth = lw * D.lwk; ctx.lineCap = 'round'; ctx.stroke(); ctx.globalAlpha = 1;
    },
    rect(ctx, x, y, w, h, fill, o = {}) { D.poly(ctx, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, o); },
    ellipse(ctx, x, y, rx, ry, fill, {ink = INK, lw = 3, alpha = 1, rot = 0, a0 = 0, a1 = Math.PI * 2} = {}) {
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, a0, a1); ctx.globalAlpha = alpha;
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (ink && lw) { ctx.strokeStyle = ink; ctx.lineWidth = lw * D.lwk; ctx.stroke(); }
      ctx.globalAlpha = 1;
    },
    // avsmalnande lem mellan två punkter (kapsel)
    limb(ctx, a, b, w1, w2, fill, {ink = INK, lw = 2.5} = {}) {
      const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
      const ang = Math.atan2(dy, dx);
      ctx.beginPath();
      ctx.moveTo(a[0] + nx * w1 / 2, a[1] + ny * w1 / 2);
      ctx.lineTo(b[0] + nx * w2 / 2, b[1] + ny * w2 / 2);
      ctx.arc(b[0], b[1], w2 / 2, ang + Math.PI / 2, ang - Math.PI / 2, true);
      ctx.lineTo(a[0] - nx * w1 / 2, a[1] - ny * w1 / 2);
      ctx.arc(a[0], a[1], w1 / 2, ang - Math.PI / 2, ang + Math.PI / 2, true);
      ctx.closePath();
      ctx.fillStyle = fill; ctx.fill();
      if (ink && lw) { ctx.strokeStyle = ink; ctx.lineWidth = lw * D.lwk; ctx.lineJoin = 'round'; ctx.stroke(); }
    },
    // skraffering inom en klippyta
    hatch(ctx, clip, {angle = -.8, gap = 9, ink = INK, lw = 1.4, alpha = .45, x0 = 0, y0 = 0, x1 = 1920, y1 = 1080} = {}) {
      ctx.save(); ctx.beginPath(); clip(ctx); ctx.clip();
      ctx.globalAlpha = alpha; ctx.strokeStyle = ink; ctx.lineWidth = lw * D.lwk;
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + 10;
      const ca = Math.cos(angle), sa = Math.sin(angle);
      ctx.beginPath();
      for (let d = -R; d <= R; d += gap) {
        const px = cx - sa * d, py = cy + ca * d;
        ctx.moveTo(px - ca * R, py - sa * R); ctx.lineTo(px + ca * R, py + sa * R);
      }
      ctx.stroke(); ctx.restore();
    },
    polyPath(pts) { return ctx => { ctx.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]); ctx.closePath(); }; },
    // ljussken (additivt)
    glow(ctx, x, y, r, color, alpha = 1) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = alpha; ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
    },
    // ljuskägla på marken
    pool(ctx, x, y, rx, ry, color, alpha = .5) {
      ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = alpha; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    },
    vgrad(ctx, y0, y1, stops) { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([t, c]) => g.addColorStop(t, c)); return g; },

    // natthimmel med norrsken och stjärnor
    sky(ctx, {top = '#060b18', mid = '#12203a', hor = '#3c4d68', horizon = 600, aurora = true, x0 = 0, x1 = 1920, glowX, glowColor = 'rgba(255,140,60,.55)'} = {}) {
      ctx.fillStyle = D.vgrad(ctx, 0, horizon, [[0, top], [.55, mid], [1, hor]]); ctx.fillRect(x0, 0, x1 - x0, horizon + 2);
      for (let i = 0; i < 260; i++) {
        const x = D.rr(x0, x1), y = D.rr(0, horizon * .75), r = D.rnd() < .08 ? 1.6 : .9;
        ctx.globalAlpha = D.rr(.3, .9) * (1 - y / horizon); ctx.fillStyle = '#dfe8ff'; ctx.fillRect(x, y, r, r);
      }
      ctx.globalAlpha = 1;
      if (aurora) D.aurora(ctx, x0, x1, horizon);
      if (glowX != null) {
        const g = ctx.createRadialGradient(glowX, horizon, 0, glowX, horizon, 520);
        g.addColorStop(0, glowColor); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(glowX - 520, horizon - 520, 1040, 540); ctx.restore();
      }
    },
    aurora(ctx, x0, x1, horizon) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const bands = [{c: [80, 230, 160], y: .14, h: .34, a: .32, xs: .42}, {c: [110, 120, 220], y: .05, h: .22, a: .16, xs: .55}];
      for (const b of bands) for (let x = x0; x < x1; x += 3) {
        const u = x / 1920;
        const shape = Math.max(0, Math.sin(u * 5.2 + 1.1) * .6 + Math.sin(u * 11.3) * .25 + .25) * (u > b.xs ? 1 : Math.max(0, (u - b.xs + .25) * 4));
        if (shape <= 0) continue;
        const wav = Math.sin(u * 9 + Math.sin(u * 23)) * horizon * .05;
        const yt = horizon * b.y + wav, yb = yt + horizon * b.h * (.6 + .4 * Math.sin(u * 17));
        const streak = .5 + .5 * Math.sin(x * .9) * Math.sin(x * .13);
        const g = ctx.createLinearGradient(0, yt, 0, yb);
        g.addColorStop(0, `rgba(${b.c},0)`); g.addColorStop(.7, `rgba(${b.c},${b.a * shape * (.5 + .5 * streak)})`); g.addColorStop(1, `rgba(${b.c},0)`);
        ctx.fillStyle = g; ctx.fillRect(x, yt, 3, yb - yt);
      }
      ctx.restore();
    },
    // fjällsilhuett
    ridge(ctx, y, amp, color, x0 = 0, x1 = 1920, freq = .004, seedOff = 0, ink = false) {
      const pts = [[x0, 1080]];
      for (let x = x0; x <= x1; x += 12) {
        const n = Math.sin(x * freq + seedOff) * .5 + Math.sin(x * freq * 2.7 + seedOff * 2) * .3 + Math.sin(x * freq * 6.1 + seedOff) * .2;
        pts.push([x, y - amp * (.5 + .5 * n)]);
      }
      pts.push([x1, 1080]);
      D.poly(ctx, pts, color, {ink: ink ? INK : null, lw: 2});
    },
    // björk (tecknad)
    birch(ctx, x, y, h, lean = 0, {snow = true} = {}) {
      const segs = 6; let px = x, py = y, w = h * .045, ang = -Math.PI / 2 + lean;
      for (let i = 0; i < segs; i++) {
        const len = h / segs, nx = px + Math.cos(ang) * len, ny = py + Math.sin(ang) * len;
        const w2 = w * .78;
        D.limb(ctx, [px, py], [nx, ny], w, w2, i < 4 ? '#e3ded2' : '#3a2e28', {lw: 2});
        if (i < 4) for (let k = 0; k < 3; k++) {
          const t = D.rnd(), mx = px + (nx - px) * t, my = py + (ny - py) * t;
          D.line(ctx, [[mx - w * .45, my], [mx + D.rr(-.1, .45) * w, my + D.rr(-2, 2)]], {lw: D.rr(1.5, 3), ink: '#1a1612'});
        }
        // grenar
        for (let b = 0; b < 2 + i; b++) {
          const t = D.rnd(), sx = px + (nx - px) * t, sy = py + (ny - py) * t, ba = ang + D.rr(-1.1, 1.1), bl = h * D.rr(.08, .2) * (1 - i / 8);
          const ex = sx + Math.cos(ba) * bl, ey = sy + Math.sin(ba) * bl;
          D.curve(ctx, [sx, sy], [sx + Math.cos(ba + .3) * bl * .5, sy + Math.sin(ba + .3) * bl * .5], [ex, ey], {lw: Math.max(1, w * .25), ink: '#2a211c'});
          D.line(ctx, [[ex, ey], [ex + Math.cos(ba - .5) * bl * .4, ey + Math.sin(ba - .5) * bl * .4]], {lw: 1, ink: '#2a211c'});
        }
        px = nx; py = ny; w = w2; ang += D.rr(-.18, .18);
      }
      if (snow) D.blob(ctx, [[x - h * .12, y + 4], [x, y - h * .03], [x + h * .12, y + 4], [x, y + 8]], '#dde5ee', {lw: 1.5});
    },
    spruce(ctx, x, y, h) {
      for (let i = 0; i < 5; i++) {
        const t = i / 5, w = h * .32 * (1 - t * .8), yy = y - h * t * .82;
        D.poly(ctx, [[x - w, yy], [x, yy - h * .3], [x + w, yy]], '#18262a', {lw: 2});
        D.poly(ctx, [[x - w * .7, yy - h * .08], [x, yy - h * .28], [x + w * .4, yy - h * .12]], '#cfd9e4', {lw: 1.5});
      }
      D.rect(ctx, x - h * .02, y - 2, h * .04, h * .06, '#2a1e18', {lw: 1.5});
    },
    // skylt med text
    sign(ctx, x, y, w, h, lines, {bg = '#d6c9a8', fg = '#2a1f14', font = 'bold 22px Helvetica, Arial, sans-serif', rot = 0, lw = 3} = {}) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      D.rect(ctx, -w / 2, -h / 2, w, h, bg, {lw});
      ctx.fillStyle = fg; ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const lh = h / (lines.length + .5);
      lines.forEach((l, i) => ctx.fillText(l, 0, -h / 2 + lh * (i + .75)));
      ctx.restore();
    },
    // papperskorn + vinjett (förberäknat)
    grainCanvas(size = 256) {
      const c = D.canvas(size, size), g = c.getContext('2d'), img = g.createImageData(size, size);
      for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 22; }
      g.putImageData(img, 0, 0); return c;
    },
    vignette() {
      const c = D.canvas(), g = c.getContext('2d');
      const r = g.createRadialGradient(960, 540, 300, 960, 540, 1150);
      r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(2,4,10,.62)');
      g.fillStyle = r; g.fillRect(0, 0, 1920, 1080); return c;
    },
  };
  JN.D = D;
})(window.JN);
