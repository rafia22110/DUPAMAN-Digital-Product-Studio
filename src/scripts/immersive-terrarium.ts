/**
 * Living Atelier in Glass — Real-Time Procedural 3D Miniature World
 *
 * Pure perspective-projected 3D engine on Canvas2D (zero external 3D runtime bloat).
 * Features:
 * - Octagonal charcoal & antique-brass plinth with cobblestone courtyard
 * - Six authored architectural landmarks with pitched roofs, arched glowing windows,
 *   warm interior light, cypress trees, street lanterns, and a clockwork viaduct arch
 * - Animated luminous brass tram gliding on a circular track with headlight cone
 * - Interactive landmark camera focus (Overview, Conservatory, Foundry, Archive, Follow Tram)
 * - Bounded orbit drag, zoom +/-, keyboard arrows, pause/resume, reset camera
 * - Reduced-motion static render, visibilitychange auto-pause, and deterministic teardown
 */

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Projected {
  x: number;
  y: number;
  depth: number;
  persp: number;
}

interface Landmark {
  id: string;
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  roofStyle: 'gable' | 'cupola' | 'stepped' | 'flat';
  wallLeft: string;
  wallRight: string;
  roofColor: string;
  accentColor: string;
  windows: number;
  focusYaw: number;
  focusPitch: number;
  focusZoom: number;
  titleEn: string;
  titleHe: string;
  descEn: string;
  descHe: string;
}

interface Tree {
  x: number;
  z: number;
  h: number;
  r: number;
}

export const LANDMARKS: Landmark[] = [
  {
    id: 'conservatory',
    x: 0.0,
    z: -0.05,
    w: 1.08,
    d: 1.08,
    h: 2.35,
    roofStyle: 'cupola',
    wallLeft: '#183a31',
    wallRight: '#245246',
    roofColor: '#d9bc82',
    accentColor: '#f5dfa9',
    windows: 3,
    focusYaw: 0.65,
    focusPitch: 0.44,
    focusZoom: 1.24,
    titleEn: 'The Glass Conservatory',
    titleHe: 'החממה המרכזית מזכוכית',
    descEn:
      'Central vaulted atelier with arched brass lancet windows — where visual systems and spatial prototypes are composed.',
    descHe:
      'האטלייה המרכזי בעל כיפת הפליז והחלונות הקשתיים — המקום שבו נולדות שפות חזותיות ואבות־טיפוס מרחביים.',
  },
  {
    id: 'foundry',
    x: -1.28,
    z: -0.88,
    w: 0.82,
    d: 0.76,
    h: 1.62,
    roofStyle: 'stepped',
    wallLeft: '#1d3e36',
    wallRight: '#2b584d',
    roofColor: '#b9935a',
    accentColor: '#e8c78b',
    windows: 2,
    focusYaw: -0.55,
    focusPitch: 0.46,
    focusZoom: 1.28,
    titleEn: 'The Optical Foundry',
    titleHe: 'יציקת האופטיקה',
    descEn:
      'Stepped copper studio housing dual-plate light studies, amber glass filters, and tactile surface experiments.',
    descHe:
      'סטודיו נחושת מדורג המוקדש למחקרי אור דו־שכבתיים, מסנני זכוכית ענברית וניסויי מגע וחומר.',
  },
  {
    id: 'pavilion',
    x: 1.22,
    z: -0.82,
    w: 0.78,
    d: 0.74,
    h: 1.44,
    roofStyle: 'gable',
    wallLeft: '#20443b',
    wallRight: '#316255',
    roofColor: '#9eb5a3',
    accentColor: '#e5d09e',
    windows: 2,
    focusYaw: 1.48,
    focusPitch: 0.46,
    focusZoom: 1.26,
    titleEn: 'The Typography Pavilion',
    titleHe: 'ביתן הטיפוגרפיה',
    descEn:
      'Gabled editorial pavilion balancing English display serifs with clean Hebrew RTL rhythm and optical proportion.',
    descHe: 'ביתן עריכתי המשלב סריף אנגלי אקספרסיבי עם קצב עברי מדויק ופרופורציה אופטית נקייה.',
  },
  {
    id: 'archive',
    x: -1.12,
    z: 0.96,
    w: 0.76,
    d: 0.68,
    h: 1.18,
    roofStyle: 'gable',
    wallLeft: '#1b3931',
    wallRight: '#2a554a',
    roofColor: '#c4a46b',
    accentColor: '#f1d69c',
    windows: 2,
    focusYaw: -1.25,
    focusPitch: 0.5,
    focusZoom: 1.26,
    titleEn: 'The Archive House',
    titleHe: 'בית הארכיון',
    descEn:
      'Quiet stone-emerald house preserving original high-resolution plates, packaging studies, and studio provenance.',
    descHe:
      'בית אבן־אזמרגד שקט השומר על לוחות המקור ברזולוציה מלאה, מחקרי האריזה ותיעוד הזכויות של הסטודיו.',
  },
  {
    id: 'observatory',
    x: 1.18,
    z: 0.94,
    w: 0.68,
    d: 0.68,
    h: 1.32,
    roofStyle: 'cupola',
    wallLeft: '#1e4037',
    wallRight: '#2d5c50',
    roofColor: '#a68756',
    accentColor: '#eed399',
    windows: 1,
    focusYaw: 2.22,
    focusPitch: 0.48,
    focusZoom: 1.28,
    titleEn: 'The AI Observatory',
    titleHe: 'מצפה הבינה המלאכותית',
    descEn:
      'Brass-domed beacon where conversational interfaces and calm human-in-the-loop products take shape.',
    descHe: 'מצפה בעל כיפת פליז שבו ממשקי שיחה ומוצרי בינה מלאכותית שקטים ומדויקים מקבלים צורה.',
  },
];

const TREES: Tree[] = [
  { x: -1.78, z: 0.05, h: 0.74, r: 0.16 },
  { x: -1.55, z: 0.34, h: 0.56, r: 0.13 },
  { x: 1.72, z: 0.12, h: 0.72, r: 0.15 },
  { x: 0.42, z: -1.56, h: 0.64, r: 0.14 },
  { x: -0.45, z: 1.58, h: 0.6, r: 0.14 },
  { x: 0.55, z: 1.48, h: 0.5, r: 0.12 },
];

const LANTERNS: Array<{ x: number; z: number }> = [
  { x: -0.78, z: -0.05 },
  { x: 0.78, z: -0.05 },
  { x: 0.0, z: 0.85 },
  { x: 0.0, z: -0.88 },
];

const DUST_MOTES = Array.from({ length: 18 }, (_, i) => ({
  angle: (i / 18) * Math.PI * 2,
  radius: 0.65 + (i % 5) * 0.42,
  yBase: 0.55 + (i % 4) * 0.68,
  speed: 0.18 + (i % 3) * 0.09,
  phase: i * 1.37,
}));

export function initImmersiveTerrarium(root: HTMLElement): () => void {
  const canvas = root.querySelector<HTMLCanvasElement>('[data-terrarium-canvas]');
  const pauseBtn = root.querySelector<HTMLButtonElement>('[data-terrarium-pause]');
  const resetBtn = root.querySelector<HTMLButtonElement>('[data-terrarium-reset]');
  const zoomInBtn = root.querySelector<HTMLButtonElement>('[data-terrarium-zoom-in]');
  const zoomOutBtn = root.querySelector<HTMLButtonElement>('[data-terrarium-zoom-out]');
  const focusButtons = Array.from(
    root.querySelectorAll<HTMLButtonElement>('[data-terrarium-focus]'),
  );
  const statusEl = root.querySelector<HTMLElement>('[data-terrarium-status]');
  const inspectTitleEl = root.querySelector<HTMLElement>('[data-inspect-title]');
  const inspectDescEl = root.querySelector<HTMLElement>('[data-inspect-desc]');
  const fpsEl = root.querySelector<HTMLElement>('[data-terrarium-fps]');

  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isHebrew = () => document.documentElement.lang === 'he';

  let yaw = 0.68;
  let pitch = 0.48;
  let zoom = 1.0;
  let targetYaw = yaw;
  let targetPitch = pitch;
  let targetZoom = zoom;
  let tramAngle = 0.35;
  let paused = reducedMotion;
  let followTram = false;
  let activeFocus = 'overview';
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let rafId = 0;
  let lastTime = performance.now();
  let frameTimeAvg = 16.6;
  let visible = true;

  const project = (p: Vec3, cx: number, cy: number, scale: number): Projected => {
    const cyaw = Math.cos(yaw);
    const syaw = Math.sin(yaw);
    const cpitch = Math.cos(pitch);
    const spitch = Math.sin(pitch);

    const x1 = p.x * cyaw - p.z * syaw;
    const z1 = p.x * syaw + p.z * cyaw;
    const y2 = p.y * cpitch - z1 * spitch;
    const z2 = p.y * spitch + z1 * cpitch;

    const camDist = 10.2;
    const persp = camDist / (camDist + z2);
    return {
      x: cx + x1 * scale * zoom * persp,
      y: cy - y2 * scale * zoom * persp,
      depth: z2,
      persp,
    };
  };

  const drawPoly = (
    pts: Array<{ x: number; y: number }>,
    fill: string | CanvasGradient,
    stroke?: string,
    lineWidth = 1,
  ) => {
    ctx.beginPath();
    pts.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  };

  const drawOctagonPlinth = (cx: number, cy: number, scale: number) => {
    const r = 2.75;
    const rimH = -0.34;
    const topPts: Projected[] = [];
    const botPts: Projected[] = [];
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      topPts.push(project({ x: Math.cos(a) * r, y: 0, z: Math.sin(a) * r }, cx, cy, scale));
      botPts.push(project({ x: Math.cos(a) * r, y: rimH, z: Math.sin(a) * r }, cx, cy, scale));
    }

    // Ground drop shadow beneath plinth
    ctx.save();
    const shadowGrad = ctx.createRadialGradient(
      cx,
      cy + scale * zoom * 0.5,
      scale * 0.5,
      cx,
      cy + scale * zoom * 0.5,
      scale * zoom * 3.1,
    );
    shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.58)');
    shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.ellipse(
      cx,
      cy + scale * zoom * 0.55,
      scale * zoom * 2.95,
      scale * zoom * 1.25,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.restore();

    // Plinth side bevels (back-to-front)
    const sides = [];
    for (let i = 0; i < 8; i += 1) {
      const n = (i + 1) % 8;
      sides.push({
        pts: [topPts[i], topPts[n], botPts[n], botPts[i]],
        depth: (topPts[i].depth + topPts[n].depth) / 2,
        shade: i % 2 === 0 ? '#152520' : '#1d322b',
      });
    }
    sides.sort((a, b) => b.depth - a.depth);
    for (const s of sides) {
      drawPoly(s.pts, s.shade, 'rgba(185, 152, 101, 0.48)', 1);
    }

    // Plinth top courtyard surface
    const courtyardGrad = ctx.createRadialGradient(cx, cy, scale * 0.2, cx, cy, scale * zoom * 2.6);
    courtyardGrad.addColorStop(0, '#22453b');
    courtyardGrad.addColorStop(0.65, '#163028');
    courtyardGrad.addColorStop(1, '#10221d');
    drawPoly(topPts, courtyardGrad, 'rgba(228, 201, 142, 0.72)', 1.5);

    // Subtle inlaid courtyard pathways (cross axes)
    ctx.strokeStyle = 'rgba(212, 181, 130, 0.22)';
    ctx.lineWidth = 1.2;
    for (const seg of [
      [
        { x: -2.2, y: 0.01, z: 0 },
        { x: 2.2, y: 0.01, z: 0 },
      ],
      [
        { x: 0, y: 0.01, z: -2.2 },
        { x: 0, y: 0.01, z: 2.2 },
      ],
    ]) {
      const a = project(seg[0], cx, cy, scale);
      const b = project(seg[1], cx, cy, scale);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  };

  const drawRailAndViaduct = (cx: number, cy: number, scale: number) => {
    const railR = 2.08;
    // Double brass track
    for (const offset of [-0.06, 0.06]) {
      ctx.beginPath();
      for (let i = 0; i <= 64; i += 1) {
        const a = (i / 64) * Math.PI * 2;
        const pt = project(
          { x: Math.cos(a) * (railR + offset), y: 0.025, z: Math.sin(a) * (railR + offset) },
          cx,
          cy,
          scale,
        );
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.strokeStyle = offset < 0 ? 'rgba(228, 201, 142, 0.68)' : 'rgba(185, 152, 101, 0.45)';
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }

    // Rail sleepers
    ctx.strokeStyle = 'rgba(185, 152, 101, 0.28)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 32; i += 1) {
      const a = (i / 32) * Math.PI * 2;
      const p1 = project(
        { x: Math.cos(a) * (railR - 0.1), y: 0.02, z: Math.sin(a) * (railR - 0.1) },
        cx,
        cy,
        scale,
      );
      const p2 = project(
        { x: Math.cos(a) * (railR + 0.1), y: 0.02, z: Math.sin(a) * (railR + 0.1) },
        cx,
        cy,
        scale,
      );
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }

    // Clockwork Brass Viaduct Arch straddling the north track (angle ~ -PI/2)
    const archCenterAngle = -Math.PI / 2;
    const innerR = railR - 0.24;
    const outerR = railR + 0.24;
    const archH = 0.72;
    const pInB = project(
      { x: Math.cos(archCenterAngle) * innerR, y: 0, z: Math.sin(archCenterAngle) * innerR },
      cx,
      cy,
      scale,
    );
    const pOutB = project(
      { x: Math.cos(archCenterAngle) * outerR, y: 0, z: Math.sin(archCenterAngle) * outerR },
      cx,
      cy,
      scale,
    );
    const pMidT = project(
      { x: Math.cos(archCenterAngle) * railR, y: archH, z: Math.sin(archCenterAngle) * railR },
      cx,
      cy,
      scale,
    );
    ctx.strokeStyle = '#d4b582';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(pInB.x, pInB.y);
    ctx.quadraticCurveTo(pMidT.x, pMidT.y - 12, pOutB.x, pOutB.y);
    ctx.stroke();
  };

  const drawBuilding = (
    b: Landmark,
    cx: number,
    cy: number,
    scale: number,
    tramPos3D: Vec3,
    selected: boolean,
  ) => {
    const hw = b.w / 2;
    const hd = b.d / 2;
    const distToTram = Math.hypot(b.x - tramPos3D.x, b.z - tramPos3D.z);
    const proximityBoost = Math.max(0, 1 - distToTram / 2.6);

    const p000 = project({ x: b.x - hw, y: 0, z: b.z - hd }, cx, cy, scale);
    const p100 = project({ x: b.x + hw, y: 0, z: b.z - hd }, cx, cy, scale);
    const p101 = project({ x: b.x + hw, y: 0, z: b.z + hd }, cx, cy, scale);
    const p001 = project({ x: b.x - hw, y: 0, z: b.z + hd }, cx, cy, scale);

    const p010 = project({ x: b.x - hw, y: b.h, z: b.z - hd }, cx, cy, scale);
    const p110 = project({ x: b.x + hw, y: b.h, z: b.z - hd }, cx, cy, scale);
    const p111 = project({ x: b.x + hw, y: b.h, z: b.z + hd }, cx, cy, scale);
    const p011 = project({ x: b.x - hw, y: b.h, z: b.z + hd }, cx, cy, scale);

    const wallStroke = selected ? 'rgba(245, 223, 169, 0.85)' : 'rgba(228, 201, 142, 0.28)';

    const faces = [
      {
        pts: [p000, p100, p110, p010],
        color: b.wallLeft,
        depth: (p000.depth + p100.depth) / 2,
        a: { x: b.x - hw, z: b.z - hd },
        c: { x: b.x + hw, z: b.z - hd },
      },
      {
        pts: [p100, p101, p111, p110],
        color: b.wallRight,
        depth: (p100.depth + p101.depth) / 2,
        a: { x: b.x + hw, z: b.z - hd },
        c: { x: b.x + hw, z: b.z + hd },
      },
      {
        pts: [p101, p001, p011, p111],
        color: b.wallLeft,
        depth: (p101.depth + p001.depth) / 2,
        a: { x: b.x + hw, z: b.z + hd },
        c: { x: b.x - hw, z: b.z + hd },
      },
      {
        pts: [p001, p000, p010, p011],
        color: b.wallRight,
        depth: (p001.depth + p000.depth) / 2,
        a: { x: b.x - hw, z: b.z + hd },
        c: { x: b.x - hw, z: b.z - hd },
      },
    ].sort((f1, f2) => f2.depth - f1.depth);

    for (const face of faces) {
      drawPoly(face.pts, face.color, wallStroke, selected ? 1.5 : 0.9);

      // Draw illuminated arched windows on the two front-most faces
      if (face.depth < faces[0].depth) {
        const winAlpha = Math.min(1, 0.72 + proximityBoost * 0.28 + (selected ? 0.2 : 0));
        for (let wi = 0; wi < b.windows; wi += 1) {
          const t = (wi + 1) / (b.windows + 1);
          const wx = face.a.x + (face.c.x - face.a.x) * t;
          const wz = face.a.z + (face.c.z - face.a.z) * t;
          for (let row = 0; row < (b.h > 1.7 ? 2 : 1); row += 1) {
            const wy = b.h * (row === 0 ? 0.64 : 0.34);
            const wp = project({ x: wx, y: wy, z: wz }, cx, cy, scale);
            const wr = Math.max(2.6, scale * zoom * 0.042 * wp.persp);
            const halo = ctx.createRadialGradient(wp.x, wp.y, 1, wp.x, wp.y, wr * 2.8);
            halo.addColorStop(0, `rgba(255, 226, 154, ${winAlpha})`);
            halo.addColorStop(1, 'rgba(255, 226, 154, 0)');
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(wp.x, wp.y, wr * 2.8, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = `rgba(255, 240, 198, ${winAlpha})`;
            ctx.beginPath();
            ctx.roundRect(wp.x - wr * 0.65, wp.y - wr * 1.1, wr * 1.3, wr * 2.1, [wr, wr, 1, 1]);
            ctx.fill();
          }
        }
      }
    }

    // Roof silhouette
    drawPoly([p010, p110, p111, p011], b.roofColor, 'rgba(255, 244, 219, 0.5)', 1);

    if (b.roofStyle === 'cupola') {
      const apex = project({ x: b.x, y: b.h + 0.68, z: b.z }, cx, cy, scale);
      const midR = project({ x: b.x, y: b.h + 0.32, z: b.z }, cx, cy, scale);
      const roofFaces = [
        [p010, p110, apex],
        [p110, p111, apex],
        [p111, p011, apex],
        [p011, p010, apex],
      ];
      roofFaces.forEach((rf, idx) => {
        drawPoly(rf, idx % 2 === 0 ? b.roofColor : b.accentColor, 'rgba(255, 246, 224, 0.45)', 0.9);
      });
      // Finial jewel glow
      ctx.fillStyle = '#fff5d6';
      ctx.beginPath();
      ctx.arc(apex.x, apex.y - 2, 3.2, 0, Math.PI * 2);
      ctx.fill();
      if (selected) {
        ctx.strokeStyle = 'rgba(255, 232, 168, 0.75)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(midR.x, midR.y, 18, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (b.roofStyle === 'gable') {
      const rA = project({ x: b.x, y: b.h + 0.42, z: b.z - hd }, cx, cy, scale);
      const rB = project({ x: b.x, y: b.h + 0.42, z: b.z + hd }, cx, cy, scale);
      drawPoly([p010, rA, rB, p011], b.roofColor, 'rgba(255, 244, 219, 0.36)', 0.9);
      drawPoly([p110, rA, rB, p111], b.accentColor, 'rgba(255, 244, 219, 0.36)', 0.9);
    } else if (b.roofStyle === 'stepped') {
      const shw = hw * 0.62;
      const shd = hd * 0.62;
      const sh = b.h + 0.34;
      const s0 = project({ x: b.x - shw, y: sh, z: b.z - shd }, cx, cy, scale);
      const s1 = project({ x: b.x + shw, y: sh, z: b.z - shd }, cx, cy, scale);
      const s2 = project({ x: b.x + shw, y: sh, z: b.z + shd }, cx, cy, scale);
      const s3 = project({ x: b.x - shw, y: sh, z: b.z + shd }, cx, cy, scale);
      drawPoly([s0, s1, s2, s3], b.accentColor, 'rgba(255, 244, 219, 0.5)', 1);
    }
  };

  const drawTree = (t: Tree, cx: number, cy: number, scale: number) => {
    const base = project({ x: t.x, y: 0, z: t.z }, cx, cy, scale);
    const tip = project({ x: t.x, y: t.h, z: t.z }, cx, cy, scale);
    const left = project({ x: t.x - t.r, y: 0.14, z: t.z }, cx, cy, scale);
    const right = project({ x: t.x + t.r, y: 0.14, z: t.z }, cx, cy, scale);
    ctx.strokeStyle = '#52402b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(base.x, base.y);
    ctx.lineTo(base.x, base.y - 6);
    ctx.stroke();
    drawPoly([left, tip, right], '#2c5b49', 'rgba(157, 181, 162, 0.35)', 0.8);
  };

  const drawTram = (cx: number, cy: number, scale: number, railR: number) => {
    const pos: Vec3 = {
      x: Math.cos(tramAngle) * railR,
      y: 0.14,
      z: Math.sin(tramAngle) * railR,
    };
    const ahead: Vec3 = {
      x: Math.cos(tramAngle + 0.16) * railR,
      y: 0.1,
      z: Math.sin(tramAngle + 0.16) * railR,
    };
    const pTram = project(pos, cx, cy, scale);
    const pAhead = project(ahead, cx, cy, scale);

    // Warm golden headlight cone
    const headGrad = ctx.createLinearGradient(pTram.x, pTram.y, pAhead.x, pAhead.y);
    headGrad.addColorStop(0, 'rgba(255, 232, 168, 0.55)');
    headGrad.addColorStop(1, 'rgba(255, 232, 168, 0)');
    ctx.strokeStyle = headGrad;
    ctx.lineWidth = 10 * zoom;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(pTram.x, pTram.y);
    ctx.lineTo(pAhead.x, pAhead.y);
    ctx.stroke();

    // Ambient tram aura
    const glow = ctx.createRadialGradient(pTram.x, pTram.y, 2, pTram.x, pTram.y, 28 * zoom);
    glow.addColorStop(0, 'rgba(255, 236, 178, 0.95)');
    glow.addColorStop(0.45, 'rgba(218, 174, 96, 0.36)');
    glow.addColorStop(1, 'rgba(218, 174, 96, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(pTram.x, pTram.y, 28 * zoom, 0, Math.PI * 2);
    ctx.fill();

    // Brass carriage body
    ctx.fillStyle = '#e4c98e';
    ctx.strokeStyle = '#fff5d8';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(pTram.x - 8 * zoom, pTram.y - 5 * zoom, 16 * zoom, 10 * zoom, 4);
    ctx.fill();
    ctx.stroke();

    return pos;
  };

  const drawBellJarGlass = (cx: number, cy: number, scale: number, nowSec: number) => {
    const domeR = scale * zoom * 3.12;
    const domeCenterY = cy - scale * zoom * 0.12;

    // Subtle floating golden dust motes inside the jar
    for (const m of DUST_MOTES) {
      const a = m.angle + nowSec * m.speed;
      const mp = project(
        {
          x: Math.cos(a) * m.radius,
          y: m.yBase + Math.sin(nowSec * 0.9 + m.phase) * 0.14,
          z: Math.sin(a) * m.radius,
        },
        cx,
        cy,
        scale,
      );
      ctx.fillStyle = 'rgba(255, 234, 178, 0.42)';
      ctx.beginPath();
      ctx.arc(mp.x, mp.y, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glass dome silhouette & specular rim highlight
    ctx.save();
    ctx.strokeStyle = 'rgba(228, 201, 142, 0.36)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, domeCenterY, domeR, Math.PI, 0);
    ctx.stroke();

    // Specular curved glass reflection on left shoulder
    ctx.strokeStyle = 'rgba(244, 240, 228, 0.22)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(cx, domeCenterY, domeR * 0.95, Math.PI * 1.12, Math.PI * 1.38);
    ctx.stroke();

    // Crown brass finial atop the bell jar
    ctx.fillStyle = '#d4b582';
    ctx.beginPath();
    ctx.arc(cx, domeCenterY - domeR - 4, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const updateInspectionPanel = (focusId: string) => {
    activeFocus = focusId;
    focusButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.terrariumFocus === focusId));
    });

    const he = isHebrew();
    if (focusId === 'overview') {
      if (inspectTitleEl)
        inspectTitleEl.textContent = he
          ? 'מבט־על · האטלייה בזכוכית'
          : 'Overview · Atelier in Glass';
      if (inspectDescEl)
        inspectDescEl.textContent = he
          ? 'גררו כדי לסובב את פעמון הזכוכית, או בחרו מבנה כדי להתמקד במלאכה שלו.'
          : 'Drag to orbit the glass bell jar, or select any architectural landmark to inspect its craft.';
      return;
    }
    if (focusId === 'tram') {
      if (inspectTitleEl)
        inspectTitleEl.textContent = he ? 'מעקב אחר קרונית הפליז' : 'Following the Brass Tram';
      if (inspectDescEl)
        inspectDescEl.textContent = he
          ? 'המצלמה מלווה את קרונית האור במסלולה סביב האטלייה, כשהיא מאירה את החלונות בדרכה.'
          : 'Camera tracks the luminous brass tram along the circular viaduct as passing windows brighten.';
      return;
    }
    const found = LANDMARKS.find((l) => l.id === focusId);
    if (found) {
      if (inspectTitleEl) inspectTitleEl.textContent = he ? found.titleHe : found.titleEn;
      if (inspectDescEl) inspectDescEl.textContent = he ? found.descHe : found.descEn;
    }
  };

  const renderFrame = (now: number) => {
    const dtMs = Math.max(1, Math.min(60, now - lastTime));
    const dt = dtMs / 1000;
    lastTime = now;
    frameTimeAvg = frameTimeAvg * 0.9 + dtMs * 0.1;

    if (!paused) {
      tramAngle = (tramAngle + dt * 0.52) % (Math.PI * 2);
      if (followTram && !dragging) {
        targetYaw = -tramAngle + Math.PI * 0.35;
      } else if (!dragging && activeFocus === 'overview') {
        targetYaw += dt * 0.055;
      }
    }

    yaw += (targetYaw - yaw) * 0.12;
    pitch += (targetPitch - pitch) * 0.12;
    zoom += (targetZoom - zoom) * 0.12;

    const w = canvas.width;
    const h = canvas.height;
    const cx = w * 0.5;
    const cy = h * 0.62;
    const scale = Math.min(w, h) * 0.145;

    // Deep atmospheric emerald-charcoal studio backdrop
    const bg = ctx.createRadialGradient(cx, cy * 0.68, scale * 0.3, cx, cy, w * 0.72);
    bg.addColorStop(0, '#224138');
    bg.addColorStop(0.52, '#101d19');
    bg.addColorStop(1, '#080a09');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    drawOctagonPlinth(cx, cy, scale);
    drawRailAndViaduct(cx, cy, scale);

    const railR = 2.08;
    const tramPos3D: Vec3 = {
      x: Math.cos(tramAngle) * railR,
      y: 0.14,
      z: Math.sin(tramAngle) * railR,
    };

    // Unified depth-sorted scene graph (buildings + cypress trees + lanterns)
    type DrawItem = { depth: number; draw: () => void };
    const sceneItems: DrawItem[] = [];

    for (const b of LANDMARKS) {
      const d = project({ x: b.x, y: b.h * 0.45, z: b.z }, cx, cy, scale).depth;
      sceneItems.push({
        depth: d,
        draw: () => drawBuilding(b, cx, cy, scale, tramPos3D, activeFocus === b.id),
      });
    }
    for (const t of TREES) {
      const d = project({ x: t.x, y: t.h * 0.4, z: t.z }, cx, cy, scale).depth;
      sceneItems.push({ depth: d, draw: () => drawTree(t, cx, cy, scale) });
    }
    for (const l of LANTERNS) {
      const p = project({ x: l.x, y: 0.24, z: l.z }, cx, cy, scale);
      sceneItems.push({
        depth: p.depth,
        draw: () => {
          const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, 12);
          g.addColorStop(0, 'rgba(255, 232, 168, 0.92)');
          g.addColorStop(1, 'rgba(255, 232, 168, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 12, 0, Math.PI * 2);
          ctx.fill();
        },
      });
    }

    sceneItems.sort((a, b) => b.depth - a.depth);
    for (const item of sceneItems) item.draw();

    drawTram(cx, cy, scale, railR);
    drawBellJarGlass(cx, cy, scale, now / 1000);

    if (fpsEl) {
      const fps = Math.min(60, Math.round(1000 / Math.max(1, frameTimeAvg)));
      fpsEl.textContent = paused ? 'STATIC' : `${fps} FPS · ${frameTimeAvg.toFixed(1)}ms`;
    }

    const settling =
      Math.abs(targetYaw - yaw) > 0.002 ||
      Math.abs(targetPitch - pitch) > 0.002 ||
      Math.abs(targetZoom - zoom) > 0.002;
    if (visible && (!paused || settling)) {
      rafId = window.requestAnimationFrame(renderFrame);
    } else {
      rafId = 0;
    }
  };

  const kick = () => {
    if (!rafId && visible) {
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(renderFrame);
    }
  };

  const syncPause = () => {
    if (!pauseBtn) return;
    pauseBtn.setAttribute('aria-pressed', String(paused));
    const he = isHebrew();
    pauseBtn.textContent = paused
      ? he
        ? 'המשך תנועה'
        : 'Resume orbit'
      : he
        ? 'השהה תנועה'
        : 'Pause orbit';
  };

  const announce = (en: string, he: string) => {
    if (statusEl) statusEl.textContent = isHebrew() ? he : en;
  };

  const onPointerDown = (e: PointerEvent) => {
    dragging = true;
    followTram = false;
    lastX = e.clientX;
    lastY = e.clientY;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    kick();
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    targetYaw += dx * 0.008;
    targetPitch = Math.max(0.22, Math.min(0.92, targetPitch + dy * 0.006));
    kick();
  };

  const onPointerUp = (e: PointerEvent) => {
    dragging = false;
    try {
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      followTram = false;
      targetYaw -= 0.2;
      kick();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      followTram = false;
      targetYaw += 0.2;
      kick();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      targetPitch = Math.min(0.92, targetPitch + 0.08);
      kick();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      targetPitch = Math.max(0.22, targetPitch - 0.08);
      kick();
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      targetZoom = Math.min(1.45, targetZoom + 0.12);
      kick();
    } else if (e.key === '-') {
      e.preventDefault();
      targetZoom = Math.max(0.78, targetZoom - 0.12);
      kick();
    }
  };

  const onPauseClick = () => {
    paused = !paused;
    syncPause();
    announce(
      paused ? 'Orbit paused.' : 'Orbit active.',
      paused ? 'התנועה הושהתה.' : 'התנועה פעילה.',
    );
    kick();
  };

  const onResetClick = () => {
    followTram = false;
    targetYaw = 0.68;
    targetPitch = 0.48;
    targetZoom = 1.0;
    updateInspectionPanel('overview');
    announce('Camera reset to default angle.', 'המצלמה אופסה לזווית ברירת המחדל.');
    kick();
  };

  const onZoomIn = () => {
    targetZoom = Math.min(1.45, targetZoom + 0.14);
    kick();
  };

  const onZoomOut = () => {
    targetZoom = Math.max(0.78, targetZoom - 0.14);
    kick();
  };

  const focusHandlers = focusButtons.map((btn) => {
    const handler = () => {
      const id = btn.dataset.terrariumFocus || 'overview';
      if (id === 'overview') {
        onResetClick();
        return;
      }
      if (id === 'tram') {
        followTram = true;
        paused = false;
        targetPitch = 0.42;
        targetZoom = 1.18;
        syncPause();
        updateInspectionPanel('tram');
        announce('Following the luminous brass tram.', 'עוקב אחר קרונית הפליז המוארת.');
        kick();
        return;
      }
      const landmark = LANDMARKS.find((l) => l.id === id);
      if (landmark) {
        followTram = false;
        targetYaw = landmark.focusYaw;
        targetPitch = landmark.focusPitch;
        targetZoom = landmark.focusZoom;
        updateInspectionPanel(landmark.id);
        announce(`Focused on ${landmark.titleEn}.`, `התמקדות במבנה: ${landmark.titleHe}.`);
        kick();
      }
    };
    btn.addEventListener('click', handler);
    return { btn, handler };
  });

  const onVisibilityChange = () => {
    visible = !document.hidden;
    if (visible) kick();
    else if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const onLangChange = () => {
    syncPause();
    updateInspectionPanel(activeFocus);
  };

  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = Math.round(960 * dpr);
  canvas.height = Math.round(600 * dpr);
  syncPause();
  updateInspectionPanel('overview');
  renderFrame(performance.now());
  if (!paused) kick();

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('keydown', onKeyDown);
  pauseBtn?.addEventListener('click', onPauseClick);
  resetBtn?.addEventListener('click', onResetClick);
  zoomInBtn?.addEventListener('click', onZoomIn);
  zoomOutBtn?.addEventListener('click', onZoomOut);
  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('dupaman:langchange', onLangChange);

  return () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointercancel', onPointerUp);
    canvas.removeEventListener('keydown', onKeyDown);
    pauseBtn?.removeEventListener('click', onPauseClick);
    resetBtn?.removeEventListener('click', onResetClick);
    zoomInBtn?.removeEventListener('click', onZoomIn);
    zoomOutBtn?.removeEventListener('click', onZoomOut);
    focusHandlers.forEach(({ btn, handler }) => btn.removeEventListener('click', handler));
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('dupaman:langchange', onLangChange);
  };
}
