(() => {
  'use strict';

  const CATEGORIES = ['pixelart', 'building', 'development'];
  let modalElements = null;
  let lastFocusedCard = null;

  function safeHref(url) {
    if (typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return '';
  }

  function ensureModal() {
    if (modalElements) return modalElements;

    const backdrop = document.createElement('div');
    backdrop.className = 'entry-modal-backdrop';
    backdrop.hidden = true;

    const dialog = document.createElement('div');
    dialog.className = 'entry-modal pixel-box';
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-labelledby', 'entry-modal-title');

    const head = document.createElement('div');
    head.className = 'entry-modal__head';

    const headingGroup = document.createElement('div');
    headingGroup.className = 'entry-modal__heading-group';

    const idBadge = document.createElement('span');
    idBadge.className = 'entry-modal__id';

    const title = document.createElement('h2');
    title.className = 'entry-modal__title';
    title.id = 'entry-modal-title';

    headingGroup.appendChild(idBadge);
    headingGroup.appendChild(title);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'entry-modal__close';
    closeBtn.setAttribute('aria-label', 'Popup schließen');
    closeBtn.textContent = '✕';

    head.appendChild(headingGroup);
    head.appendChild(closeBtn);

    const media = document.createElement('div');
    media.className = 'entry-modal__media';

    const summary = document.createElement('p');
    summary.className = 'entry-modal__summary';

    const details = document.createElement('p');
    details.className = 'entry-modal__details';

    const footer = document.createElement('div');
    footer.className = 'entry-modal__footer';

    const link = document.createElement('a');
    link.className = 'pixel-btn entry-modal__link';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Projekt öffnen →';
    footer.appendChild(link);

    dialog.appendChild(head);
    dialog.appendChild(media);
    dialog.appendChild(summary);
    dialog.appendChild(details);
    dialog.appendChild(footer);
    backdrop.appendChild(dialog);
    document.body.appendChild(backdrop);

    closeBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', e => {
      if (e.target === backdrop) closeModal();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !backdrop.hidden) {
        e.preventDefault();
        closeModal();
      }
    });

    modalElements = { backdrop, dialog, idBadge, title, closeBtn, media, summary, details, footer, link };
    return modalElements;
  }

  function openModal(entry, category, index, openerEl) {
    const m = ensureModal();
    lastFocusedCard = openerEl || null;

    const entryId = typeof entry.id === 'string' && entry.id.trim()
      ? entry.id.trim()
      : `${category}-${index + 1}`;
    const entryTitle = typeof entry.title === 'string' ? entry.title : '';
    const entryText = typeof entry.text === 'string' ? entry.text.trim() : '';
    const entryDetails = typeof entry.details === 'string' ? entry.details.trim() : '';
    const imagePath = typeof entry.image === 'string' ? entry.image.trim() : '';
    const href = safeHref(entry.link);

    m.idBadge.textContent = `ID: ${entryId}`;
    m.title.textContent = entryTitle;

    m.media.replaceChildren();
    if (imagePath) {
      const img = document.createElement('img');
      img.className = 'entry-modal__img';
      img.src = imagePath;
      img.alt = entryTitle;
      m.media.appendChild(img);
    } else {
      const fallback = `${category.toUpperCase()} ${String(index + 1).padStart(2, '0')}`;
      m.media.textContent = (typeof entry.thumbLabel === 'string' && entry.thumbLabel.trim()) || fallback;
    }

    m.summary.textContent = entryText;
    m.summary.hidden = !entryText;

    if (entryDetails && entryDetails !== entryText) {
      m.details.textContent = entryDetails;
      m.details.hidden = false;
    } else {
      m.details.textContent = '';
      m.details.hidden = true;
    }

    if (href) {
      m.link.href = href;
      m.footer.hidden = false;
    } else {
      m.link.removeAttribute('href');
      m.footer.hidden = true;
    }

    m.backdrop.hidden = false;
    document.body.classList.add('modal-open');
    m.closeBtn.focus();
  }

  function closeModal() {
    if (!modalElements || modalElements.backdrop.hidden) return;
    modalElements.backdrop.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastFocusedCard && document.contains(lastFocusedCard)) {
      lastFocusedCard.focus();
    }
    lastFocusedCard = null;
  }

  function renderCategory(category, items) {
    const panel = document.querySelector(`[data-tab-panel="${category}"]`);
    if (!panel) return;
    const grid = panel.querySelector('.grid');
    if (!grid) return;

    const list = Array.isArray(items) ? items : [];
    const fragment = document.createDocumentFragment();

    if (list.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'grid__empty';
      empty.textContent = 'Noch keine Einträge vorhanden.';
      fragment.appendChild(empty);
      grid.replaceChildren(fragment);
      return;
    }

    list.forEach((entry, index) => {
      if (!entry || typeof entry !== 'object') return;

      const entryId = typeof entry.id === 'string' && entry.id.trim()
        ? entry.id.trim()
        : `${category}-${index + 1}`;
      const entryTitle = typeof entry.title === 'string' ? entry.title : '';

      const card = document.createElement('article');
      card.className = 'card pixel-box';
      card.style.setProperty('--card-index', String(index));
      card.dataset.entryId = entryId;
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `${entryTitle || entryId} — Details öffnen`);

      const thumb = document.createElement('div');
      thumb.className = 'card__thumb';

      const imagePath = typeof entry.image === 'string' ? entry.image.trim() : '';
      if (imagePath) {
        const img = document.createElement('img');
        img.className = 'card__img';
        img.src = imagePath;
        img.alt = entryTitle;
        img.loading = 'lazy';
        thumb.appendChild(img);
      } else {
        const fallback = `${category.toUpperCase()} ${String(index + 1).padStart(2, '0')}`;
        thumb.textContent = (typeof entry.thumbLabel === 'string' && entry.thumbLabel.trim()) || fallback;
      }

      const idTag = document.createElement('span');
      idTag.className = 'card__id';
      idTag.textContent = `#${entryId}`;

      const title = document.createElement('h3');
      title.className = 'card__title';
      title.textContent = entryTitle;

      const text = document.createElement('p');
      text.className = 'card__text';
      text.textContent = typeof entry.text === 'string' ? entry.text : '';

      card.appendChild(thumb);
      card.appendChild(idTag);
      card.appendChild(title);
      card.appendChild(text);

      const href = safeHref(entry.link);
      if (href) {
        const link = document.createElement('a');
        link.className = 'card__link';
        link.href = href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'Projekt öffnen →';
        link.addEventListener('click', e => e.stopPropagation());
        card.appendChild(link);
      }

      card.addEventListener('click', () => openModal(entry, category, index, card));
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal(entry, category, index, card);
        }
      });

      fragment.appendChild(card);
    });

    grid.replaceChildren(fragment);
  }

  function renderAll(data) {
    if (!data || typeof data !== 'object') return;
    CATEGORIES.forEach(category => {
      renderCategory(category, data[category]);
    });
  }

  if (window.PORTFOLIO_ENTRIES) {
    renderAll(window.PORTFOLIO_ENTRIES);
  }

  if (location.protocol === 'http:' || location.protocol === 'https:') {
    fetch(`data/entries.json?t=${Date.now()}`, { cache: 'no-store' })
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (data) renderAll(data);
      })
      .catch(() => {});
  }
})();
