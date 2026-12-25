// Järnnatt – tecknade figurer med realistiska serieproportioner (ca 7,5 huvudlängder).
// Ritas procedurellt: sidovy (gång åt vänster/höger), framifrån och bakifrån. Egen design.
window.JN = window.JN || {};
(function (JN) {
  const D = JN.D, INK = D.INK;
  const rad = d => d * Math.PI / 180;
  const add = (p, len, ang) => [p[0] + Math.sin(ang) * len, p[1] + Math.cos(ang) * len];

  const DESIGNS = {
    elin: {
      height: 1, coat: '#3a4a5c', coatShade: '#26313f', coatLight: '#55697e', fur: '#cdbb9c', furShade: '#9c8a6e',
      hat: '#c4552a', hatShade: '#8e3a1c', scarf: '#6e2b26', scarfShade: '#4a1b18',
      pants: '#2c3038', pantsShade: '#1d2026', boots: '#4a3424', bootsShade: '#2e2016',
      skin: '#e6bda2', skinShade: '#c0907a', hair: '#5a3a24', hairShade: '#3a2414', gloves: '#2a2622',
      pack: '#6e5634', packShade: '#4a3920', hem: -36, belly: 0, beanie: true, braid: true, pack_: true,
    },
    vakt: {
      height: 1.03, coat: '#2f3e58', coatShade: '#1f2a3e', coatLight: '#4a5c7c', fur: '#3a3a3a', furShade: '#262626',
      hat: '#2a3650', hatShade: '#1a2234', scarf: '#2f3e58', scarfShade: '#1f2a3e', band: '#d8c24a',
      pants: '#23262d', pantsShade: '#16181d', boots: '#1e1e1e', bootsShade: '#0e0e0e',
      skin: '#deae92', skinShade: '#b4826c', hair: '#8a7a6a', hairShade: '#5e5246', gloves: '#deae92',
      hem: -44, belly: 3.2, cap: true, mustache: true,
    },
    aina: { // lastkajsarbetare, äldre, orange overall och bygghjälm
      height: .96, coat: '#c8642a', coatShade: '#8e4219', coatLight: '#e8925a', fur: '#c8642a', furShade: '#8e4219',
      hat: '#e2c23a', hatShade: '#b0901c', scarf: '#c8642a', scarfShade: '#8e4219', band: '#e6e4da',
      pants: '#b45a26', pantsShade: '#7e3c16', boots: '#2a2620', bootsShade: '#16140f',
      skin: '#e2b39c', skinShade: '#ba8a74', hair: '#bdb6aa', hairShade: '#8e877c', gloves: '#3a3a34',
      hem: -48, belly: 1.2, helmet: true, noScarf: true,
    },
    kalle: { // korvkioskägaren, flint och förkläde
      height: 1.0, coat: '#4a6a7a', coatShade: '#324a56', coatLight: '#6a8a9a', fur: '#4a6a7a', furShade: '#324a56',
      hat: '#4a6a7a', hatShade: '#324a56', scarf: '#4a6a7a', scarfShade: '#324a56', apron: '#efebe0',
      pants: '#2a2d33', pantsShade: '#1a1c20', boots: '#222', bootsShade: '#111',
      skin: '#e8b89c', skinShade: '#c08870', hair: '#3a2a20', hairShade: '#241810', gloves: '#e8b89c',
      hem: -48, belly: 4.2, bald: true, noScarf: true,
    },
    siri: { // Tjälens ledare, före detta sprängare
      height: 1.01, coat: '#4a3428', coatShade: '#2e1e16', coatLight: '#6e5040', fur: '#4a3428', furShade: '#2e1e16',
      hat: '#2a2a2a', hatShade: '#1a1a1a', scarf: '#5a6a3a', scarfShade: '#3a4624',
      pants: '#22252c', pantsShade: '#15171c', boots: '#1e1a16', bootsShade: '#0e0c0a',
      skin: '#dcae94', skinShade: '#b4826c', hair: '#1c1814', hairShade: '#0e0c0a', gloves: '#2a2018',
      hem: -42, belly: 0, shortHair: true, goggles: true,
    },
  };

  // ------- ledpositioner i sidovy (enhet: figuren är 100 hög, fötter i y=0, ansiktet åt +x) -------
  function rig(a, d) {
    const p = a.phase || 0, walk = a.moving ? 1 : 0;
    const pry = a.pose === 'pry' ? (a.pryK || 0) : -1;           // 0..1 = hävstångens läge
    const bob = walk ? -1.3 * Math.abs(Math.cos(p)) + .6 : (pry >= 0 ? 3.5 + pry * 2 : 0);
    const hip = [pry >= 0 ? -3 : 0, -50 + bob];
    const legs = [0, Math.PI].map(off => {
      const q = p + off;
      let th = walk ? rad(26 * Math.sin(q)) : rad(off ? -4 : 5);
      let bend = walk ? rad(6 + 42 * Math.pow(Math.max(0, Math.cos(q)), 1.3)) : rad(4);
      if (pry >= 0) { th = off ? rad(-22) : rad(30); bend = off ? rad(8) : rad(46 + pry * 8); }        // utfallssteg
      else if (a.pose === 'reach') { th = off ? rad(-10) : rad(18); bend = off ? rad(4) : rad(26); }
      const knee = add(hip, 24.5, th), ankle = add(knee, 23.5, th - bend);
      return {hip, knee, ankle, footAng: walk ? (th - bend) * .5 : 0};
    });
    const lean = pry >= 0 ? rad(30 + pry * 14) : a.pose === 'reach' ? rad(22) : walk ? rad(4) : rad(1);
    const sh = [hip[0] + Math.sin(lean) * 31, hip[1] - Math.cos(lean) * 31];
    const arms = [0, Math.PI].map(off => {
      const q = p + off + Math.PI;
      let up, fore;
      if (a.pose === 'hold') { up = rad(18); fore = rad(95); }
      else if (a.pose === 'reach') { up = rad(off ? 30 : 55); fore = rad(off ? 50 : 70); }
      else if (pry >= 0) {                                  // båda händerna på stången, trycker nedåt
        up = rad((off ? 16 : 24) - pry * 6); fore = rad((off ? 8 : 14) + pry * 6);
      }
      else { up = walk ? rad(22 * Math.sin(q)) : rad(off ? -4 : 6); fore = up + (walk ? rad(14 + 12 * Math.max(0, Math.sin(q))) : rad(12)); }
      const elbow = add(sh, 15.5, up), wrist = add(elbow, 14.5, fore);
      return {sh, elbow, wrist};
    });
    const neck = [sh[0] + 1.6, sh[1] - 3.5];
    const head = [neck[0] + 2, neck[1] - 7];
    return {hip, legs, arms, sh, neck, head, lean, bob, pry};
  }

  function boot(ctx, ankle, ang, d, shade) {
    ctx.save(); ctx.translate(ankle[0], ankle[1]); ctx.rotate(-ang);
    D.blob(ctx, [[-3.2, -3], [3, -3.5], [9.5, -1.2], [10.5, 1.6], [-3.4, 2.2]], shade ? d.bootsShade : d.boots, {lw: 1.1});
    D.line(ctx, [[-3.3, 1.9], [10.3, 1.4]], {lw: 1.6});
    ctx.restore();
  }
  function leg(ctx, L, d, shade) {
    const c = shade ? d.pantsShade : d.pants;
    D.limb(ctx, L.hip, L.knee, 8.2, 6.6, c, {lw: 1.2});
    D.limb(ctx, L.knee, L.ankle, 6.6, 5.2, c, {lw: 1.2});
    boot(ctx, L.ankle, L.footAng, d, shade);
  }
  function arm(ctx, A, d, shade) {
    const c = shade ? d.coatShade : d.coat;
    D.limb(ctx, A.sh, A.elbow, 6.4, 5.6, c, {lw: 1.2});
    D.limb(ctx, A.elbow, A.wrist, 5.6, 4.8, c, {lw: 1.2});
    if (d.band) { const m = [(A.sh[0] + A.elbow[0]) / 2, (A.sh[1] + A.elbow[1]) / 2]; D.limb(ctx, [m[0] - .3, m[1] - 1.2], [m[0] + .3, m[1] + 1.2], 5.9, 5.9, d.band, {lw: .8}); }
    D.ellipse(ctx, A.wrist[0] + .4, A.wrist[1] + 1.8, 2.3, 2.6, d.gloves, {lw: 1});
  }

  function headSide(ctx, H, d, a) {
    const [hx, hy] = H;
    // hår bakom
    if (d.braid) {
      D.blob(ctx, [[hx - 6, hy - 1], [hx - 8.5, hy + 4], [hx - 7.5, hy + 10], [hx - 5, hy + 12], [hx - 4.5, hy + 5]], d.hair, {lw: 1});
      for (let i = 0; i < 3; i++) D.line(ctx, [[hx - 7.6 + i * .3, hy + 4 + i * 2.6], [hx - 5.4, hy + 5.2 + i * 2.6]], {lw: .7, ink: d.hairShade});
    }
    // huvud (profil)
    D.blob(ctx, [[hx - 5.4, hy - 2], [hx - 4.6, hy - 6.6], [hx + 1, hy - 7.4], [hx + 5.3, hy - 4.5], [hx + 6.1, hy - .8], [hx + 7.4, hy + 1.2],
      [hx + 5.7, hy + 2.2], [hx + 5.6, hy + 4.4], [hx + 3.8, hy + 6.6], [hx - .5, hy + 6.8], [hx - 3.4, hy + 4.6], [hx - 5.2, hy + 2]], d.skin, {lw: 1.15});
    // skugga på kind/nacke
    ctx.save(); ctx.globalAlpha = .55; D.blob(ctx, [[hx - 5.2, hy - 1], [hx - 1.2, hy + .5], [hx - .3, hy + 6.6], [hx - 3.4, hy + 4.6]], d.skinShade, {ink: null}); ctx.restore();
    D.ellipse(ctx, hx - 1.3, hy + .8, 1.3, 1.8, d.skinShade, {lw: .8});           // öra
    D.ellipse(ctx, hx + 3.4, hy - .7, .65, .8, INK, {ink: null});                 // öga
    D.line(ctx, [[hx + 2.3, hy - 2.4], [hx + 4.8, hy - 2.8]], {lw: .9});           // ögonbryn
    if (d.mustache) D.blob(ctx, [[hx + 3.2, hy + 2.6], [hx + 7.2, hy + 2.2], [hx + 7, hy + 3.9], [hx + 3.6, hy + 4.2]], d.hair, {lw: .7});
    if (a.talk && Math.floor(a.t * 9) % 2) D.ellipse(ctx, hx + 5.1, hy + 4.3, .9, .7, '#5a2018', {lw: .6});
    else D.line(ctx, [[hx + 4.2, hy + 4.3], [hx + 5.6, hy + 4.1]], {lw: .8});
    // mössa / keps
    if (d.beanie) {
      D.blob(ctx, [[hx - 6.2, hy - 1.2], [hx - 5.8, hy - 7.6], [hx - .5, hy - 10.4], [hx + 4.8, hy - 8.4], [hx + 6.4, hy - 3.6], [hx + 5.6, hy - 2.6], [hx - 1, hy - 3]], d.hat, {lw: 1.15});
      D.blob(ctx, [[hx - 6.4, hy - .4], [hx - 6.2, hy - 3.2], [hx + 6.2, hy - 4.3], [hx + 6.4, hy - 2]], d.hatShade, {lw: 1});
      for (let i = 0; i < 5; i++) D.line(ctx, [[hx - 4 + i * 2, hy - 4.3 + i * -.25], [hx - 3.4 + i * 2.1, hy - 8.4 + Math.abs(i - 2) * .6]], {lw: .5, ink: d.hatShade});
      D.line(ctx, [[hx + 5.8, hy - 2.6], [hx + 6.4, hy + .4]], {lw: 1.4, ink: d.hair}); // lugg
    }
    if (d.shortHair) {
      D.blob(ctx, [[hx - 5.9, hy + 1], [hx - 6.2, hy - 5], [hx - 2, hy - 8.6], [hx + 3.6, hy - 8.2], [hx + 6, hy - 4.6], [hx + 4.6, hy - 3.4], [hx + 1, hy - 4.6], [hx - 2.6, hy - 2.4], [hx - 3.4, hy + 2.4]], d.hair, {lw: 1});
    }
    if (d.bald) {
      D.blob(ctx, [[hx - 5.6, hy - 1.6], [hx - 5.2, hy + 3.4], [hx - 2.8, hy + 2.2], [hx - 2.6, hy - 1.8]], d.hair, {lw: .9});
      D.curve(ctx, [hx - 2.4, hy - 6.2], [hx, hy - 7.6], [hx + 2.6, hy - 6.8], {lw: .6, ink: 'rgba(255,255,255,.6)'});
    }
    if (d.goggles) {
      D.line(ctx, [[hx - 5.6, hy - 4.2], [hx + 4.4, hy - 5.6]], {lw: 1.6, ink: '#3a3028'});
      D.ellipse(ctx, hx + 3.6, hy - 5.6, 2.2, 1.7, '#7ab0c8', {lw: .9}); D.ellipse(ctx, hx + 3.9, hy - 6, .6, .5, '#e8f4fa', {ink: null});
    }
    if (d.helmet) {
      D.blob(ctx, [[hx - 6.4, hy - 2.6], [hx - 5.8, hy - 8.6], [hx - .2, hy - 11.2], [hx + 5.6, hy - 9], [hx + 6.6, hy - 3.6]], d.hat, {lw: 1.15});
      D.poly(ctx, [[hx - 7, hy - 3.2], [hx + 9.4, hy - 3.6], [hx + 9.2, hy - 2.2], [hx - 7, hy - 1.8]], d.hatShade, {lw: 1});
      D.line(ctx, [[hx - .4, hy - 11], [hx + .6, hy - 3.6]], {lw: .7, ink: d.hatShade});
    }
    if (d.cap) {
      D.blob(ctx, [[hx - 5.6, hy - 3.2], [hx - 4.8, hy - 8.4], [hx + 3.2, hy - 9.2], [hx + 5.4, hy - 4.2]], d.hat, {lw: 1.15});
      D.poly(ctx, [[hx + 3.6, hy - 4.4], [hx + 10.2, hy - 3.2], [hx + 9.4, hy - 2.2], [hx + 3.4, hy - 3]], d.hatShade, {lw: 1});
      D.rect(ctx, hx - 5.4, hy - 5, 10.4, 1.5, d.band, {lw: .7});
      D.line(ctx, [[hx - 5.2, hy - 2.8], [hx - 5.8, hy + 1.4]], {lw: 1.6, ink: d.hair});
    }
  }

  function torsoSide(ctx, R, d, legsX) {
    const s = R.sh, h = R.hip, hem = d.hem + (R.bob || 0);
    const front = Math.max(...legsX.map(x => x)) + 3.2, back = Math.min(...legsX.map(x => x)) - 3.2;
    const b = d.belly || 0;
    const pts = [[s[0] - 6.8, s[1] - 1], [s[0] + 5.4, s[1] - 1.4], [s[0] + 7.6 + b * .3, s[1] + 8], [h[0] + 7 + b, h[1] - 9], [h[0] + 7.2 + b * .6, h[1]],
      [Math.max(front, h[0] + 7.6), hem], [Math.min(back, h[0] - 8), hem + 1], [h[0] - 7.6, h[1]], [h[0] - 7.4, h[1] - 10], [s[0] - 8, s[1] + 9]];
    D.poly(ctx, pts, d.coat, {lw: 1.25});
    // skuggsida (bakåt)
    ctx.save(); ctx.beginPath(); D.polyPath(pts)(ctx); ctx.clip();
    D.poly(ctx, [[s[0] - 9, s[1] - 2], [s[0] - 2, s[1] - 2], [h[0] - 2.5, h[1]], [back - 2, hem + 2], [back - 6, hem + 2]], d.coatShade, {ink: null});
    D.line(ctx, [[s[0] + 6.8, s[1] + 3], [h[0] + 6.4 + b, h[1] - 6]], {lw: 1.4, ink: d.coatLight, alpha: .8});
    D.line(ctx, [[s[0] + 3.4, s[1] + 2], [h[0] + 4.2 + b * .8, h[1]], [front - 2.2, hem]], {lw: .7});       // dragkedja
    D.line(ctx, [[h[0] - 1, h[1] - 6], [h[0] + 5, h[1] - 6.4]], {lw: .7});                                    // ficka
    if (d.band) { D.poly(ctx, [[s[0] - 9, s[1] + 11], [s[0] + 10, s[1] + 10], [s[0] + 10, s[1] + 13], [s[0] - 9, s[1] + 14]], d.band, {lw: .8}); }
    if (d.apron) D.poly(ctx, [[s[0] + 1.5, s[1] + 4], [s[0] + 7.8, s[1] + 6], [h[0] + 7.6 + b, h[1] - 6], [h[0] + 8 + b * .4, hem + 4], [h[0] + 1, hem + 4], [h[0] + .5, h[1]]], d.apron, {lw: 1});
    ctx.restore();
  }

  function backpack(ctx, R, d) {
    const s = R.sh;
    D.blob(ctx, [[s[0] - 6.5, s[1] + 1], [s[0] - 15, s[1] + 2.5], [s[0] - 16, s[1] + 22], [s[0] - 13, s[1] + 26.5], [s[0] - 6.8, s[1] + 25]], d.pack, {lw: 1.2});
    D.blob(ctx, [[s[0] - 14.6, s[1] + 13], [s[0] - 17.4, s[1] + 14], [s[0] - 17, s[1] + 23], [s[0] - 14, s[1] + 23.5]], d.packShade, {lw: 1});
    D.line(ctx, [[s[0] - 15.4, s[1] + 8], [s[0] - 7.4, s[1] + 7.6]], {lw: .8});
    D.rect(ctx, s[0] - 12.6, s[1] + 7, 2.2, 3, '#b8a070', {lw: .6});
  }
  function collar(ctx, R, d) {
    const n = R.neck;
    if (d.braid) { // pälskrage på luvan
      D.blob(ctx, [[n[0] - 8.5, n[1] + 4.5], [n[0] - 9.4, n[1] - .4], [n[0] - 4, n[1] - 1.2], [n[0] + 1, n[1] + 2.6], [n[0] - 3, n[1] + 6]], d.fur, {lw: 1});
      for (let i = 0; i < 4; i++) D.line(ctx, [[n[0] - 8 + i * 2, n[1] + .5], [n[0] - 7.4 + i * 2, n[1] + 3]], {lw: .5, ink: d.furShade});
    }
    if (d.noScarf) { D.limb(ctx, [n[0] - .4, n[1] + 3], [n[0] + 1.4, n[1] - 3], 4.4, 4, d.skin, {lw: 1}); return; }
    D.blob(ctx, [[n[0] - 4.8, n[1] + 3.6], [n[0] - 4.2, n[1] - 1.6], [n[0] + 3.4, n[1] - 1.4], [n[0] + 4.6, n[1] + 3], [n[0] + .2, n[1] + 4.6]], d.scarf, {lw: 1.1});
    if (d.braid) D.blob(ctx, [[n[0] + 1.6, n[1] + 3.6], [n[0] + 4, n[1] + 3.2], [n[0] + 3.4, n[1] + 11], [n[0] + 1.4, n[1] + 10.6]], d.scarfShade, {lw: 1});
  }

  function drawSide(ctx, a, d) {
    const R = rig(a, d);
    const near = R.legs[0], far = R.legs[1];
    arm(ctx, R.arms[1], d, true);
    leg(ctx, far, d, true);
    leg(ctx, near, d, false);
    if (d.pack_) backpack(ctx, R, d);
    torsoSide(ctx, R, d, [near.knee[0], far.knee[0]]);
    collar(ctx, R, d);
    headSide(ctx, R.head, d, a);
    if (R.pry >= 0 || a.carry === 'stang') {            // järnstången i händerna
      const w0 = R.arms[0].wrist, w1 = R.arms[1].wrist, g = [(w0[0] + w1[0]) / 2, (w0[1] + w1[1]) / 2];
      const ang = R.pry >= 0 ? rad(62 + R.pry * 10) : rad(20);          // vinkel nedåt framåt mot golvet
      const top = [g[0] - Math.cos(ang) * 10, g[1] - Math.sin(ang) * 10], tip = [g[0] + Math.cos(ang) * 40, g[1] + Math.sin(ang) * 40];
      D.limb(ctx, top, tip, 2.2, 2, '#6a3a22', {lw: .9}); D.line(ctx, [[tip[0] - 1, tip[1]], [tip[0] + 3, tip[1] - 2.5]], {lw: 1.6, ink: '#3a1e10'});
    }
    arm(ctx, R.arms[0], d, false);
    if (a.pose === 'hold') { const w = R.arms[0].wrist; ctx.save(); ctx.translate(w[0] + 2, w[1] - 1); ctx.rotate(-.5); D.rect(ctx, -1, -6, 8, 10, '#ece4d2', {lw: .8}); for (let i = 0; i < 4; i++) D.line(ctx, [[.5, -4 + i * 2.2], [5.6, -4 + i * 2.2]], {lw: .4}); ctx.restore(); }
  }

  // ------- framifrån / bakifrån -------
  function drawFront(ctx, a, d, back) {
    const walk = a.moving ? 1 : 0, p = a.phase || 0;
    const lift = i => walk ? Math.max(0, Math.sin(p + i * Math.PI)) * 4 : 0;
    const b = d.belly || 0, hem = d.hem;
    for (const sx of [-1, 1]) {
      const i = sx < 0 ? 0 : 1, lf = lift(i);
      const hip = [sx * 4.2, -50], knee = [sx * 4.6, -26 - lf * .6], ank = [sx * 4.8, -3 - lf];
      D.limb(ctx, hip, knee, 8.4, 6.8, sx < 0 ? d.pants : d.pantsShade, {lw: 1.2});
      D.limb(ctx, knee, ank, 6.8, 5.4, sx < 0 ? d.pants : d.pantsShade, {lw: 1.2});
      D.blob(ctx, [[ank[0] - 3.6, ank[1] - 2], [ank[0] + 3.6, ank[1] - 2], [ank[0] + 4.2, ank[1] + 3.2], [ank[0] - 4.2, ank[1] + 3.2]], d.boots, {lw: 1.1});
    }
    const sway = walk ? Math.sin(p) * 2.2 : (a.talk ? Math.sin(a.t * 3) * .8 : 0);
    for (const sx of [-1, 1]) {
      const sh = [sx * 8.4, -80], el = [sx * (10.4 + b * .3), -65 + sx * sway * .4], wr = [sx * (10.6 + b * .2), -51 + sx * sway];
      if (a.pose === 'hold') { el[0] = sx * 10; el[1] = -66; wr[0] = sx * 4; wr[1] = -60; }
      D.limb(ctx, sh, el, 6.6, 5.8, sx > 0 ? d.coatShade : d.coat, {lw: 1.2});
      D.limb(ctx, el, wr, 5.8, 5, sx > 0 ? d.coatShade : d.coat, {lw: 1.2});
      if (d.band) D.rect(ctx, el[0] - 3, el[1] - 4, 6, 2, d.band, {lw: .6});
      D.ellipse(ctx, wr[0], wr[1] + 2, 2.4, 2.6, d.gloves, {lw: 1});
    }
    const torso = [[-8.6, -82], [8.6, -82], [9.6 + b * .5, -68], [9 + b, -54], [10.4, hem], [-10.4, hem], [-9 - b, -54], [-9.6 - b * .5, -68]];
    D.poly(ctx, torso, d.coat, {lw: 1.25});
    ctx.save(); ctx.beginPath(); D.polyPath(torso)(ctx); ctx.clip();
    D.poly(ctx, [[2, -84], [12, -84], [14, hem + 2], [3, hem + 2]], d.coatShade, {ink: null, alpha: .85});
    if (!back) { D.line(ctx, [[0, -80], [0, hem]], {lw: .8}); D.line(ctx, [[-7, -55], [-2.5, -55]], {lw: .7}); D.line(ctx, [[2.5, -55], [7, -55]], {lw: .7}); }
    if (d.band) D.rect(ctx, -12, -70, 24, 2.6, d.band, {lw: .7});
    ctx.restore();
    if (back && d.pack_) { D.blob(ctx, [[-7.2, -82], [7.2, -82], [8, -60], [5.5, -56.5], [-5.5, -56.5], [-8, -60]], d.pack, {lw: 1.2}); D.rect(ctx, -6, -69, 12, 6, d.packShade, {lw: .9}); D.line(ctx, [[-5, -76], [5, -76]], {lw: .7}); }
    if (!back && d.pack_) { D.line(ctx, [[-6.2, -82], [-6.8, -64]], {lw: 2.2, ink: '#3a2c1a'}); D.line(ctx, [[6.2, -82], [6.8, -64]], {lw: 2.2, ink: '#3a2c1a'}); }
    // halsduk + huvud
    if (d.braid) D.blob(ctx, [[-9.6, -80], [-8, -88], [0, -86.4], [8, -88], [9.6, -80], [0, -82.4]], d.fur, {lw: 1});
    if (d.apron && !back) D.poly(ctx, [[-6, -76], [6, -76], [7.4, hem + 3], [-7.4, hem + 3]], d.apron, {lw: 1});
    if (d.noScarf) D.limb(ctx, [0, -81], [0, -88], 4.6, 4.2, d.skin, {lw: 1});
    else D.blob(ctx, [[-5.4, -82.6], [-5, -88], [5, -88], [5.4, -82.6], [0, -81.4]], d.scarf, {lw: 1.1});
    if (!back && d.braid) D.rect(ctx, 1, -83.2, 3.4, 8, d.scarfShade, {lw: .9});
    const hx = 0, hy = -94.5;
    if (back && d.braid) D.blob(ctx, [[-2.4, -92], [2.4, -92], [2.2, -78.5], [0, -76.5], [-2.2, -78.5]], d.hair, {lw: 1});
    D.blob(ctx, [[-5.4, hy - 2], [-4.6, hy - 6.8], [0, hy - 7.8], [4.6, hy - 6.8], [5.4, hy - 2], [5, hy + 3], [2.6, hy + 6.4], [0, hy + 7], [-2.6, hy + 6.4], [-5, hy + 3]], back ? d.hair : d.skin, {lw: 1.15});
    if (!back) {
      ctx.save(); ctx.globalAlpha = .5; D.blob(ctx, [[1.4, hy - 4], [5.4, hy - 2], [5, hy + 3], [2.6, hy + 6.4], [1.6, hy + 2]], d.skinShade, {ink: null}); ctx.restore();
      D.ellipse(ctx, -2.1, hy - .6, .6, .75, INK, {ink: null}); D.ellipse(ctx, 2.1, hy - .6, .6, .75, INK, {ink: null});
      D.line(ctx, [[-3.3, hy - 2.6], [-1, hy - 2.8]], {lw: .8}); D.line(ctx, [[1, hy - 2.8], [3.3, hy - 2.6]], {lw: .8});
      D.line(ctx, [[0, hy - .8], [.6, hy + 2], [-.3, hy + 2.3]], {lw: .7});
      if (d.mustache) D.blob(ctx, [[-3, hy + 3.2], [3, hy + 3.2], [2.4, hy + 4.6], [-2.4, hy + 4.6]], d.hair, {lw: .7});
      if (a.talk && Math.floor(a.t * 9) % 2) D.ellipse(ctx, 0, hy + 4.4, 1.2, .8, '#5a2018', {lw: .6}); else D.line(ctx, [[-1.3, hy + 4.4], [1.3, hy + 4.4]], {lw: .8});
      if (d.braid) { D.blob(ctx, [[-5.6, hy - 3], [-6.4, hy + 3], [-4.6, hy + 4], [-4.6, hy - 1]], d.hair, {lw: .8}); D.blob(ctx, [[5.6, hy - 3], [6.4, hy + 3], [4.6, hy + 4], [4.6, hy - 1]], d.hair, {lw: .8}); }
    }
    if (d.beanie) {
      D.blob(ctx, [[-6.2, hy - 2.2], [-5.8, hy - 8], [0, hy - 11], [5.8, hy - 8], [6.2, hy - 2.2], [0, hy - 3.4]], d.hat, {lw: 1.15});
      D.blob(ctx, [[-6.4, hy - 1.4], [-6.3, hy - 4.6], [6.3, hy - 4.6], [6.4, hy - 1.4]], d.hatShade, {lw: 1});
      for (let i = -2; i <= 2; i++) D.line(ctx, [[i * 2.2, hy - 4.6], [i * 2, hy - 9.4 + Math.abs(i) * .7]], {lw: .5, ink: d.hatShade});
    }
    if (d.shortHair) D.blob(ctx, [[-5.8, hy + 1], [-6, hy - 5], [-2, hy - 8.8], [3, hy - 8.6], [6, hy - 5], [5.8, hy + 1], [4.4, hy - 3.6], [0, hy - 5.4], [-4.4, hy - 3.6]], d.hair, {lw: 1});
    if (d.bald) { D.blob(ctx, [[-5.6, hy - 2], [-5.8, hy + 2.8], [-4.4, hy + 2.4], [-4.4, hy - 2.4]], d.hair, {lw: .8}); D.blob(ctx, [[5.6, hy - 2], [5.8, hy + 2.8], [4.4, hy + 2.4], [4.4, hy - 2.4]], d.hair, {lw: .8}); }
    if (d.goggles) { D.line(ctx, [[-5.8, hy - 4.6], [5.8, hy - 4.6]], {lw: 1.6, ink: '#3a3028'}); for (const gx of [-2.4, 2.4]) D.ellipse(ctx, gx, hy - 4.8, 2.1, 1.7, '#7ab0c8', {lw: .9}); }
    if (d.helmet) {
      D.blob(ctx, [[-6.4, hy - 2.8], [-6, hy - 8.8], [0, hy - 11.6], [6, hy - 8.8], [6.4, hy - 2.8]], d.hat, {lw: 1.15});
      D.blob(ctx, [[-8, hy - 3], [8, hy - 3], [7.6, hy - 1.6], [-7.6, hy - 1.6]], d.hatShade, {lw: 1});
      D.line(ctx, [[0, hy - 11.4], [0, hy - 3.2]], {lw: .7, ink: d.hatShade});
    }
    if (d.cap) {
      D.blob(ctx, [[-5.8, hy - 3.6], [-5.4, hy - 8.6], [0, hy - 9.8], [5.4, hy - 8.6], [5.8, hy - 3.6]], d.hat, {lw: 1.15});
      if (!back) D.blob(ctx, [[-5.4, hy - 3.4], [5.4, hy - 3.4], [4.4, hy - 1.8], [-4.4, hy - 1.8]], d.hatShade, {lw: .9});
      D.rect(ctx, -5.6, hy - 5.6, 11.2, 1.5, d.band, {lw: .6});
    }
    if (a.pose === 'hold' && !back) D.rect(ctx, -4.5, -66, 9, 7, '#ece4d2', {lw: .8});
  }

  JN.Figure = {
    DESIGNS,
    // a: {x, y, scale, facing (1 = höger, -1 = vänster), view ('side'|'front'|'back'), phase, moving, talk, pose, design}
    draw(ctx, a) {
      const d = DESIGNS[a.design] || DESIGNS.elin, s = (a.scale || 1) * 3.45 * d.height;
      ctx.save(); ctx.translate(a.x, a.y);
      // skugga
      ctx.save(); ctx.globalAlpha = .38; ctx.fillStyle = '#0a0e18'; ctx.beginPath(); ctx.ellipse(0, 0, 15 * s, 3.4 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ctx.scale(s * (a.view === 'side' ? (a.facing || 1) : 1), s);
      D.lwk = .72;
      if (a.view === 'front') drawFront(ctx, a, d, false);
      else if (a.view === 'back') drawFront(ctx, a, d, true);
      else drawSide(ctx, a, d);
      D.lwk = 1;
      ctx.restore();
    },
    headTop(a) { const d = DESIGNS[a.design] || DESIGNS.elin; return a.y - 106 * 3.45 * (a.scale || 1) * d.height; },
    bounds(a) { const d = DESIGNS[a.design] || DESIGNS.elin, s = 3.45 * (a.scale || 1) * d.height; return [a.x - 18 * s, a.y - 106 * s, a.x + 18 * s, a.y + 3 * s]; },
  };
})(window.JN);
