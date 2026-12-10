export type RevealMode = 'lens' | 'erase' | 'amber' | 'frost' | 'violet';
export type RevealPairId = 'portrait' | 'eyes' | 'landscape';

interface RevealPairSpec {
  id: RevealPairId;
  colorSrc: string;
  matteSrc: string;
  aspect: number;
  labelEn: string;
  labelHe: string;
  altEn: string;
  altHe: string;
  restEyeHint?: boolean;
}

export const REVEAL_PAIRS: Record<RevealPairId, RevealPairSpec> = {
  portrait: {
    id: 'portrait',
    colorSrc: '/visuals/reveal/portrait-color.webp',
    matteSrc: '/visuals/reveal/portrait-matte.webp',
    aspect: 1,
    labelEn: 'Portrait (Primary 1:1)',
    labelHe: 'דיוקן (ראשי 1:1)',
    altEn:
      'Close-up portrait painted in rich full-spectrum pigment beneath a dark matte charcoal layer',
    altHe: 'דיוקן תקריב בצבעים עזים מתחת לשכבת פחם כהה ומאט',
    restEyeHint: true,
  },
  eyes: {
    id: 'eyes',
    colorSrc: '/visuals/reveal/eyes-bright.webp',
    matteSrc: '/visuals/reveal/eyes-dark.webp',
    aspect: 1280 / 714,
    labelEn: 'Eyes (Wide 16:9)',
    labelHe: 'עיניים (רחב)',
    altEn: 'Luminous close-up study of eyes emerging from a shadowed matte surface',
    altHe: 'מחקר תקריב מואר של עיניים הנגלות מתוך משטח כהה',
  },
  landscape: {
    id: 'landscape',
    colorSrc: '/visuals/reveal/landscape-color.webp',
    matteSrc: '/visuals/reveal/landscape-matte.webp',
    aspect: 1,
    labelEn: 'Landscape (1:1)',
    labelHe: 'נוף (1:1)',
    altEn: 'Vibrant landscape study revealed beneath a dark monochrome matte veil',
    altHe: 'מחקר נוף צבעוני הנגלה מתחת לכיסוי מאט מונוכרומטי',
  },
};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number,
) {
  const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
  const drawW = img.naturalWidth * scale;
  const drawH = img.naturalHeight * scale;
  const offsetX = (width - drawW) / 2;
  const offsetY = (height - drawH) / 2;
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

export function initRevealLab(root: HTMLElement): () => void {
  const canvas = root.querySelector<HTMLCanvasElement>('[data-reveal-canvas]');
  const stageWrap = root.querySelector<HTMLElement>('[data-reveal-stage]');
  const pairSelect = root.querySelector('[data-reveal-pair]') as HTMLSelectElement | null;
  const sizeInput = root.querySelector<HTMLInputElement>('[data-reveal-size]');
  const sizeOutput = root.querySelector<HTMLElement>('[data-reveal-size-value]');
  const modeButtons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-reveal-mode]'));
  const fullButton = root.querySelector<HTMLButtonElement>('[data-reveal-toggle]');
  const resetButton = root.querySelector<HTMLButtonElement>('[data-reveal-reset]');
  const undoButton = root.querySelector<HTMLButtonElement>('[data-reveal-undo]');
  const touchButton = root.querySelector<HTMLButtonElement>('[data-reveal-touch-lock]');
  const statusEl = root.querySelector<HTMLElement>('[data-reveal-status]');
  const fallbackImg = root.querySelector<HTMLImageElement>('[data-reveal-fallback]');

  if (!canvas || !stageWrap) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const matteLayer = document.createElement('canvas');
  const matteCtx = matteLayer.getContext('2d');
  const maskCanvas = document.createElement('canvas');
  const maskCtx = maskCanvas.getContext('2d');
  if (!matteCtx || !maskCtx) return () => {};

  const imageCache = new Map<string, Promise<HTMLImageElement>>();
  const undoStack: ImageData[] = [];
  const MAX_UNDO = 10;

  let mode: RevealMode = 'lens';
  let pairId: RevealPairId = 'portrait';
  let full = false;
  let active = false;
  let pointerDown = false;
  let touchLocked = false;
  let epoch = 0;
  let rafId = 0;
  let dirty = false;
  let baseImg: HTMLImageElement | null = null;
  let topImg: HTMLImageElement | null = null;
  let pointerX = 500;
  let pointerY = 500;
  let lastPoint: { x: number; y: number } | null = null;
  let cachedRect: DOMRect | null = null;

  const isHebrew = () => document.documentElement.lang === 'he';

  const getCachedImage = (src: string) => {
    let promise = imageCache.get(src);
    if (!promise) {
      promise = loadImage(src);
      imageCache.set(src, promise);
    }
    return promise;
  };

  const announce = (en: string, he: string) => {
    if (statusEl) statusEl.textContent = isHebrew() ? he : en;
  };

  const getRadius = () => Number(sizeInput?.value || 115);

  const syncUndoButton = () => {
    if (undoButton) undoButton.disabled = undoStack.length === 0;
  };

  const syncFullButton = () => {
    if (!fullButton) return;
    fullButton.setAttribute('aria-pressed', String(full));
    const showEn = full ? 'Hide artwork' : 'Show all';
    const showHe = full ? 'הסתר יצירה' : 'הצג הכול';
    fullButton.textContent = isHebrew() ? showHe : showEn;
    stageWrap.classList.toggle('is-full', full);
  };

  const syncTouchButton = () => {
    if (!touchButton) return;
    touchButton.setAttribute('aria-pressed', String(touchLocked));
    stageWrap.classList.toggle('is-touch-locked', touchLocked);
    canvas.style.touchAction = touchLocked ? 'none' : 'pan-y';
    const labelEn = touchLocked ? 'Exit draw lock' : 'Touch draw mode';
    const labelHe = touchLocked ? 'יציאה ממצב ציור' : 'מצב ציור במגע';
    touchButton.textContent = isHebrew() ? labelHe : labelEn;
  };

  const scheduleRender = () => {
    dirty = true;
    if (rafId) return;
    rafId = window.requestAnimationFrame(() => {
      rafId = 0;
      if (!dirty) return;
      dirty = false;
      render();
    });
  };

  const paintFeatherHole = (
    target: CanvasRenderingContext2D,
    px: number,
    py: number,
    r: number,
  ) => {
    const inner = Math.max(2, r * 0.62);
    const gradient = target.createRadialGradient(px, py, inner, px, py, r);
    gradient.addColorStop(0, 'rgba(0,0,0,1)');
    gradient.addColorStop(0.75, 'rgba(0,0,0,0.88)');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    target.fillStyle = gradient;
    target.fillRect(px - r, py - r, r * 2, r * 2);
  };

  const paintStrokeTo = (px: number, py: number) => {
    const r = getRadius();
    if (lastPoint) {
      const dist = Math.hypot(px - lastPoint.x, py - lastPoint.y);
      const step = Math.max(4, r * 0.22);
      const count = Math.max(1, Math.ceil(dist / step));
      for (let i = 1; i <= count; i += 1) {
        const t = i / count;
        paintFeatherHole(
          maskCtx,
          lastPoint.x + (px - lastPoint.x) * t,
          lastPoint.y + (py - lastPoint.y) * t,
          r,
        );
      }
    } else {
      paintFeatherHole(maskCtx, px, py, r);
    }
    lastPoint = { x: px, y: py };
  };

  const pushUndoSnapshot = () => {
    if (!maskCanvas.width || !maskCanvas.height) return;
    undoStack.push(maskCtx.getImageData(0, 0, maskCanvas.width, maskCanvas.height));
    if (undoStack.length > MAX_UNDO) undoStack.shift();
    syncUndoButton();
  };

  const render = () => {
    if (!baseImg || !topImg) return;
    const w = canvas.width;
    const h = canvas.height;
    const r = getRadius();

    ctx.clearRect(0, 0, w, h);
    drawCover(ctx, baseImg, w, h);
    if (full) return;

    matteCtx.globalCompositeOperation = 'source-over';
    matteCtx.clearRect(0, 0, w, h);
    drawCover(matteCtx, topImg, w, h);

    matteCtx.globalCompositeOperation = 'destination-out';
    if (mode === 'erase') {
      matteCtx.drawImage(maskCanvas, 0, 0);
      if (active) {
        // Subtle live cursor preview inside erase mode without mutating mask
        paintFeatherHole(matteCtx, pointerX, pointerY, r * 0.45);
      }
    } else if (active) {
      paintFeatherHole(matteCtx, pointerX, pointerY, r);
    }
    matteCtx.globalCompositeOperation = 'source-over';

    ctx.drawImage(matteLayer, 0, 0);

    // Subtle rest-state luminous glint on portrait eyes so the surface feels alive
    if (!active && mode !== 'erase' && REVEAL_PAIRS[pairId].restEyeHint) {
      ctx.save();
      ctx.globalAlpha = 0.22;
      const leftEyeX = w * 0.23;
      const rightEyeX = w * 0.74;
      const eyeY = h * 0.305;
      const eyeR = w * 0.085;
      for (const ex of [leftEyeX, rightEyeX]) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(ex, eyeY, eyeR, 0, Math.PI * 2);
        ctx.clip();
        drawCover(ctx, baseImg, w, h);
        ctx.restore();
      }
      ctx.restore();
    }

    if (active && (mode === 'amber' || mode === 'frost' || mode === 'violet')) {
      const lensR = r * 0.88;
      ctx.save();
      ctx.beginPath();
      ctx.arc(pointerX, pointerY, lensR, 0, Math.PI * 2);
      ctx.clip();
      if (mode === 'frost') {
        ctx.filter = 'blur(6px) saturate(0.68)';
        drawCover(ctx, baseImg, w, h);
        ctx.filter = 'none';
        ctx.fillStyle = 'rgba(205, 224, 255, 0.16)';
        ctx.fillRect(pointerX - lensR, pointerY - lensR, lensR * 2, lensR * 2);
      } else if (mode === 'violet') {
        ctx.fillStyle = 'rgba(138, 92, 224, 0.24)';
        ctx.fillRect(pointerX - lensR, pointerY - lensR, lensR * 2, lensR * 2);
      } else {
        ctx.fillStyle = 'rgba(218, 140, 32, 0.28)';
        ctx.fillRect(pointerX - lensR, pointerY - lensR, lensR * 2, lensR * 2);
      }
      ctx.restore();

      // Delicate optical rim
      ctx.save();
      ctx.beginPath();
      ctx.arc(pointerX, pointerY, lensR, 0, Math.PI * 2);
      ctx.strokeStyle =
        mode === 'amber'
          ? 'rgba(235, 192, 114, 0.65)'
          : mode === 'violet'
            ? 'rgba(196, 166, 255, 0.65)'
            : 'rgba(216, 232, 255, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    } else if (active && (mode === 'lens' || mode === 'erase')) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(pointerX, pointerY, mode === 'erase' ? r * 0.92 : r * 0.84, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(228, 201, 142, 0.52)';
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.restore();
    }
  };

  const reset = (silent = false) => {
    maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
    undoStack.length = 0;
    syncUndoButton();
    full = false;
    active = false;
    lastPoint = null;
    syncFullButton();
    scheduleRender();
    if (!silent) {
      announce('Surface reset to matte.', 'המשטח אופס לשכבת המאט.');
    }
  };

  const loadPair = async (nextId: RevealPairId) => {
    pairId = nextId;
    const spec = REVEAL_PAIRS[pairId];
    const currentEpoch = ++epoch;
    stageWrap.dataset.loading = 'true';
    stageWrap.dataset.error = 'false';
    announce('Loading optical pair…', 'טוען זוג תמונות…');

    try {
      const [loadedBase, loadedTop] = await Promise.all([
        getCachedImage(spec.colorSrc),
        getCachedImage(spec.matteSrc),
      ]);
      if (currentEpoch !== epoch) return;

      baseImg = loadedBase;
      topImg = loadedTop;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const logicalW = Math.round(960 * (dpr > 1.25 ? 1.25 : 1));
      const logicalH = Math.round(logicalW / spec.aspect);
      canvas.width = logicalW;
      canvas.height = logicalH;
      matteLayer.width = logicalW;
      matteLayer.height = logicalH;
      maskCanvas.width = logicalW;
      maskCanvas.height = logicalH;
      stageWrap.style.aspectRatio = String(spec.aspect);

      pointerX = logicalW / 2;
      pointerY = logicalH / 2;
      stageWrap.style.setProperty('--x', '50%');
      stageWrap.style.setProperty('--y', '50%');
      stageWrap.style.setProperty('--r', `${getRadius()}px`);

      if (fallbackImg) {
        fallbackImg.src = spec.colorSrc;
        fallbackImg.alt = isHebrew() ? spec.altHe : spec.altEn;
      }

      stageWrap.dataset.loading = 'false';
      reset(true);
      announce(
        `Ready · ${spec.labelEn}. Move pointer or use arrows.`,
        `מוכן · ${spec.labelHe}. הזיזו את הסמן או השתמשו בחצים.`,
      );
    } catch {
      if (currentEpoch !== epoch) return;
      stageWrap.dataset.loading = 'false';
      stageWrap.dataset.error = 'true';
      announce(
        'Optical artwork could not load. Showing fallback image.',
        'לא ניתן היה לטעון את שכבת הניסוי. מוצגת תמונת גיבוי.',
      );
    }
  };

  const updatePointerFromEvent = (e: PointerEvent) => {
    const rect = cachedRect || canvas.getBoundingClientRect();
    const relX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const relY = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
    pointerX = (relX / rect.width) * canvas.width;
    pointerY = (relY / rect.height) * canvas.height;
    stageWrap.style.setProperty('--x', `${relX}px`);
    stageWrap.style.setProperty('--y', `${relY}px`);
    active = true;
  };

  const onPointerEnter = () => {
    cachedRect = canvas.getBoundingClientRect();
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === 'touch' && !touchLocked && mode !== 'erase') {
      // Allow vertical scrolling by default on touch; tap still reveals at point
      cachedRect = canvas.getBoundingClientRect();
      updatePointerFromEvent(e);
      scheduleRender();
      return;
    }
    cachedRect = canvas.getBoundingClientRect();
    pointerDown = true;
    lastPoint = null;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without active pointerId
    }
    if (mode === 'erase') {
      pushUndoSnapshot();
    }
    updatePointerFromEvent(e);
    if (mode === 'erase') {
      paintStrokeTo(pointerX, pointerY);
    }
    scheduleRender();
  };

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch' && !touchLocked && !pointerDown) return;
    if (!cachedRect) cachedRect = canvas.getBoundingClientRect();
    const events =
      mode === 'erase' && pointerDown && typeof e.getCoalescedEvents === 'function'
        ? e.getCoalescedEvents()
        : [e];
    const samples = events.length ? events : [e];
    for (const sample of samples) {
      updatePointerFromEvent(sample);
      if (mode === 'erase' && pointerDown) {
        paintStrokeTo(pointerX, pointerY);
      }
    }
    scheduleRender();
  };

  const onPointerUp = (e: PointerEvent) => {
    if (pointerDown) {
      pointerDown = false;
      lastPoint = null;
      try {
        if (canvas.hasPointerCapture(e.pointerId)) {
          canvas.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }
    }
  };

  const onPointerLeave = () => {
    cachedRect = null;
    if (!pointerDown) {
      active = false;
      scheduleRender();
    }
  };

  const onFocus = () => {
    active = true;
    scheduleRender();
  };

  const onBlur = () => {
    if (!pointerDown) {
      active = false;
      scheduleRender();
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const step = Math.round(canvas.width * 0.032);
    const offsets: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const delta = offsets[e.key];
    if (delta) {
      e.preventDefault();
      pointerX = Math.max(0, Math.min(canvas.width, pointerX + delta[0]));
      pointerY = Math.max(0, Math.min(canvas.height, pointerY + delta[1]));
      const rect = canvas.getBoundingClientRect();
      stageWrap.style.setProperty('--x', `${(pointerX / canvas.width) * rect.width}px`);
      stageWrap.style.setProperty('--y', `${(pointerY / canvas.height) * rect.height}px`);
      active = true;
      scheduleRender();
      return;
    }
    if (e.code === 'Space' && mode === 'erase') {
      e.preventDefault();
      pushUndoSnapshot();
      lastPoint = null;
      paintStrokeTo(pointerX, pointerY);
      active = true;
      scheduleRender();
      announce('Painted aperture stroke.', 'נמחקה נקודה משכבת הכיסוי.');
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      reset();
    }
  };

  const onResize = () => {
    cachedRect = null;
  };

  const onModeClick = (button: HTMLButtonElement) => {
    const nextMode = (button.dataset.revealMode || 'lens') as RevealMode;
    mode = nextMode;
    modeButtons.forEach((candidate) => {
      candidate.setAttribute('aria-pressed', String(candidate === button));
    });
    if (mode === 'erase') {
      touchLocked = true;
      syncTouchButton();
    }
    active = true;
    scheduleRender();
    const modeNames: Record<RevealMode, [string, string]> = {
      lens: ['Lens mode active.', 'מצב עדשה פעיל.'],
      erase: [
        'Erase mode active. Drag or press Space to paint.',
        'מצב מחיקה פעיל. גררו או לחצו רווח.',
      ],
      amber: ['Amber Glass optical filter active.', 'מסנן זכוכית ענברית פעיל.'],
      frost: ['Frosted Glass filter active.', 'מסנן זכוכית חלבית פעיל.'],
      violet: ['Violet Optical Glass filter active.', 'מסנן זכוכית אולטרה־סגולה פעיל.'],
    };
    announce(modeNames[mode][0], modeNames[mode][1]);
  };

  const onFullClick = () => {
    full = !full;
    syncFullButton();
    scheduleRender();
    announce(
      full ? 'Full color artwork revealed.' : 'Matte surface restored.',
      full ? 'היצירה המלאה בצבע מוצגת.' : 'שכבת המאט הוחזרה.',
    );
  };

  const onUndoClick = () => {
    const prev = undoStack.pop();
    if (!prev) return;
    maskCtx.putImageData(prev, 0, 0);
    syncUndoButton();
    scheduleRender();
    announce('Undid last stroke.', 'בוטלה משיחת המחיקה האחרונה.');
  };

  const onSizeInput = () => {
    const val = getRadius();
    stageWrap.style.setProperty('--r', `${val}px`);
    if (sizeOutput) sizeOutput.textContent = `${val}px`;
    scheduleRender();
  };

  const onTouchClick = () => {
    touchLocked = !touchLocked;
    syncTouchButton();
    announce(
      touchLocked
        ? 'Touch draw mode enabled inside stage.'
        : 'Touch draw mode exited. Normal page scrolling active.',
      touchLocked ? 'מצב ציור במגע פעיל בתוך הבמה.' : 'יצאתם ממצב מגע. גלילת הדף רגילה.',
    );
  };

  const onPairChange = () => {
    if (!pairSelect) return;
    loadPair(pairSelect.value as RevealPairId);
  };

  const onLangChange = () => {
    syncFullButton();
    syncTouchButton();
  };

  canvas.addEventListener('pointerenter', onPointerEnter);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('pointerleave', onPointerLeave);
  canvas.addEventListener('focus', onFocus);
  canvas.addEventListener('blur', onBlur);
  canvas.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('dupaman:langchange', onLangChange);

  const modeHandlers = modeButtons.map((button) => {
    const handler = () => onModeClick(button);
    button.addEventListener('click', handler);
    return { button, handler };
  });
  fullButton?.addEventListener('click', onFullClick);
  const resetHandler = () => reset();
  resetButton?.addEventListener('click', resetHandler);
  undoButton?.addEventListener('click', onUndoClick);
  touchButton?.addEventListener('click', onTouchClick);
  sizeInput?.addEventListener('input', onSizeInput);
  pairSelect?.addEventListener('change', onPairChange);

  syncFullButton();
  syncTouchButton();
  syncUndoButton();
  onSizeInput();
  loadPair((pairSelect?.value as RevealPairId) || 'portrait');

  return () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    canvas.removeEventListener('pointerenter', onPointerEnter);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointercancel', onPointerUp);
    canvas.removeEventListener('pointerleave', onPointerLeave);
    canvas.removeEventListener('focus', onFocus);
    canvas.removeEventListener('blur', onBlur);
    canvas.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('dupaman:langchange', onLangChange);
    modeHandlers.forEach(({ button, handler }) => button.removeEventListener('click', handler));
    fullButton?.removeEventListener('click', onFullClick);
    resetButton?.removeEventListener('click', resetHandler);
    undoButton?.removeEventListener('click', onUndoClick);
    touchButton?.removeEventListener('click', onTouchClick);
    sizeInput?.removeEventListener('input', onSizeInput);
    pairSelect?.removeEventListener('change', onPairChange);
    matteLayer.width = 0;
    maskCanvas.width = 0;
  };
}
