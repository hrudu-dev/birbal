/* ── Birbal – Smooth Animations ── */

(function () {
  'use strict';

  /* ─── 1. Scroll-reveal: fade-up elements as they enter the viewport ─── */

  const revealTargets =
    '.card, .audience-card, .market-stat, .stat-pill, .faq-item, .panel, .hero, .footer-top';

  function applyRevealStyles() {
    document.querySelectorAll(revealTargets).forEach(function (el) {
      el.style.opacity = '0';
      el.style.transform = 'translateY(28px)';
      el.style.transition = 'opacity 0.5s cubic-bezier(.22,.61,.36,1), transform 0.5s cubic-bezier(.22,.61,.36,1)';
    });
  }

  function reveal() {
    var els = document.querySelectorAll(revealTargets);
    var delay = 0;

    els.forEach(function (el) {
      if (el.dataset.revealed) return;

      var rect = el.getBoundingClientRect();
      var inView = rect.top < window.innerHeight - 60;

      if (inView) {
        delay += 70;
        setTimeout(function () {
          el.style.opacity = '1';
          el.style.transform = 'translateY(0)';
        }, delay);
        el.dataset.revealed = '1';
      }
    });
  }

  /* ─── 2. Smooth counter for market stat numbers ─── */

  function animateCounters() {
    document.querySelectorAll('.market-stat .number').forEach(function (el) {
      if (el.dataset.counted) return;

      var rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight - 40) return;

      el.dataset.counted = '1';
      var text = el.textContent.trim();

      // Parse number and suffix (e.g. "1.4B+" → 1.4, "B+")
      var match = text.match(/^([\d.]+)(.*)$/);
      if (!match) return;

      var target = parseFloat(match[1]);
      var suffix = match[2];
      var decimals = (match[1].split('.')[1] || '').length;
      var duration = 1200;
      var start = performance.now();

      function step(now) {
        var t = Math.min((now - start) / duration, 1);
        // ease-out cubic
        var ease = 1 - Math.pow(1 - t, 3);
        var current = (target * ease).toFixed(decimals);
        el.textContent = current + suffix;
        if (t < 1) requestAnimationFrame(step);
      }

      requestAnimationFrame(step);
    });
  }

  /* ─── 3. Navbar background on scroll ─── */

  function handleTopbar() {
    var topbar = document.querySelector('.topbar');
    if (!topbar) return;

    var scrolled = window.scrollY > 20;
    topbar.style.boxShadow = scrolled ? '0 2px 16px rgba(0,0,0,0.06)' : 'none';
  }

  /* ─── 4. Smooth anchor scrolling (fallback for older browsers) ─── */

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var id = this.getAttribute('href');
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;

      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });

      // Close mobile nav if open
      var toggle = document.querySelector('.nav-toggle');
      if (toggle && toggle.classList.contains('open')) {
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  });

  /* ─── 5. FAQ open/close animation ─── */

  document.querySelectorAll('.faq-item').forEach(function (item) {
    var summary = item.querySelector('summary');
    var answer = item.querySelector('.faq-answer');
    if (!summary || !answer) return;

    answer.style.overflow = 'hidden';
    answer.style.transition = 'max-height 0.35s cubic-bezier(.22,.61,.36,1), opacity 0.3s ease';

    if (!item.open) {
      answer.style.maxHeight = '0';
      answer.style.opacity = '0';
    }

    summary.addEventListener('click', function (e) {
      e.preventDefault();

      if (item.open) {
        // Closing
        answer.style.maxHeight = '0';
        answer.style.opacity = '0';
        setTimeout(function () { item.open = false; }, 350);
      } else {
        // Opening
        item.open = true;
        var h = answer.scrollHeight;
        requestAnimationFrame(function () {
          answer.style.maxHeight = h + 'px';
          answer.style.opacity = '1';
        });
      }
    });
  });

  /* ─── Init ─── */

  applyRevealStyles();

  // Small delay so the hero is visible immediately
  requestAnimationFrame(function () {
    reveal();
    animateCounters();
    handleTopbar();
  });

  // Throttled scroll handler
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) {
      requestAnimationFrame(function () {
        reveal();
        animateCounters();
        handleTopbar();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

})();
