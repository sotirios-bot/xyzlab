// Year
document.getElementById('year').textContent = new Date().getFullYear();

// Mobile nav toggle
const toggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');

toggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  toggle.setAttribute('aria-expanded', isOpen);
});

// Mobile: tap dropdown parent link to toggle sub-menu instead of navigating
navLinks.querySelectorAll('.nav-has-dropdown > a').forEach(link => {
  link.addEventListener('click', e => {
    if (window.innerWidth <= 700) {
      e.preventDefault();
      const parent = link.closest('.nav-has-dropdown');
      const wasOpen = parent.classList.contains('mobile-open');
      navLinks.querySelectorAll('.nav-has-dropdown').forEach(el => el.classList.remove('mobile-open'));
      if (!wasOpen) parent.classList.add('mobile-open');
    }
  });
});

navLinks.querySelectorAll('.nav-dropdown a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    navLinks.querySelectorAll('.nav-has-dropdown').forEach(el => el.classList.remove('mobile-open'));
  });
});

navLinks.querySelectorAll('a:not(.nav-has-dropdown > a)').forEach(link => {
  if (!link.closest('.nav-dropdown')) {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  }
});

// Contact form – mailto (no backend required, sends via visitor's email client)
const form = document.querySelector('.contact-form');
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name     = form.querySelector('#name').value.trim();
    const email    = form.querySelector('#email').value.trim();
    const interest = form.querySelector('#interest').value || 'General Enquiry';
    const message  = form.querySelector('#message').value.trim();

    const subject = encodeURIComponent('XYZ Lab Enquiry: ' + interest);
    const body    = encodeURIComponent(
      'Name: ' + name +
      '\nEmail: ' + email +
      '\nInterest: ' + interest +
      '\n\nMessage:\n' + message
    );

    window.location.href = 'mailto:hello@xyzlab.com?subject=' + subject + '&body=' + body;

    const btn = form.querySelector('button[type="submit"]');
    btn.textContent = 'Opening your email app…';
    btn.style.background = '#069e8e';
    btn.disabled = true;
    setTimeout(() => {
      btn.textContent = 'Send Message';
      btn.style.background = '';
      btn.disabled = false;
    }, 3000);
  });
}

// ── Language selector ────────────────────────────────────────────────────────
(function() {
  var TRANSLATED = new Set([
    'ai-tools',
    'ai-search-visibility-audit-template',
    'ai-traffic-tracking-template',
    'campaign-utm-builder',
    'chatgpt-ads-preview',
    'chatgpt-ads-report-template',
    'google-ads-preview',
    'google-ads-report-template',
    'google-analytics-report-template',
    'linkedin-ads-preview',
    'linkedin-ads-report-template',
    'linkedin-personal-branding-report-template',
    'meta-ads-preview',
    'meta-ads-report-template',
    'qr-code-generator',
  ]);

  var LANGS = [
    { code: 'en', cc: 'gb', label: 'EN', name: 'English' },
    { code: 'de', cc: 'de', label: 'DE', name: 'Deutsch' },
    { code: 'es', cc: 'es', label: 'ES', name: 'Español' },
    { code: 'fr', cc: 'fr', label: 'FR', name: 'Français' },
    { code: 'pt', cc: 'pt', label: 'PT', name: 'Português' },
    { code: 'ru', cc: 'ru', label: 'RU', name: 'Русский' },
  ];

  // Load flag-icons CSS once
  if (!document.getElementById('flag-icons-css')) {
    var link = document.createElement('link');
    link.id = 'flag-icons-css';
    link.rel = 'stylesheet';
    link.href = 'https://cdn.jsdelivr.net/npm/flag-icons@7.2.3/css/flag-icons.min.css';
    document.head.appendChild(link);
  }

  function flagImg(cc) {
    return '<span class="fi fi-' + cc + ' lang-flag-img"></span>';
  }

  var path = location.pathname;
  var langMatch = path.match(/^\/(de|es|fr|pt|ru)\//);
  var currentLang = langMatch ? langMatch[1] : 'en';
  var afterLang = langMatch ? path.slice(langMatch[0].length) : path.slice(1);
  var slug = afterLang.split('/')[0] || '';

  if (!TRANSLATED.has(slug)) return;

  function langUrl(code) {
    return code === 'en' ? '/' + slug + '/' : '/' + code + '/' + slug + '/';
  }

  var items = LANGS.map(function(l) {
    var isCurrent = l.code === currentLang;
    return '<li><a href="' + langUrl(l.code) + '"' + (isCurrent ? ' class="lang-active"' : '') + '>' +
      flagImg(l.cc) +
      '<span class="lang-code-badge">' + l.label + '</span>' + l.name + '</a></li>';
  }).join('');

  var currentLangObj = LANGS.find(function(l) { return l.code === currentLang; });

  var li = document.createElement('li');
  li.className = 'nav-has-dropdown lang-selector';
  li.innerHTML =
    '<a href="#" onclick="return false;" aria-haspopup="true">' +
      flagImg(currentLangObj.cc) +
      '<span class="lang-current-label">' + currentLangObj.label + '</span>' +
      '<span class="nav-caret">▾</span>' +
    '</a>' +
    '<ul class="nav-dropdown lang-dropdown">' + items + '</ul>';

  var allItems = navLinks.querySelectorAll(':scope > li');
  navLinks.insertBefore(li, allItems[allItems.length - 1]);

  li.querySelector('a').addEventListener('click', function(e) {
    if (window.innerWidth <= 700) {
      e.preventDefault();
      var wasOpen = li.classList.contains('mobile-open');
      navLinks.querySelectorAll('.nav-has-dropdown').forEach(function(el) { el.classList.remove('mobile-open'); });
      if (!wasOpen) li.classList.add('mobile-open');
    }
  });
})();

// Scroll-in animation
const animatables = document.querySelectorAll(
  '.course-card, .stat-card, .hero-card, .contact-card, .why-text'
);
const observer = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
animatables.forEach(el => {
  el.classList.add('animate-on-scroll');
  observer.observe(el);
});

