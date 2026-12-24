document.documentElement.classList.add('js');
// The year in the footer comes from the page and only ever goes up.
const year = document.getElementById('year');
year.textContent = Math.max(Number(year.textContent), new Date().getFullYear());

// Header: the menus open by mouse, touch and keyboard, and fold into one panel on small screens
(function() {
  const nav = document.querySelector('.nav-links');
  const toggle = document.querySelector('.nav-toggle');
  if (!nav || !toggle) return;
  const items = [...nav.querySelectorAll('.nav-has-menu')];
  const folded = window.matchMedia('(max-width: 1099px)');
  const button = item => item.firstElementChild;
  const set = (item, open) => {
    item.classList.toggle('open', open);
    button(item).setAttribute('aria-expanded', open);
  };
  const closeMenus = except => items.forEach(item => { if (item !== except) set(item, false); });
  const showPanel = open => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
    if (!open) closeMenus();
  };

  toggle.addEventListener('click', () => showPanel(!nav.classList.contains('open')));

  items.forEach(item => {
    let timer, hovering = false;
    const byMouse = e => e.pointerType === 'mouse' && !folded.matches;
    item.addEventListener('pointerenter', e => {
      if (!byMouse(e)) return;
      clearTimeout(timer);
      hovering = true;
      closeMenus(item);
      set(item, true);
    });
    item.addEventListener('pointerleave', e => {
      if (!byMouse(e)) return;
      hovering = false;
      timer = setTimeout(() => set(item, false), 180);
    });
    button(item).addEventListener('click', () => {
      const open = hovering || !item.classList.contains('open');
      closeMenus(item);
      set(item, open);
    });
    item.addEventListener('focusout', e => {
      if (!folded.matches && e.relatedTarget && !item.contains(e.relatedTarget)) set(item, false);
    });
  });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const open = items.find(item => item.classList.contains('open'));
    if (open) { set(open, false); button(open).focus(); }
    else if (nav.classList.contains('open')) { showPanel(false); toggle.focus(); }
  });
  document.addEventListener('click', e => {
    if (!nav.contains(e.target) && !toggle.contains(e.target)) showPanel(false);
    else if (e.target.closest('.nav-links a')) showPanel(false);
  });
})();

// Reviews: phones show three first
(function() {
  const more = document.querySelector('.reviews-more button');
  if (!more) return;
  more.addEventListener('click', () => {
    const list = document.querySelector('.reviews');
    list.classList.add('is-open');
    const next = list.children[3];
    if (next) { next.tabIndex = -1; next.focus({ preventScroll: true }); }
  });
})();

// Package builder: what the visitor selected goes into the WhatsApp message.
// The link is extended on window, after every other click listener, so click tracking still sees the plain address.
(function() {
  const cta = document.getElementById('summary-cta');
  if (!cta) return;
  const text = id => { const el = document.getElementById(id); return el ? el.textContent.trim() : ''; };
  window.addEventListener('click', e => {
    if (!cta.contains(e.target) || e.defaultPrevented) return;
    const picked = [...document.querySelectorAll('#summary-lines .summary-line')].map(line => '- ' + [...line.children].map(c => c.textContent.trim()).join(': '));
    if (!picked.length) return;
    const plain = cta.href, label = document.querySelector('.summary-total-label');
    const message = ['Hi Sotirios, I put this together on your website:', ...picked, text('summary-sessions'), (label ? label.textContent.trim() : 'Total') + ': ' + text('summary-total') + ' USD'].filter(Boolean).join('\n');
    cta.href = plain + '?text=' + encodeURIComponent(message);
    setTimeout(() => { cta.href = plain; }, 0);
  });
})();
