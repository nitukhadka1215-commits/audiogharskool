/* ==========================================================================
   audiogharskool — Plain Vanilla JavaScript
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Footer Year */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* 2. Active Navbar Link */
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const allNavLinks = document.querySelectorAll('.nav-link, .mobile-menu__link');
  allNavLinks.forEach((link) => {
    const href = link.getAttribute('href');
    if (href === currentPath) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });

  /* 3. Navbar Scroll Shadow */
  const navbar = document.getElementById('navbar');
  function updateNavbarShadow() {
    if (!navbar) return;
    if (window.scrollY > 12) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }
  updateNavbarShadow();
  window.addEventListener('scroll', updateNavbarShadow, { passive: true });

  /* 4. Mobile Fullscreen Menu */
  const menuOpenBtn = document.getElementById('menuOpenBtn');
  const menuCloseBtn = document.getElementById('menuCloseBtn');
  const mobileMenu = document.getElementById('mobileMenu');

  function openMobileMenu() {
    if (!mobileMenu || !menuOpenBtn) return;
    mobileMenu.classList.add('open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    menuOpenBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-open');
  }

  function closeMobileMenu() {
    if (!mobileMenu || !menuOpenBtn) return;
    mobileMenu.classList.remove('open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    menuOpenBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
  }

  if (menuOpenBtn) {
    menuOpenBtn.addEventListener('click', openMobileMenu);
  }
  if (menuCloseBtn) {
    menuCloseBtn.addEventListener('click', closeMobileMenu);
  }
  if (mobileMenu) {
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu && mobileMenu.classList.contains('open')) {
      closeMobileMenu();
    }
  });

  /* 5. Scroll Fade-Up Reveal (IntersectionObserver) */
  const revealEls = document.querySelectorAll('.reveal');
  function revealVisibleNow() {
    const viewBottom = window.innerHeight || document.documentElement.clientHeight;
    revealEls.forEach((el) => {
      if (el.classList.contains('is-visible')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= viewBottom - 20) {
        el.classList.add('is-visible');
      }
    });
  }

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px -20px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
    revealVisibleNow();
    window.addEventListener('scroll', revealVisibleNow, { passive: true });
  }

  /* 6. Stats Number Count-Up */
  const statNumbers = document.querySelectorAll('.stat-number[data-count]');
  function animateStat(el) {
    const target = parseFloat(el.dataset.count || '0');
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';

    if (prefersReducedMotion) {
      el.textContent = target.toFixed(decimals) + suffix;
      return;
    }

    const duration = 1200;
    const startTime = performance.now();

    function step(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;
      el.textContent = current.toFixed(decimals) + suffix;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toFixed(decimals) + suffix;
      }
    }

    requestAnimationFrame(step);
  }

  if (statNumbers.length > 0) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      statNumbers.forEach(animateStat);
    } else {
      const statsObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateStat(entry.target);
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.4 }
      );
      statNumbers.forEach((el) => statsObserver.observe(el));
    }
  }

  /* 7. Viewer Comments Slider */
  const sliderTrack = document.getElementById('commentSlider');
  const prevBtn = document.getElementById('sliderPrev');
  const nextBtn = document.getElementById('sliderNext');

  if (sliderTrack && prevBtn && nextBtn) {
    function getScrollStep() {
      const card = sliderTrack.querySelector('.comment-card');
      if (!card) return 360;
      const gap = 24;
      return card.getBoundingClientRect().width + gap;
    }

    prevBtn.addEventListener('click', () => {
      sliderTrack.scrollBy({
        left: -getScrollStep(),
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });

    nextBtn.addEventListener('click', () => {
      sliderTrack.scrollBy({
        left: getScrollStep(),
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
  }

  /* 8. Contact Form -> WhatsApp Message */
  const joinForm = document.getElementById('joinForm');
  const classModeInput = document.getElementById('classMode');
  const modeButtons = document.querySelectorAll('.mode-option');

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      modeButtons.forEach((b) => {
        b.classList.remove('selected');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('selected');
      btn.setAttribute('aria-pressed', 'true');
      if (classModeInput) {
        classModeInput.value = btn.dataset.mode || 'Online';
      }
    });
  });

  if (joinForm) {
    joinForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('userName')?.value || '').trim();
      const phone = (document.getElementById('userPhone')?.value || '').trim();
      const mode = classModeInput ? classModeInput.value : 'Online';
      const question = (document.getElementById('userQuestion')?.value || '').trim();

      const lines = [
        'Namaste, ma content creation course join garna chahanchu.',
        `Naam: ${name}`,
        `Phone: ${phone}`,
        `Class: ${mode}`,
      ];

      if (question) {
        lines.push(`Prashna: ${question}`);
      }

      const encoded = encodeURIComponent(lines.join('\n'));
      const waUrl = `https://wa.me/9779857667589?text=${encoded}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });
  }
})();
