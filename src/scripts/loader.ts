export function initWaveLoader(): void {
  const loader = document.querySelector<HTMLElement>('[data-wave-loader]');
  const enabled = document.documentElement.classList.contains('loader-active');

  if (!loader || !enabled) {
    loader?.remove();
    document.documentElement.classList.remove('loader-active');
    return;
  }

  const count = loader.querySelector<HTMLElement>('[data-loader-count]');
  const mass = loader.querySelector<HTMLElement>('.wave-loader__mass');
  let finished = false;

  const setProgress = (value: number) => {
    const progress = Math.max(8, Math.min(100, Math.round(value)));
    loader.setAttribute('aria-valuenow', String(progress));
    if (count) count.textContent = String(progress).padStart(2, '0');
    mass?.style.setProperty('--wave-offset', `${88 - progress * 0.9}%`);
  };

  const finish = () => {
    if (finished) return;
    finished = true;
    setProgress(100);
    try {
      sessionStorage.setItem('dupaman-intro-seen', '1');
    } catch {}
    window.setTimeout(() => {
      loader.classList.add('is-complete');
      document.documentElement.classList.remove('loader-active');
      window.setTimeout(() => loader.remove(), 550);
    }, 180);
  };

  setProgress(12);
  if (document.readyState === 'interactive') setProgress(48);
  if (document.readyState === 'complete') {
    finish();
    return;
  }

  document.addEventListener(
    'readystatechange',
    () => {
      if (document.readyState === 'interactive') setProgress(48);
    },
    { once: true },
  );
  document.fonts?.ready.then(() => setProgress(76)).catch(() => setProgress(76));
  window.addEventListener('load', finish, { once: true });
  // A broken third-party resource must never trap visitors behind the intro.
  window.setTimeout(finish, 8000);
}
