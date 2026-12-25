// Scen 2 – Bangården vid Kupolen (tecknad 2D).
window.JN = window.JN || {}; JN.scenes = JN.scenes || {}; JN.scenes.kap1 = JN.scenes.kap1 || {};
(function (JN) {
  const D = JN.D, INK = D.INK;
  const HOR = 612, VP = [806, 620];                 // horisont och spårets flyktpunkt (Kupolens port)
  const DOME = {x: 820, y: 616, rx: 330, ry: 255};
  const HUT = {x0: 1180, x1: 1420, y0: 590, y1: 768};
  const WAGON = {x0: 722, x1: 900, y0: 548, y1: 772};
  const CAR = [[130, 838], [140, 760], [210, 708], [380, 700], [452, 744], [478, 800], [470, 842]];
  const LAMP2 = {x: 1560, base: 930, top: 360};

  function paintDome(c) {
    const {x, y, rx, ry} = DOME;
    D.glow(c, x, y - 60, 560, 'rgba(255,140,60,.45)');
    c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, Math.PI, 0); c.closePath();
    c.fillStyle = D.vgrad(c, y - ry, y, [[0, '#262e3c'], [1, '#1a202b']]); c.fill(); c.clip();
    // fönsterljus, tätare nertill
    for (let i = 0; i < 1500; i++) {
      const px = D.rr(x - rx, x + rx), py = D.rr(y - ry, y), k = (py - (y - ry)) / ry;
      if (D.rnd() > .15 + .75 * k * k) continue;
      const warm = D.rnd() < .85; c.fillStyle = warm ? `rgba(255,${170 + D.rnd() * 60 | 0},90,${D.rr(.45, 1)})` : `rgba(170,210,255,${D.rr(.4, .9)})`;
      c.fillRect(px, py, D.rr(2, 4), D.rr(2, 3.5));
    }
    // ribbor och ringar
    for (let k = -6; k <= 6; k++) { const a = k / 6.5 * Math.PI / 2; c.beginPath(); c.ellipse(x, y, Math.abs(Math.sin(a)) * rx, ry, 0, Math.PI, 0); c.strokeStyle = 'rgba(10,12,18,.8)'; c.lineWidth = 2.5; c.stroke(); }
    for (const f of [.22, .45, .66, .84]) { const yy = y - ry * Math.sin(f * Math.PI / 2), hw = rx * Math.cos(f * Math.PI / 2); D.curve(c, [x - hw, yy], [x, yy + 10 * (1 - f)], [x + hw, yy], {lw: 2.5, ink: 'rgba(10,12,18,.85)'}); D.curve(c, [x - hw * .9, yy - 4], [x, yy + 6], [x + hw * .9, yy - 4], {lw: 1, ink: 'rgba(255,190,120,.35)'}); }
    c.restore();
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, Math.PI, 0); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    D.rect(c, x - 14, y - ry - 22, 28, 24, '#2a2f38', {lw: 2.5}); D.glow(c, x, y - ry - 26, 40, 'rgba(255,40,30,.9)');
    // basring med fönsterband + annex
    D.rect(c, x - rx - 20, y - 26, rx * 2 + 40, 30, '#2b3039', {lw: 2.5});
    for (let i = 0; i < 90; i++) if (D.rnd() < .5) { c.fillStyle = `rgba(255,${180 + D.rnd() * 50 | 0},90,.9)`; c.fillRect(x - rx - 10 + i * 7.5, y - 18 + D.rr(0, 10), 3, 4); }
    for (let i = 0; i < 9; i++) { const bx = D.rr(x - rx - 60, x + rx + 30), bw = D.rr(30, 80), bh = D.rr(18, 50); D.rect(c, bx, y - bh, bw, bh, '#323843', {lw: 2}); if (D.rnd() < .6) D.glow(c, bx + bw / 2, y - bh - 4, 18, 'rgba(255,160,80,.6)'); }
    // porten där spåret går in
    D.rect(c, x - 46, y - 58, 92, 60, '#3a3f48', {lw: 2.5});
    D.rect(c, x - 24, y - 40, 48, 42, '#ffc27a', {lw: 2});
    D.glow(c, x, y - 20, 140, 'rgba(255,150,70,.8)');
  }

  function paintTower(c) {
    const tx = 1225;
    D.rect(c, tx, 300, 66, HOR - 300, '#3a3f48', {lw: 2.5});
    D.poly(c, [[tx - 28, 300], [tx + 98, 292], [tx + 104, 244], [tx - 22, 250]], '#40454e', {lw: 2.5});
    for (let k = 0; k < 9; k++) D.glow(c, tx + 12, 330 + k * 30, 9, 'rgba(255,190,110,.9)');
    D.glow(c, tx + 40, 238, 30, 'rgba(255,40,30,.9)');
    for (let i = 0; i < 3; i++) {
      const cx = 1325 + i * 36, h = 230 - i * 40;
      D.poly(c, [[cx - 11, HOR], [cx - 7, HOR - h], [cx + 7, HOR - h], [cx + 11, HOR]], '#3a3f48', {lw: 2.2});
      D.glow(c, cx, HOR - h - 3, 12, 'rgba(255,40,30,.9)');
      for (let k = 0; k < 8; k++) D.ellipse(c, cx - k * 26, HOR - h - 18 - k * 16, 16 + k * 8, 11 + k * 5, '#a89a92', {ink: null, alpha: .2 - k * .02});
      c.globalAlpha = 1;
    }
  }

  function paintExcavator(c) {
    const R = '#5e3424', R2 = '#76452c', SH = '#3a2218', SN = '#d6dee8';
    // grävare i fjärran till höger, halvt översnöad
    D.poly(c, [[1450, 650], [1470, 600], [1880, 596], [1910, 652]], '#2e2420', {lw: 2.5});           // band
    D.poly(c, [[1560, 600], [1570, 448], [1830, 440], [1840, 600]], R2, {lw: 3});                     // maskinhus
    D.hatch(c, D.polyPath([[1700, 600], [1705, 444], [1830, 440], [1840, 600]]), {gap: 8, alpha: .5, x0: 1690, y0: 430, x1: 1850, y1: 610});
    D.poly(c, [[1562, 452], [1570, 436], [1832, 430], [1834, 446]], SN, {lw: 2});
    for (let i = 0; i < 6; i++) D.rect(c, 1600 + i * 30, 500, 16, 40, SH, {lw: 1.5});
    D.poly(c, [[1740, 436], [1745, 384], [1810, 382], [1814, 434]], R, {lw: 2.5}); D.rect(c, 1760, 396, 40, 22, '#1a1e26', {lw: 2});
    D.poly(c, [[1742, 386], [1746, 376], [1812, 374], [1814, 384]], SN, {lw: 1.5});
    // motvikt och mast
    D.poly(c, [[1800, 470], [1920, 380], [1920, 404], [1810, 488]], R, {lw: 2.5});
    D.line(c, [[1655, 440], [1640, 250]], {lw: 6, ink: '#2a1a14'});
    D.line(c, [[1640, 252], [1340, 520]], {lw: 1.6}); D.line(c, [[1640, 252], [1920, 330]], {lw: 1.6});
    // bom ner mot marken
    const a = [1572, 500], b = [1305, 640];
    for (const o of [-14, 14]) D.line(c, [[a[0], a[1] + o], [b[0], b[1] + o * .5]], {lw: 4, ink: '#2a1610'});
    for (let i = 0; i <= 18; i++) { const t = i / 18, x = D.lerp(a[0], b[0], t), y = D.lerp(a[1], b[1], t), o = 14 - 7 * t; D.line(c, [[x, y - o], [x + 7, y + o]], {lw: 2.2, ink: R2}); D.line(c, [[x, y - o], [x, y + o]], {lw: 1.4, ink: '#2a1610'}); }
    D.line(c, [[a[0], a[1] - 16], [b[0], b[1] - 9]], {lw: 3, ink: SN});
    // skovelhjul, halvt i snön
    c.save(); c.beginPath(); c.rect(1150, 400, 320, 248); c.clip();
    D.ellipse(c, 1300, 640, 92, 92, null, {lw: 9, ink: '#2a1610'}); D.ellipse(c, 1300, 640, 92, 92, null, {lw: 5, ink: R});
    for (let i = 0; i < 12; i++) { const ang = i / 12 * Math.PI * 2, x = 1300 + Math.cos(ang) * 98, y = 640 + Math.sin(ang) * 98;
      c.save(); c.translate(x, y); c.rotate(ang); D.poly(c, [[-12, -16], [16, -12], [16, 12], [-12, 16]], R2, {lw: 2}); c.restore();
      D.line(c, [[1300, 640], [1300 + Math.cos(ang) * 88, 640 + Math.sin(ang) * 88]], {lw: 3, ink: '#2a1610'}); }
    c.restore();
    D.blob(c, [[1170, 650], [1230, 618], [1320, 610], [1420, 628], [1470, 652]], SN, {lw: 2});
  }

  function paintPylons(c) {
    const P = [[105, 905, 560], [330, 690, 300], [470, 640, 170], [555, 625, 95], [610, 618, 55]];
    const tops = [];
    for (const [x, base, h] of P) {
      const w = h * .16, top = base - h;
      D.line(c, [[x - w, base], [x - w * .35, top]], {lw: Math.max(1.4, h / 90)}); D.line(c, [[x + w, base], [x + w * .35, top]], {lw: Math.max(1.4, h / 90)});
      for (let k = 1; k < 8; k++) { const t = k / 8, y = base - h * t, ww = w * (1 - .65 * t); D.line(c, [[x - ww, y], [x + ww * .9, y - h / 16]], {lw: Math.max(.8, h / 220)}); D.line(c, [[x + ww, y], [x - ww * .9, y - h / 16]], {lw: Math.max(.8, h / 220)}); }
      D.line(c, [[x - w * 2.2, top], [x + w * 2.2, top]], {lw: Math.max(1.6, h / 70)}); D.line(c, [[x - w * 1.5, top + h * .14], [x + w * 1.5, top + h * .14]], {lw: Math.max(1.2, h / 100)});
      tops.push([[x - w * 2.1, top], [x + w * 2.1, top], [x - w * 1.4, top + h * .14], [x + w * 1.4, top + h * .14]]);
    }
    for (let i = 0; i < tops.length - 1; i++) for (let k = 0; k < 4; k++) { const a = tops[i][k], b = tops[i + 1][k]; D.curve(c, a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 30 - i * 5], b, {lw: 1.2}); }
    for (let k = 0; k < 4; k++) { const a = tops[0][k]; D.curve(c, a, [a[0] - 60, a[1] + 40], [-20, a[1] + 10], {lw: 1.4}); }
  }

  function paintTrack(c) {
    const by = 1080, L0 = 700, R0 = 1035;
    D.poly(c, [[L0 - 60, by], [VP[0] - 6, VP[1] + 4], [VP[0] + 14, VP[1] + 4], [R0 + 60, by]], 'rgba(60,58,62,.55)', {ink: null});
    for (let z = 1; z < 60; z += .12 * z) {
      const y = VP[1] + (by - VP[1]) / z; if (y < WAGON.y1 - 2) break;
      const t = (y - VP[1]) / (by - VP[1]), l = D.lerp(VP[0], L0, t), r = D.lerp(VP[0] + 8, R0, t), ext = (r - l) * .16, th = Math.max(2, 22 * t);
      D.poly(c, [[l - ext, y], [r + ext, y], [r + ext * .96, y - th], [l - ext * .96, y - th]], '#2e2722', {lw: Math.max(1, 2.5 * t)});
    }
    for (const [x0, x1] of [[L0 + 30, VP[0] + 2], [R0 - 30, VP[0] + 6]]) { D.line(c, [[x0, by], [D.lerp(x1, x0, (WAGON.y1 - VP[1]) / (by - VP[1])), WAGON.y1]], {lw: 9, ink: '#15181e'}); D.line(c, [[x0, by - 3], [D.lerp(x1, x0, (WAGON.y1 - VP[1]) / (by - VP[1])), WAGON.y1 - 2]], {lw: 3, ink: '#8a8f98'}); }
  }

  function paintWagon(c) {
    const {x0, x1, y0, y1} = WAGON;
    D.poly(c, [[x0, y0], [x1, y0], [x1, y1 - 34], [x0, y1 - 34]], '#6a3622', {lw: 3});
    D.hatch(c, D.polyPath([[x0 + (x1 - x0) * .55, y0], [x1, y0], [x1, y1 - 34], [x0 + (x1 - x0) * .55, y1 - 34]]), {gap: 7, alpha: .45, x0, y0, x1, y1});
    for (let i = 1; i < 5; i++) D.line(c, [[x0 + (x1 - x0) * i / 5, y0 + 6], [x0 + (x1 - x0) * i / 5, y1 - 38]], {lw: 2, ink: '#3a1e14'});
    for (let i = 0; i < 9; i++) D.line(c, [[x0 + D.rr(8, 170), y0 + D.rr(20, 60)], [x0 + D.rr(8, 170), y0 + D.rr(90, 170)]], {lw: 1.4, ink: 'rgba(30,14,8,.6)'});
    D.blob(c, [[x0 - 6, y0 + 4], [x0 + 40, y0 - 10], [x1 - 20, y0 - 12], [x1 + 6, y0 + 4], [x1, y0 + 10], [x0, y0 + 10]], '#dbe3ec', {lw: 2});
    D.sign(c, x0 + 62, y0 + 56, 74, 26, ['0447'], {bg: '#cfc6b0', font: 'bold 20px Helvetica', lw: 2});
    D.rect(c, x0 - 4, y1 - 40, x1 - x0 + 8, 12, '#1b1d22', {lw: 2});
    for (const bx of [x0 + 26, x1 - 26]) { D.rect(c, bx - 9, y1 - 30, 18, 12, '#2a2c32', {lw: 2}); D.ellipse(c, bx, y1 - 14, 15, 15, '#16181d', {lw: 2}); }
  }

  function paintHut(c) {
    const {x0, x1, y0, y1} = HUT;
    D.poly(c, [[x1, y0], [x1 + 70, y0 - 22], [x1 + 70, y1 - 26], [x1, y1]], '#4a3a30', {lw: 3});       // sidovägg
    D.hatch(c, D.polyPath([[x1, y0], [x1 + 70, y0 - 22], [x1 + 70, y1 - 26], [x1, y1]]), {gap: 7, alpha: .5, x0: x1, y0: y0 - 30, x1: x1 + 80, y1});
    D.rect(c, x0, y0, x1 - x0, y1 - y0, '#6a5444', {lw: 3});
    for (let y = y0 + 22; y < y1; y += 22) D.line(c, [[x0 + 3, y], [x1 - 3, y]], {lw: 1, ink: 'rgba(30,20,14,.5)'});
    D.poly(c, [[x0 - 16, y0 + 4], [x0 - 8, y0 - 20], [x1 + 84, y0 - 44], [x1 + 92, y0 - 20], [x1 + 4, y0 + 6]], '#dce4ee', {lw: 3});   // snötak
    D.rect(c, x1 + 30, y0 - 90, 14, 56, '#1c1f25', {lw: 2});
    // fönster med varmt ljus
    D.rect(c, x0 + 26, y0 + 46, 96, 60, '#ffcf8a', {lw: 3}); D.line(c, [[x0 + 74, y0 + 46], [x0 + 74, y0 + 106]], {lw: 3}); D.line(c, [[x0 + 26, y0 + 76], [x0 + 122, y0 + 76]], {lw: 2.5});
    D.glow(c, x0 + 74, y0 + 76, 120, 'rgba(255,170,80,.55)');
    D.pool(c, x0 + 70, y1 + 26, 150, 30, 'rgba(255,170,80,.9)', .45);
    // dörr
    D.rect(c, x0 + 150, y0 + 52, 66, y1 - y0 - 52, '#3c2c22', {lw: 3}); D.ellipse(c, x0 + 160, y0 + 120, 4, 4, '#d9b070', {lw: 1.5});
    D.sign(c, x0 + 183, y0 + 30, 64, 22, ['VAKT'], {font: 'bold 16px Helvetica', lw: 2});
    // bom
    D.rect(c, x0 - 34, y1 - 70, 14, 70, '#2a2f36', {lw: 2});
    for (let i = 0; i < 7; i++) D.poly(c, [[x0 - 34 - i * 30, y1 - 70], [x0 - 4 - i * 30 - 30, y1 - 70], [x0 - 4 - i * 30 - 30, y1 - 60], [x0 - 34 - i * 30, y1 - 60]], i % 2 ? '#e8e6e0' : '#b83a24', {lw: 1.6});
  }

  function paintCar(c) {
    D.poly(c, CAR, '#7a2e24', {lw: 3});
    D.hatch(c, D.polyPath(CAR), {gap: 7, alpha: .35, x0: 120, y0: 690, x1: 490, y1: 850});
    D.poly(c, [[215, 712], [372, 706], [438, 746], [226, 752]], '#1c2638', {lw: 2.5});
    D.line(c, [[300, 710], [304, 750]], {lw: 3}); D.line(c, [[232, 716], [380, 740]], {lw: 1.5, ink: 'rgba(150,180,220,.5)'});
    D.poly(c, [[146, 760], [208, 742], [214, 790], [150, 806]], '#1c2638', {lw: 2.5});
    D.ellipse(c, 196, 840, 30, 30, '#15181e', {lw: 2.5}); D.ellipse(c, 424, 842, 28, 28, '#15181e', {lw: 2.5});
    D.blob(c, [[200, 702], [290, 688], [392, 694], [386, 708], [216, 714]], '#dce4ee', {lw: 2});
    D.blob(c, [[100, 870], [170, 812], [300, 828], [380, 846], [520, 872]], '#c9d3df', {lw: 2});
    D.rect(c, 476, 790, 8, 20, '#d9b070', {lw: 1.5});
  }

  function paintSignpost(c) {
    D.rect(c, 640, 680, 8, 112, '#3a2a20', {lw: 2});
    D.sign(c, 644, 690, 140, 44, ['KUPOLEN', 'LASTPORT 3  →'], {font: 'bold 15px Helvetica', rot: -.04, lw: 2.5});
    D.blob(c, [[616, 796], [644, 784], [676, 796], [644, 802]], '#dce4ee', {lw: 1.5});
  }

  function lamp(c, x, base, top, dir = 1) {
    D.poly(c, [[x - 6, base], [x - 3, top], [x + 3, top], [x + 6, base]], '#22262d', {lw: 2.5});
    D.poly(c, [[x, top], [x + dir * 60, top - 8], [x + dir * 62, top - 2], [x + 2, top + 6]], '#22262d', {lw: 2});
    D.poly(c, [[x + dir * 44, top - 4], [x + dir * 74, top - 6], [x + dir * 70, top + 6], [x + dir * 48, top + 8]], '#3a3e46', {lw: 2});
  }

  JN.scenes.kap1.bangarden = {
    name: 'Bangården', seed: 1977,
    walk: [[488, 776], [1700, 776], [1880, 1050], [60, 1050], [60, 880], [488, 862]],
    depth: [[776, .58], [1050, 1.0]],
    walkSpeed: 300,
    entries: {fromWagon: [930, 790, 1, 'front'], fromHut: [1370, 790, -1, 'front'], fromPort: [650, 812, 1], default: [930, 790, 1, 'front']},
    ambience: {wind: .18},
    snow: {count: 320},
    actors: {vakt: {design: 'vakt', x: 1120, y: 792, facing: -1, view: 'side', pose: 'hold'}},

    paint(c) {
      D.sky(c, {horizon: HOR, glowX: DOME.x}); D.aurora(c, 0, 1920, HOR);
      D.ridge(c, HOR - 8, 70, '#28354c', 0, 1920, .0035, 1.3);
      D.ridge(c, HOR + 2, 34, '#303f57', 0, 1920, .006, 4.2);
      // mark
      c.fillStyle = D.vgrad(c, HOR, 1080, [[0, '#6f7f98'], [.25, '#94a3b9'], [1, '#c2ccd9']]); c.fillRect(0, HOR, 1920, 1080 - HOR);
      // små björkar och granar vid horisonten
      for (let i = 0; i < 26; i++) { const x = D.rr(0, 1920); if (Math.abs(x - DOME.x) < DOME.rx + 30) continue; D.rnd() < .5 ? D.spruce(c, x, HOR + D.rr(2, 14), D.rr(26, 46)) : D.birch(c, x, HOR + D.rr(2, 14), D.rr(34, 60), D.rr(-.2, .2), {snow: false}); }
      paintDome(c);
      // dis vid horisonten
      c.fillStyle = D.vgrad(c, HOR - 60, HOR + 50, [[0, 'rgba(120,135,160,0)'], [.6, 'rgba(120,135,160,.45)'], [1, 'rgba(120,135,160,0)']]); c.fillRect(0, HOR - 60, 1920, 110);
      paintTower(c);
      paintExcavator(c);
      paintPylons(c);
      // snödrivor med bläcklinjer
      for (const [x, y, w] of [[560, 700, 160], [1100, 690, 220], [1500, 720, 200], [300, 960, 260], [1250, 1010, 300], [1650, 860, 180]]) D.curve(c, [x - w / 2, y], [x, y - 14], [x + w / 2, y + 2], {lw: 1.6, ink: 'rgba(60,72,96,.6)'});
      paintTrack(c);
      paintWagon(c);
      paintHut(c);
      paintCar(c);
      paintSignpost(c);
      lamp(c, 590, 776, 450, 1);
      D.pool(c, 650, 790, 190, 40, 'rgba(255,160,70,.9)', .5);
      D.glow(c, 650, 450, 110, 'rgba(255,160,70,.7)');
    },

    layers: [
      {y: LAMP2.base, paint: c => { lamp(c, LAMP2.x, LAMP2.base, LAMP2.top, -1); }},
      {y: 1075, paint: c => { D.birch(c, 1868, 1078, 760, .06); D.birch(c, 30, 1085, 820, -.05); }},
    ],

    over(c, t, g, ctx) {
      // flimrande lykta
      const on = !(Math.sin(t * 23) > .82 || Math.sin(t * 2.1) > .97);
      if (on) { D.glow(c, LAMP2.x - 58, LAMP2.top - 2, 150, 'rgba(255,160,70,.75)'); D.pool(c, LAMP2.x - 80, LAMP2.base + 10, 260, 50, 'rgba(255,160,70,.9)', .45); }
      D.ellipse(c, LAMP2.x - 58, LAMP2.top + 4, 9, 5, on ? '#ffd9a0' : '#4a4038', {lw: 1.5});
      // drönare
      const dx = 1000 + Math.sin(t * .23) * 520, dy = 300 + Math.sin(t * .7) * 26; ctx.drone = [dx, dy];
      c.save(); c.translate(dx, dy);
      D.poly(c, [[-26, 0], [26, 0], [18, 10], [-18, 10]], '#1c2028', {lw: 2});
      for (const s of [-1, 1]) { D.line(c, [[s * 22, 0], [s * 40, -8]], {lw: 2}); D.ellipse(c, s * 42, -10, 16, 3, 'rgba(160,170,190,.35)', {lw: 1}); }
      c.restore(); D.glow(c, dx, dy + 10, 22, 'rgba(255,40,30,.9)');
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .08; c.fillStyle = '#cfe0ff'; c.beginPath(); c.moveTo(dx - 6, dy + 10); c.lineTo(dx - 90, 900); c.lineTo(dx + 90, 900); c.lineTo(dx + 6, dy + 10); c.fill(); c.restore();
    },

    refresh(g, ctx) { const v = ctx.actors.vakt; if (v) v.visible = !g.flag('vaktBorta'); },

    async onEnter(g, entry, ctx) {
      ctx.leaveGuard = async () => {
        const v = ctx.actors.vakt; v.pose = null;
        await g.wait(300);
        await g.moveObject(v, 960, 780, 170);
        for (let i = 10; i >= 0; i--) { v.alpha = i / 10; await g.wait(40); }
        v.visible = false; v.alpha = 1;
      };
      if (entry === 'fromWagon' && !g.flag('bangardIntro')) {
        g.setFlag('bangardIntro'); g.sound.thud();
        await g.lines([
          ['elin', 'Uff.'],
          ['elin', 'Bangården. Kupolen ser större ut härifrån. Och varmare. Det är det som är grejen med Kupolen.'],
          ['elin', 'Någonstans där inne är pappa. Om man ska tro det sista brevet. Det var tre år sedan.'],
        ]);
      }
      if (entry === 'fromHut' && g.has('malmkort') && !g.flag('kortKommentar')) { g.setFlag('kortKommentar'); await g.say('gunnar', 'Ett riktigt malmkort. Nu saknas bara en mustasch.'); }
    },

    hotspots: {
      kupolen: {name: 'Kupolen', walk: false, area: Array.from({length: 24}, (_, i) => { const a = Math.PI + i / 23 * Math.PI; return [DOME.x + Math.cos(a) * DOME.rx, DOME.y + Math.sin(a) * DOME.ry]; }),
        look: 'Kupolen. Där inne är det tjugo grader varmt året runt. Här ute är det minus trettio och man får tänka själv.',
        use: 'Jag kommer inte åt den härifrån. Spåret leder dit, förbi tåget.'},
      gravare: {name: 'Skovelhjulsgrävare', walk: false, area: [[1210, 640], [1560, 440], [1740, 380], [1840, 380], [1920, 380], [1920, 660], [1200, 660]],
        look: 'En skovelhjulsgrävare. Ingen har rört den på år. Snön har gjort den till ett monument över något ingen minns.',
        use: 'Den är tre våningar hög och full av rost. Nej tack.'},
      vagnar: {name: 'Malmvagnar', walk: false, area: [[WAGON.x0, WAGON.y0 - 12], [WAGON.x1, WAGON.y0 - 12], [WAGON.x1, WAGON.y1], [WAGON.x0, WAGON.y1]],
        look: 'Vagnarna jag kom med. Vagn 0447 ser skyldig ut.', use: 'Jag har redan varit där inne. Jag rekommenderar det inte.'},
      dorr: {name: 'Vaktkur', walk: [1372, 790], face: 'back', area: [[HUT.x0, HUT.y0 - 20], [HUT.x1 + 80, HUT.y0 - 44], [HUT.x1 + 70, HUT.y1 - 26], [HUT.x1, HUT.y1], [HUT.x0, HUT.y1]],
        look: g => g.flag('vaktBorta') ? 'Vaktkuren. Lampan lyser och ingen är hemma. Som många hem i Norrbotten.' : 'En vaktkur med en vakt utanför. Han ser ut att ha stått där sedan istiden.',
        use: async g => { if (!g.flag('vaktBorta')) { await g.say('vakt', 'Där inne är det personalutrymme. Du är inte personal. Du är knappt ens publik.'); return; } await g.goto('vaktkuren', 'default'); }},
      bil: {name: 'Gammal kombi', walk: [520, 880], face: 'left', area: CAR,
        look: 'En gammal kombi. Svensk, fyrkantig och övergiven. Vi har mycket gemensamt.',
        use: async g => {
          if (g.has('radio')) return g.say('elin', 'Det finns inget mer i bilen. Bara en undanglömd vante och ganska mycket nostalgi.');
          await g.say('elin', 'Handskfacket... ett paket tuggummi från förra årtusendet. Och en radio.');
          g.give('radio'); g.sound.setStatic(.08); await g.wait(700); g.sound.setStatic(0); g.sound.jingle();
          await g.lines([
            ['gunnar', '...och det var vädret. Kallt. I morgon: kallt. Nästa vecka: ni anar det.'],
            ['elin', 'En radio som pratar.'],
            ['gunnar', 'En radio som SÄNDER, tack. Radio-Gunnar, Folkradion Norrbotten. I sändning sedan 2029. Och vem lyssnar?'],
            ['elin', 'Elin. Rautio.'],
            ['gunnar', 'En lyssnare! Min första på elva år. Jag har en tävling. Du har vunnit.'],
            ['elin', 'Vad har jag vunnit?'], ['gunnar', 'Mig.'], ['elin', '...Toppen.'],
            ['gunnar', 'Jag kan för övrigt ställa in mig på vilken frekvens som helst. Vakter, maskiner, reklam. Klicka på radioknappen så vrider vi.'],
          ]);
          g.refresh();
        },
        items: {jarnstang: 'Jag skulle kunna bända loss något. Men bilen har lidit nog.'}},
      skylt: {name: 'Spåret mot Kupolen', exit: true, walk: [660, 806], area: [[570, 664], [720, 660], [720, 800], [570, 800]],
        look: '"Kupolen. Lastport 3." Pilen pekar mot värmen.', use: g => g.goto('lastporten', 'fromBangard')},
      lykta: {name: 'Gatlykta', walk: false, area: [[LAMP2.x - 90, LAMP2.top - 20], [LAMP2.x + 14, LAMP2.top - 20], [LAMP2.x + 14, LAMP2.base], [LAMP2.x - 14, LAMP2.base], [LAMP2.x - 14, LAMP2.top + 16], [LAMP2.x - 90, LAMP2.top + 16]],
        look: 'Den blinkar. Antingen är det en trasig glödlampa eller morsekod. Jag hoppas på glödlampan.',
        use: 'Jag är skrotsamlare, inte elektriker. Fast det är ungefär samma sak, men med fler stötar.'},
      dronare: {name: 'Drönare', walk: false, area: (g, ctx) => { const [x, y] = ctx.drone || [1000, 300]; return [[x - 60, y - 30], [x + 60, y - 30], [x + 60, y + 30], [x - 60, y + 30]]; },
        look: 'En patrulldrönare. Den surrar runt som en geting med anställningsavtal.',
        use: 'Jag vinkar inte. Den vet redan att jag är här.', items: {jarnstang: 'Jag kastar inte stången efter den. Jag har bara en stång.'}},
      vakt: {name: 'Vakten', actor: 'vakt', walk: [985, 800], face: 'right',
        look: 'En vakt med korsord. Han ser inte ut att ha ont om tid. Eller om något annat.',
        use: g => g.dialog('vakt'),
        items: {
          jarnstang: async g => { await g.say('elin', 'Jag skulle kunna...'); await g.say('vakt', 'Det där är en järnstång. Jag ser den. Lägg ner den. Eller håll den. Men tyst.'); },
          radio: async g => { await g.say('vakt', 'Är det en radio? Spelar den dansband?'); await g.say('gunnar', 'Över min döda transistor.'); },
        }},
    },
  };
})(window.JN);
