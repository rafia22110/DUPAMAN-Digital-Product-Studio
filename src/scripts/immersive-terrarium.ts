/**
 * Compact real-time 3D procedural miniature glass-terrarium study.
 * Zero external 3D bundle cost: pure perspective-projected 3D geometry on Canvas2D
 * with bounded camera orbit, luminous architectural towers, orbiting brass tram,
 * keyboard controls, reduced-motion static render, and deterministic teardown.
 */

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Building {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  roofColor: string;
  leftColor: string;
  rightColor: string;
  warmWindow: boolean;
}

const BUILDINGS: Building[] = [
  {
    x: -1.3,
    z: -1.1,
    w: 0.72,
    d: 0.72,
    h: 1.55,
    roofColor: '#c8ab72',
    leftColor: '#1f4439',
    rightColor: '#2d5c4e',
    warmWindow: true,
  },
  {
    x: -0.35,
    z: -1.25,
    w: 0.65,
    d: 0.65,
    h: 2.1,
    roofColor: '#b99865',
    leftColor: '#1a3830',
    rightColor: '#295146',
    warmWindow: true,
  },
  {
    x: 0.65,
    z: -1.05,
    w: 0.8,
    d: 0.68,
    h: 1.35,
    roofColor: '#9db5a2',
    leftColor: '#234a3e',
    rightColor: '#366859',
    warmWindow: true,
  },
  {
    x: -1.2,
    z: 0.05,
    w: 0.68,
    d: 0.72,
    h: 1.1,
    roofColor: '#a9936d',
    leftColor: '#254c41',
    rightColor: '#376a5c',
    warmWindow: false,
  },
  {
    x: -0.05,
    z: -0.1,
    w: 0.92,
    d: 0.92,
    h: 2.55,
    roofColor: '#e4c98e',
    leftColor: '#17362e',
    rightColor: '#265347',
    warmWindow: true,
  },
  {
    x: 1.15,
    z: -0.05,
    w: 0.68,
    d: 0.75,
    h: 1.48,
    roofColor: '#b99865',
    leftColor: '#21473c',
    rightColor: '#316154',
    warmWindow: true,
  },
  {
    x: -0.95,
    z: 1.05,
    w: 0.74,
    d: 0.62,
    h: 0.95,
    roofColor: '#8fae9c',
    leftColor: '#244b3f',
    rightColor: '#356657',
    warmWindow: true,
  },
  {
    x: 0.25,
    z: 1.15,
    w: 0.76,
    d: 0.66,
    h: 1.25,
    roofColor: '#c8ab72',
    leftColor: '#1c3e34',
    rightColor: '#2c594c',
    warmWindow: true,
  },
  {
    x: 1.2,
    z: 1.0,
    w: 0.58,
    d: 0.58,
    h: 0.85,
    roofColor: '#9db5a2',
    leftColor: '#23483d',
    rightColor: '#336254',
    warmWindow: false,
  },
];

export function initImmersiveTerrarium(root: HTMLElement): () => void {
  const canvas = root.querySelector<HTMLCanvasElement>('[data-terrarium-canvas]');
  const pauseBtn = root.querySelector<HTMLButtonElement>('[data-terrarium-pause]');
  const resetBtn = root.querySelector<HTMLButtonElement>('[data-terrarium-reset]');
  const statusEl = root.querySelector<HTMLElement>('[data-terrarium-status]');
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let yaw = 0.68;
  let pitch = 0.52;
  let targetYaw = yaw;
  let targetPitch = pitch;
  let tramAngle = 0.4;
  let paused = reducedMotion;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let rafId = 0;
  let lastTime = performance.now();
  let visible = true;

  const project = (
    p: Vec3,
    cx: number,
    cy: number,
    scale: number,
  ): { x: number; y: number; depth: number } => {
    const cyaw = Math.cos(yaw);
    const syaw = Math.sin(yaw);
    const cpitch = Math.cos(pitch);
    const spitch = Math.sin(pitch);

    const x1 = p.x * cyaw - p.z * syaw;
    const z1 = p.x * syaw + p.z * cyaw;
    const y2 = p.y * cpitch - z1 * spitch;
    const z2 = p.y * spitch + z1 * cpitch;

    const camDist = 9.5;
    const persp = camDist / (camDist + z2);
    return {
      x: cx + x1 * scale * persp,
      y: cy - y2 * scale * persp,
      depth: z2,
    };
  };

  const drawPoly = (pts: Array<{ x: number; y: number }>, fill: string, stroke?: string) => {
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
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  };

  const renderFrame = (now: number) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    yaw += (targetYaw - yaw) * 0.14;
    pitch += (targetPitch - pitch) * 0.14;
    if (!paused) {
      tramAngle = (tramAngle + dt * 0.55) % (Math.PI * 2);
      if (!dragging) targetYaw += dt * 0.06;
    }

    const w = canvas.width;
    const h = canvas.height;
    const cx = w * 0.5;
    const cy = h * 0.58;
    const scale = Math.min(w, h) * 0.155;

    // Atmospheric backdrop
    const bg = ctx.createRadialGradient(cx, cy * 0.72, scale * 0.4, cx, cy, w * 0.72);
    bg.addColorStop(0, '#223d35');
    bg.addColorStop(0.55, '#111e1a');
    bg.addColorStop(1, '#0a0d0c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Base plinth
    const plinthR = 2.55;
    const baseTop = [
      project({ x: -plinthR, y: 0, z: -plinthR }, cx, cy, scale),
      project({ x: plinthR, y: 0, z: -plinthR }, cx, cy, scale),
      project({ x: plinthR, y: 0, z: plinthR }, cx, cy, scale),
      project({ x: -plinthR, y: 0, z: plinthR }, cx, cy, scale),
    ];
    drawPoly(baseTop, '#183029', 'rgba(212, 181, 130, 0.55)');

    // Orbit rail ring
    ctx.beginPath();
    const railR = 2.05;
    for (let i = 0; i <= 48; i += 1) {
      const a = (i / 48) * Math.PI * 2;
      const pt = project(
        { x: Math.cos(a) * railR, y: 0.03, z: Math.sin(a) * railR },
        cx,
        cy,
        scale,
      );
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    ctx.strokeStyle = 'rgba(228, 201, 142, 0.62)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Sort buildings back-to-front by projected center depth
    const sorted = BUILDINGS.map((b) => ({
      b,
      depth: project({ x: b.x, y: b.h * 0.5, z: b.z }, cx, cy, scale).depth,
    })).sort((a, b) => b.depth - a.depth);

    for (const { b } of sorted) {
      const hw = b.w / 2;
      const hd = b.d / 2;
      const p000 = project({ x: b.x - hw, y: 0, z: b.z - hd }, cx, cy, scale);
      const p100 = project({ x: b.x + hw, y: 0, z: b.z - hd }, cx, cy, scale);
      const p101 = project({ x: b.x + hw, y: 0, z: b.z + hd }, cx, cy, scale);
      const p001 = project({ x: b.x - hw, y: 0, z: b.z + hd }, cx, cy, scale);

      const p010 = project({ x: b.x - hw, y: b.h, z: b.z - hd }, cx, cy, scale);
      const p110 = project({ x: b.x + hw, y: b.h, z: b.z - hd }, cx, cy, scale);
      const p111 = project({ x: b.x + hw, y: b.h, z: b.z + hd }, cx, cy, scale);
      const p011 = project({ x: b.x - hw, y: b.h, z: b.z + hd }, cx, cy, scale);

      const faces = [
        { pts: [p000, p100, p110, p010], color: b.leftColor, depth: (p000.depth + p100.depth) / 2 },
        {
          pts: [p100, p101, p111, p110],
          color: b.rightColor,
          depth: (p100.depth + p101.depth) / 2,
        },
        { pts: [p101, p001, p011, p111], color: b.leftColor, depth: (p101.depth + p001.depth) / 2 },
        {
          pts: [p001, p000, p010, p011],
          color: b.rightColor,
          depth: (p001.depth + p000.depth) / 2,
        },
      ].sort((a, c) => c.depth - a.depth);

      for (const face of faces) {
        drawPoly(face.pts, face.color, 'rgba(228, 201, 142, 0.22)');
      }
      drawPoly([p010, p110, p111, p011], b.roofColor, 'rgba(255, 244, 219, 0.42)');

      if (b.warmWindow) {
        const win = project({ x: b.x, y: b.h * 0.62, z: b.z }, cx, cy, scale);
        ctx.fillStyle = 'rgba(255, 224, 152, 0.85)';
        ctx.beginPath();
        ctx.arc(win.x, win.y, Math.max(2.5, scale * 0.045), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Orbiting luminous brass tram / vessel
    const tramPos = project(
      { x: Math.cos(tramAngle) * railR, y: 0.14, z: Math.sin(tramAngle) * railR },
      cx,
      cy,
      scale,
    );
    const glow = ctx.createRadialGradient(tramPos.x, tramPos.y, 2, tramPos.x, tramPos.y, 26);
    glow.addColorStop(0, 'rgba(255, 234, 176, 0.95)');
    glow.addColorStop(0.5, 'rgba(212, 168, 92, 0.35)');
    glow.addColorStop(1, 'rgba(212, 168, 92, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(tramPos.x, tramPos.y, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3d1';
    ctx.beginPath();
    ctx.arc(tramPos.x, tramPos.y, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Terrarium glass bell arch overlay
    ctx.strokeStyle = 'rgba(228, 201, 142, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy - scale * 0.4, scale * 3.15, Math.PI, 0);
    ctx.stroke();

    if (
      visible &&
      (!paused || Math.abs(targetYaw - yaw) > 0.002 || Math.abs(targetPitch - pitch) > 0.002)
    ) {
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
    pauseBtn.textContent = paused ? 'Resume orbit' : 'Pause orbit';
  };

  const onPointerDown = (e: PointerEvent) => {
    dragging = true;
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
    targetPitch = Math.max(0.24, Math.min(0.95, targetPitch + dy * 0.006));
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
      targetYaw -= 0.18;
      kick();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      targetYaw += 0.18;
      kick();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      targetPitch = Math.min(0.95, targetPitch + 0.08);
      kick();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      targetPitch = Math.max(0.24, targetPitch - 0.08);
      kick();
    }
  };

  const onPauseClick = () => {
    paused = !paused;
    syncPause();
    if (statusEl) statusEl.textContent = paused ? 'Orbit paused.' : 'Orbit active.';
    kick();
  };

  const onResetClick = () => {
    targetYaw = 0.68;
    targetPitch = 0.52;
    if (statusEl) statusEl.textContent = 'Camera reset to default angle.';
    kick();
  };

  const onVisibilityChange = () => {
    visible = !document.hidden;
    if (visible) kick();
    else if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  canvas.width = 960;
  canvas.height = 600;
  syncPause();
  renderFrame(performance.now());
  if (!paused) kick();

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('keydown', onKeyDown);
  pauseBtn?.addEventListener('click', onPauseClick);
  resetBtn?.addEventListener('click', onResetClick);
  document.addEventListener('visibilitychange', onVisibilityChange);

  return () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointercancel', onPointerUp);
    canvas.removeEventListener('keydown', onKeyDown);
    pauseBtn?.removeEventListener('click', onPauseClick);
    resetBtn?.removeEventListener('click', onResetClick);
    document.removeEventListener('visibilitychange', onVisibilityChange);
  };
}
