const form = document.querySelector('[data-contact-form]');

if (form instanceof HTMLFormElement) {
  const intentNote = document.querySelector('[data-contact-intent-note]');
  const preferenceInput = form.querySelector('[data-contact-preference]');
  const detailToggle = form.querySelector('[data-contact-detail-toggle]');
  const extraDetails = form.querySelector('[data-contact-extra-details]');
  const success = document.querySelector('[data-contact-success]');
  const successCopy = document.querySelector('[data-contact-success-copy]');
  const restartButton = document.querySelector('[data-contact-restart]');
  const nameInput = form.querySelector('#contact-name');
  const contactIntentLinks = document.querySelectorAll('[data-contact-intent]');

  const setIntent = (intent) => {
    const isCall = intent === 'call';

    if (preferenceInput instanceof HTMLInputElement) {
      preferenceInput.value = isCall ? 'call' : 'email';
    }

    if (intentNote instanceof HTMLElement) {
      intentNote.textContent = isCall
        ? '已选择：希望预约 30 分钟探索通话。先留下信息，我们会通过邮件确认时间。'
        : '你可以先从邮件开始，我们会把下一步写清楚。';
    }
  };

  for (const link of contactIntentLinks) {
    if (!(link instanceof HTMLAnchorElement)) {
      continue;
    }

    link.addEventListener('click', (event) => {
      const intent = link.dataset.contactIntent;
      setIntent(intent);

      if (intent === 'call') {
        event.preventDefault();
        document.querySelector('#brief')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        globalThis.setTimeout(() => {
          if (nameInput instanceof HTMLInputElement) {
            nameInput.focus({ preventScroll: true });
          }
        }, 420);
      }
    });
  }

  if (detailToggle instanceof HTMLButtonElement && extraDetails instanceof HTMLElement) {
    detailToggle.addEventListener('click', () => {
      const isExpanded = detailToggle.getAttribute('aria-expanded') === 'true';
      detailToggle.setAttribute('aria-expanded', String(!isExpanded));
      extraDetails.hidden = isExpanded;
    });
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!form.reportValidity()) {
      return;
    }

    const choseCall = preferenceInput instanceof HTMLInputElement && preferenceInput.value === 'call';

    if (successCopy instanceof HTMLElement) {
      successCopy.textContent = choseCall
        ? '我们会在 1-2 个工作日内通过你留下的邮箱确认一次 30 分钟探索通话。'
        : '我们会在 1-2 个工作日内通过你留下的邮箱回复。';
    }

    form.hidden = true;
    if (intentNote instanceof HTMLElement) {
      intentNote.hidden = true;
    }
    if (success instanceof HTMLElement) {
      success.hidden = false;
      success.querySelector('button')?.focus();
    }
  });

  if (restartButton instanceof HTMLButtonElement && success instanceof HTMLElement) {
    restartButton.addEventListener('click', () => {
      form.reset();
      setIntent('email');
      if (detailToggle instanceof HTMLButtonElement && extraDetails instanceof HTMLElement) {
        detailToggle.setAttribute('aria-expanded', 'false');
        extraDetails.hidden = true;
      }
      form.hidden = false;
      success.hidden = true;
      if (intentNote instanceof HTMLElement) {
        intentNote.hidden = false;
      }
      if (nameInput instanceof HTMLInputElement) {
        nameInput.focus();
      }
    });
  }
}
