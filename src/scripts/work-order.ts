interface WorkOrderResponse {
  ok?: boolean;
  message?: string;
  error?: string;
  fields?: Record<string, string>;
  reference?: string;
  estimate?: { formatted?: string; note?: string };
}

export function initWorkOrderForm(): void {
  const form = document.querySelector<HTMLFormElement>('[data-work-order-form]');
  if (!form) return;

  const status = form.querySelector<HTMLElement>('[data-form-status]');
  const submit = form.querySelector<HTMLButtonElement>('[type="submit"]');
  const label = submit?.querySelector<HTMLElement>('span:first-child');
  const resultPanel = document.querySelector<HTMLElement>('[data-quote-result]');
  const reference = document.querySelector<HTMLElement>('[data-quote-reference]');
  const estimate = document.querySelector<HTMLElement>('[data-quote-estimate]');

  const clearErrors = () => {
    form.querySelectorAll<HTMLElement>('[data-error-for]').forEach((element) => {
      element.textContent = '';
    });
    form.querySelectorAll<HTMLElement>('[aria-invalid="true"]').forEach((element) => {
      element.removeAttribute('aria-invalid');
    });
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearErrors();
    if (!form.reportValidity()) return;

    submit?.setAttribute('disabled', 'true');
    form.setAttribute('aria-busy', 'true');
    if (label) label.textContent = 'Registering work order…';
    if (status) {
      status.dataset.state = '';
      status.textContent = 'Validating scope and registering your work order…';
    }
    if (resultPanel) resultPanel.hidden = true;

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { accept: 'application/json', 'content-type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form).entries())),
      });
      const result = (await response.json()) as WorkOrderResponse;

      if (!response.ok) {
        if (result.fields) {
          for (const [name, message] of Object.entries(result.fields)) {
            const error = form.querySelector<HTMLElement>(`[data-error-for="${name}"]`);
            const input = form.elements.namedItem(name);
            if (error) error.textContent = message;
            if (input instanceof HTMLElement) input.setAttribute('aria-invalid', 'true');
          }
        }
        form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
        throw new Error(result.error || 'The work order could not be registered.');
      }

      form.reset();
      if (status) {
        status.dataset.state = 'success';
        status.textContent = result.message || 'Your work order has been registered.';
      }
      if (reference) reference.textContent = result.reference || '';
      if (estimate) estimate.textContent = result.estimate?.formatted || 'Scope review required';
      if (resultPanel) {
        resultPanel.hidden = false;
        resultPanel.focus();
      }
    } catch (error) {
      if (status) {
        status.dataset.state = 'error';
        status.textContent =
          error instanceof Error
            ? `${error.message} You can also email rafiargsnti221169@gmail.com.`
            : 'The work order could not be registered. Please email DUPAMAN directly.';
      }
    } finally {
      submit?.removeAttribute('disabled');
      form.removeAttribute('aria-busy');
      if (label) label.textContent = 'Register work order';
    }
  });
}
