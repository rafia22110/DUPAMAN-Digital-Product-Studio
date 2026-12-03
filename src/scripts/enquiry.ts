interface EnquiryResponse {
  ok?: boolean;
  message?: string;
  error?: string;
  fields?: Record<string, string>;
}

export function initEnquiryForm(): void {
  const form = document.querySelector<HTMLFormElement>('[data-enquiry-form]');
  if (!form) return;

  const status = form.querySelector<HTMLElement>('[data-form-status]');
  const submit = form.querySelector<HTMLButtonElement>('[data-submit-button]');
  const submitLabel = submit?.querySelector<HTMLElement>('span:first-child');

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

    const payload = Object.fromEntries(new FormData(form).entries());
    submit?.setAttribute('disabled', 'true');
    form.setAttribute('aria-busy', 'true');
    if (submitLabel) submitLabel.textContent = 'Sending securely…';
    if (status) {
      status.dataset.state = '';
      status.textContent = 'Sending your project brief…';
    }

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'content-type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as EnquiryResponse;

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
        throw new Error(result.error || 'The enquiry could not be sent.');
      }

      form.reset();
      if (status) {
        status.dataset.state = 'success';
        status.textContent =
          result.message || 'Your project brief has been received. We will be in touch shortly.';
      }
    } catch (error) {
      if (status) {
        status.dataset.state = 'error';
        status.textContent =
          error instanceof Error
            ? `${error.message} You can also email rafiargsnti221169@gmail.com directly.`
            : 'The enquiry could not be sent. Please email rafiargsnti221169@gmail.com directly.';
      }
    } finally {
      submit?.removeAttribute('disabled');
      form.removeAttribute('aria-busy');
      if (submitLabel) submitLabel.textContent = 'Send project enquiry';
    }
  });
}
