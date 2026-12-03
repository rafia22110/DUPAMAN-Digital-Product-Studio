interface AuthResponse {
  ok?: boolean;
  message?: string;
  error?: string;
  debugLink?: string;
}

export function initLoginForm(): void {
  const form = document.querySelector<HTMLFormElement>('[data-login-form]');
  if (!form) return;

  const status = document.querySelector<HTMLElement>('[data-login-status]');
  const button = form.querySelector<HTMLButtonElement>('[type="submit"]');
  const label = button?.querySelector<HTMLElement>('span:first-child');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    button?.setAttribute('disabled', 'true');
    form.setAttribute('aria-busy', 'true');
    if (label) label.textContent = 'Preparing secure link…';
    if (status) {
      status.dataset.state = '';
      status.textContent = 'Requesting a single-use sign-in link…';
    }

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { accept: 'application/json', 'content-type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form).entries())),
      });
      const result = (await response.json()) as AuthResponse;
      if (!response.ok) throw new Error(result.error || 'The sign-in link could not be sent.');

      if (status) {
        status.dataset.state = 'success';
        status.textContent = result.message || 'Check your inbox for a secure sign-in link.';
        if (result.debugLink) {
          const link = document.createElement('a');
          link.href = result.debugLink;
          link.textContent = ' Open the development sign-in link.';
          status.appendChild(document.createTextNode(' '));
          status.appendChild(link);
        }
      }
      form.reset();
    } catch (error) {
      if (status) {
        status.dataset.state = 'error';
        status.textContent =
          error instanceof Error
            ? error.message
            : 'The sign-in link could not be sent. Please try again.';
      }
    } finally {
      button?.removeAttribute('disabled');
      form.removeAttribute('aria-busy');
      if (label) label.textContent = 'Email me a secure link';
    }
  });
}
