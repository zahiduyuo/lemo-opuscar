// Stick figures for "Die Truhe": one even-hose body, limbs as single quadratic curves,
// costumes as flat fills behind the ink lines. FIG.draw(g, x, footY, h, pose, role, opt)
(function () {
  const INK = '#24242C', PAPER = '#F3F0EA';
  const ROLE = {  // roles: du = you (hero), polizei = police, zoll = customs (CBP), bank = teller, haendler = dealer/auctioneer, cousin = laundromat, besitzer = the owner, pruefer = IRS auditor
    du:       { hat: 'beanie', scarf: true, col: '#F2B62C' },
    polizei:  { hat: 'police', jacket: '#2E3C60', label: 'POLICE', labelCol: '#F3F0EA' },
    zoll:     { hat: 'zoll', jacket: '#5D7077', label: 'CBP', labelCol: '#F3F0EA' },
    bank:     { hair: 'bun', jacket: '#8193AE', badge: true },
    haendler: { hair: 'slick', jacket: '#B5AFA4', tie: '#9B3D3D' },
    cousin:   { hat: 'paper', apron: '#FBFAF6' },
    besitzer: { hat: 'fedora', coat: '#2A2A31' },
    pruefer:  { hair: 'bob', jacket: '#CDBFA4', glasses: true },
  };

  // joints for a pose, in a figure-local frame: x right, y up from the feet, unit = h/380
  const POSES = {
    stand:  { hip:[0,190], spC:[4,250], neck:[0,306], head:[0,350], kL:[-14,95], fL:[-30,0], kR:[14,95], fR:[30,0], eL:[-40,236], hL:[-50,166], eR:[40,236], hR:[50,166] },
    reach:  { hip:[6,185], spC:[22,262], neck:[-46,292], head:[-80,322], kL:[-18,92], fL:[-30,0], kR:[24,92], fR:[40,0], eL:[-108,248], hL:[-168,190], eR:[-86,236], hR:[-140,170] },
    shock:  { hip:[0,192], spC:[-6,252], neck:[0,308], head:[0,352], kL:[-18,96], fL:[-38,0], kR:[18,96], fR:[38,0], eL:[-78,316], hL:[-46,370], eR:[78,316], hR:[46,370] },
    carry:  { hip:[0,188], spC:[-10,250], neck:[-4,304], head:[-6,348], kL:[-14,94], fL:[-32,0], kR:[16,94], fR:[34,0], eL:[-34,226], hL:[6,180], eR:[44,226], hR:[18,180] },
    stop:   { hip:[0,190], spC:[4,250], neck:[0,306], head:[0,350], kL:[-14,95], fL:[-30,0], kR:[14,95], fR:[30,0], eL:[-40,236], hL:[-50,166], eR:[86,282], hR:[118,318] },
    hold:   { hip:[0,190], spC:[4,250], neck:[0,306], head:[0,350], kL:[-14,95], fL:[-30,0], kR:[14,95], fR:[30,0], eL:[-40,236], hL:[-50,166], eR:[58,232], hR:[78,262] },
    think:  { hip:[0,190], spC:[8,250], neck:[2,306], head:[6,350], kL:[-14,95], fL:[-30,0], kR:[14,95], fR:[30,0], eL:[-44,238], hL:[30,214], eR:[36,240], hR:[14,318] },
    sit:    { hip:[0,110], spC:[6,170], neck:[0,226], head:[0,270], kL:[56,114], fL:[60,0], kR:[70,110], fR:[78,0], eL:[-30,156], hL:[30,124], eR:[40,156], hR:[60,120] },
  };
  const lerpP = (a, b, k) => { const o = {}; for (const j in a) o[j] = [a[j][0] + (b[j][0] - a[j][0]) * k, a[j][1] + (b[j][1] - a[j][1]) * k]; return o; };

  function draw(g, x, fy, h, pose, role, opt = {}) {
    const u = h / 380, flip = opt.flip ? -1 : 1;
    let P = typeof pose === 'string' ? POSES[pose] : pose;
    if (opt.blend) P = lerpP(P, POSES[opt.blend[0]], opt.blend[1]);
    const breathe = opt.t != null ? Math.sin(opt.t * 1.9 + (opt.phase || 0)) * 2.2 : 0;
    const J = {}; for (const k in P) {
      const up = (k === 'neck' || k === 'head' || k[0] === 'e' || k[0] === 'h' && k !== 'hip') ? breathe : 0;
      J[k] = [x + P[k][0] * u * flip, fy - (P[k][1] + up) * u];
    }
    if (opt.headTurn) J.head[0] += opt.headTurn * u;
    const R = ROLE[role] || {}, r = 42 * u, lw = Math.max(3, 9 * Math.sqrt(u) * (opt.lw || 1));
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    const q = (a, c, b) => { g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...c, ...b); g.stroke(); };
    // body direction for costume shapes
    const nx = J.neck[0], ny = J.neck[1] + 4 * u, hx = J.hip[0], hy = J.hip[1];
    const torso = (wTop, wBot, below, col) => {
      g.beginPath();
      g.moveTo(nx - wTop * u, ny); g.lineTo(nx + wTop * u, ny);
      g.quadraticCurveTo(hx + (wBot + 6) * u, (ny + hy) / 2, hx + wBot * u, hy + below * u);
      g.lineTo(hx - wBot * u, hy + below * u);
      g.quadraticCurveTo(hx - (wBot + 6) * u, (ny + hy) / 2, nx - wTop * u, ny);
      g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = INK; g.lineWidth = lw * .55; g.stroke();
    };
    if (R.coat) torso(30, 44, 88, R.coat);
    if (R.jacket) torso(30, 34, 22, R.jacket);
    if (R.apron) torso(22, 34, 40, R.apron);
    // tie / labels / badge on top of the jacket
    if (R.tie) { g.fillStyle = R.tie; g.beginPath(); g.moveTo(nx - 6 * u, ny + 4 * u); g.lineTo(nx + 6 * u, ny + 4 * u); g.lineTo(nx + 8 * u, ny + 70 * u); g.lineTo(nx, ny + 82 * u); g.lineTo(nx - 8 * u, ny + 70 * u); g.fill(); }
    if (R.label) { g.fillStyle = R.labelCol; g.font = `600 ${15 * u}px Jost`; g.textAlign = 'center'; g.fillText(R.label, (nx + hx) / 2, ny + 48 * u); g.textAlign = 'left'; }
    if (R.badge) { g.fillStyle = PAPER; g.fillRect(nx + 8 * u, ny + 30 * u, 18 * u, 10 * u); }
    if (R.apron) { g.strokeStyle = INK; g.lineWidth = lw * .45; g.beginPath(); g.moveTo(hx - 34 * u, hy - 10 * u); g.lineTo(hx + 34 * u, hy - 10 * u); g.stroke(); }
    // limbs and spine
    g.strokeStyle = INK; g.lineWidth = lw;
    q(J.hip, J.kL, J.fL); q(J.hip, J.kR, J.fR);
    if (!R.jacket && !R.coat && !R.apron) q(J.hip, J.spC, J.neck);
    if (R.jacket || R.coat || R.apron) {
      const sL = [nx - 24 * u, ny + 8 * u], sR = [nx + 24 * u, ny + 8 * u];
      const side = (p) => (p[0] - nx) * flip < 0;   // which shoulder an arm hangs from
      const sh = (e) => side(e) ? (flip > 0 ? sL : sR) : (flip > 0 ? sR : sL);
      q(sh(J.eL), J.eL, J.hL); q(sh(J.eR), J.eR, J.hR);
    } else { q(J.neck, J.eL, J.hL); q(J.neck, J.eR, J.hR); }
    // scarf (du)
    if (R.scarf) {
      g.fillStyle = R.col; g.strokeStyle = INK; g.lineWidth = lw * .5;
      g.beginPath(); g.ellipse(J.neck[0], J.neck[1] + 6 * u, 30 * u, 13 * u, 0, 0, 7); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(J.neck[0] + 8 * flip * u, J.neck[1] + 12 * u); g.lineTo(J.neck[0] + 24 * flip * u, J.neck[1] + 12 * u);
      g.lineTo(J.neck[0] + 30 * flip * u, J.neck[1] + 74 * u); g.lineTo(J.neck[0] + 14 * flip * u, J.neck[1] + 76 * u); g.closePath(); g.fill(); g.stroke();
    }
    // head
    const [cx, cy] = J.head;
    if (R.hair === 'bun') { g.fillStyle = INK; g.beginPath(); g.arc(cx - 26 * u * flip, cy - 34 * u, 16 * u, 0, 7); g.fill(); }
    g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fillStyle = PAPER; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
    if (R.hair === 'bob' || R.hair === 'bun' || R.hair === 'slick') {
      g.fillStyle = INK; g.beginPath();
      if (R.hair === 'bob') { g.arc(cx, cy, r + 2 * u, Math.PI * 0.95, Math.PI * 2.05); g.lineTo(cx + r * 1.05, cy + 18 * u); g.lineTo(cx + r * .7, cy - 6 * u); g.lineTo(cx - r * .7, cy - 6 * u); g.lineTo(cx - r * 1.05, cy + 18 * u); }
      else if (R.hair === 'slick') { g.arc(cx, cy, r + 2 * u, Math.PI * 1.02, Math.PI * 1.98); g.quadraticCurveTo(cx, cy - r * .35, cx - r, cy - 6 * u); }
      else { g.arc(cx, cy, r + 2 * u, Math.PI * 1.05, Math.PI * 1.95); g.quadraticCurveTo(cx, cy - r * .5, cx - r, cy - 8 * u); }
      g.closePath(); g.fill();
    }
    if (R.glasses) { g.strokeStyle = INK; g.lineWidth = lw * .4; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 15 * u + 6 * u * flip, cy + 2 * u, 11 * u, 0, 7); g.stroke(); } }
    // face (optional): two dots and brows
    const face = opt.face === false ? null : (opt.face || 'neutral');
    if (face) {
      const fx = cx + 8 * u * flip; g.fillStyle = INK;
      for (const s of [-1, 1]) { g.beginPath(); g.arc(fx + s * 14 * u, cy + 4 * u, 4.2 * u, 0, 7); g.fill(); }
      g.lineWidth = lw * .35; g.strokeStyle = INK;
      const bw = face === 'worried' ? 1 : face === 'angry' ? -1 : 0;
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(fx + s * 22 * u, cy - 8 * u + bw * 4 * u); g.lineTo(fx + s * 7 * u, cy - 9 * u - bw * 4 * u); g.stroke(); }
      g.beginPath(); if (face === 'shock') g.arc(fx, cy + 22 * u, 6 * u, 0, 7); else { g.moveTo(fx - 9 * u, cy + 21 * u); g.quadraticCurveTo(fx, cy + 21 * u + (face === 'worried' ? -4 : face === 'happy' ? 6 : 3) * u, fx + 9 * u, cy + 21 * u); } g.stroke();
    }
    // hats
    g.strokeStyle = INK; g.lineWidth = lw * .55;
    if (R.hat === 'beanie') {
      const by = cy - 16 * u;   // sits above the eyes
      g.fillStyle = R.col; g.beginPath(); g.arc(cx, by, r + 3 * u, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.roundRect(cx - r - 6 * u, by - 8 * u, 2 * r + 12 * u, 16 * u, 6 * u); g.fill(); g.stroke();
      g.beginPath(); g.arc(cx, by - r - 8 * u, 9 * u, 0, 7); g.fill(); g.stroke();
    } else if (R.hat === 'police' || R.hat === 'zoll') {
      const c = R.hat === 'police' ? '#2E3C60' : '#5D7077';
      g.fillStyle = c; g.beginPath(); g.moveTo(cx - r - 6 * u, cy - 20 * u); g.lineTo(cx + r + 6 * u, cy - 20 * u); g.lineTo(cx + r - 4 * u, cy - r - 12 * u); g.lineTo(cx - r + 4 * u, cy - r - 12 * u); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = INK; g.beginPath(); g.ellipse(cx + 14 * u * flip, cy - 16 * u, r * .8, 7 * u, 0, 0, 7); g.fill();
      g.fillStyle = R.hat === 'police' ? '#D9C27A' : PAPER; g.beginPath(); g.arc(cx, cy - 34 * u, 6 * u, 0, 7); g.fill();
    } else if (R.hat === 'paper') {
      g.fillStyle = PAPER; g.beginPath(); g.moveTo(cx - r, cy - 14 * u); g.lineTo(cx + r, cy - 14 * u); g.lineTo(cx + r * .7, cy - r - 18 * u); g.lineTo(cx - r * .7, cy - r - 18 * u); g.closePath(); g.fill(); g.stroke();
    } else if (R.hat === 'fedora') {
      g.fillStyle = '#1D1D22'; g.beginPath(); g.ellipse(cx, cy - 18 * u, r + 22 * u, 9 * u, 0, 0, 7); g.fill();
      g.beginPath(); g.moveTo(cx - r + 4 * u, cy - 20 * u); g.lineTo(cx - r + 10 * u, cy - r - 20 * u); g.quadraticCurveTo(cx, cy - r - 8 * u, cx + r - 10 * u, cy - r - 20 * u); g.lineTo(cx + r - 4 * u, cy - 20 * u); g.closePath(); g.fill();
    }
    g.restore();
    return J;
  }
  window.FIG = { draw, POSES, ROLE, INK, PAPER };
})();
