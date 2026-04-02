/* ============================================================
   CASA TORRE — main.js
   Shared JavaScript for all pages
   ============================================================ */

(function () {
  'use strict';

  /* ----------------------------------------------------------
     1. NAV — scroll behaviour
     ---------------------------------------------------------- */
  var nav = document.getElementById('nav');

  function updateNav() {
    if (!nav) return;
    // On gallery / enquire the nav starts scrolled (no hero)
    var alwaysScrolled = nav.classList.contains('scrolled');
    if (alwaysScrolled) return;
    nav.classList.toggle('scrolled', window.scrollY > 80);
  }

  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav();

  /* ----------------------------------------------------------
     2. MOBILE NAV — hamburger toggle
     ---------------------------------------------------------- */
  var hamburger = document.getElementById('navHamburger');
  var mobileNav = document.getElementById('navMobile');
  var navOverlay = document.getElementById('navOverlay');

  function openNav() {
    if (!nav || !mobileNav) return;
    nav.classList.add('nav--open');
    mobileNav.classList.add('is-open');
    if (navOverlay) navOverlay.classList.add('is-visible');
    document.body.style.overflow = 'hidden';
    if (hamburger) hamburger.setAttribute('aria-expanded', 'true');
  }

  function closeNav() {
    if (!nav || !mobileNav) return;
    nav.classList.remove('nav--open');
    mobileNav.classList.remove('is-open');
    if (navOverlay) navOverlay.classList.remove('is-visible');
    document.body.style.overflow = '';
    if (hamburger) hamburger.setAttribute('aria-expanded', 'false');
  }

  if (hamburger) {
    hamburger.addEventListener('click', function () {
      nav.classList.contains('nav--open') ? closeNav() : openNav();
    });
  }

  if (navOverlay) navOverlay.addEventListener('click', closeNav);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeNav();
  });

  /* ----------------------------------------------------------
     3. SCROLL ANIMATIONS — IntersectionObserver
     ---------------------------------------------------------- */
  if ('IntersectionObserver' in window) {
    var animObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;

        var el = entry.target;
        var delay = parseInt(el.getAttribute('data-delay') || '0', 10);

        setTimeout(function () {
          el.classList.add('is-visible');
        }, delay);

        animObserver.unobserve(el);
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -60px 0px'
    });

    document.querySelectorAll('[data-animate]').forEach(function (el) {
      animObserver.observe(el);
    });
  } else {
    // Fallback: show everything immediately
    document.querySelectorAll('[data-animate]').forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  /* ----------------------------------------------------------
     3b. HERO LOADED — triggers fade-in of title, subtitle, cta
     ---------------------------------------------------------- */
  if (heroSection) {
    setTimeout(function () {
      heroSection.classList.add('loaded');
    }, 100);
  }

  /* ----------------------------------------------------------
     4. HERO PARALLAX
     ---------------------------------------------------------- */
  var heroSection = document.querySelector('.hero');
  var heroBg = heroSection ? heroSection.querySelector('.hero__image img, .hero__bg') : null;
  var ticking = false;

  function updateParallax() {
    ticking = false;
    if (!heroBg || !heroSection) return;
    var scrollY = window.scrollY;
    var heroH  = heroSection.offsetHeight;
    if (scrollY > heroH) return; // only when hero is visible
    // Subtle downward drift as you scroll — combined with the CSS ken-burns scale
    heroBg.style.transform = 'scale(1.08) translateY(' + (scrollY * 0.12) + 'px)';
  }

  if (heroBg) {
    window.addEventListener('scroll', function () {
      if (!ticking) {
        requestAnimationFrame(updateParallax);
        ticking = true;
      }
    }, { passive: true });
  }

  /* ----------------------------------------------------------
     5. HORIZONTAL DRAG-TO-SCROLL
     ---------------------------------------------------------- */
  document.querySelectorAll('.h-scroll').forEach(function (el) {
    var isDown    = false;
    var startX    = 0;
    var scrollLeft = 0;
    var velocity  = 0;
    var lastX     = 0;
    var rafId     = null;

    el.addEventListener('mousedown', function (e) {
      isDown     = true;
      startX     = e.pageX - el.offsetLeft;
      scrollLeft = el.scrollLeft;
      lastX      = e.pageX;
      velocity   = 0;
      el.classList.add('is-dragging');
      cancelAnimationFrame(rafId);
    });

    el.addEventListener('mouseleave', function () {
      if (!isDown) return;
      isDown = false;
      el.classList.remove('is-dragging');
      startMomentum();
    });

    el.addEventListener('mouseup', function () {
      isDown = false;
      el.classList.remove('is-dragging');
      startMomentum();
    });

    el.addEventListener('mousemove', function (e) {
      if (!isDown) return;
      e.preventDefault();
      var x    = e.pageX - el.offsetLeft;
      var walk = (x - startX) * 1.4;
      velocity = e.pageX - lastX;
      lastX    = e.pageX;
      el.scrollLeft = scrollLeft - walk;
    });

    // Touch support
    var touchStartX = 0;
    var touchScrollLeft = 0;

    el.addEventListener('touchstart', function (e) {
      touchStartX    = e.touches[0].pageX;
      touchScrollLeft = el.scrollLeft;
      cancelAnimationFrame(rafId);
      velocity = 0;
    }, { passive: true });

    el.addEventListener('touchmove', function (e) {
      var dx = touchStartX - e.touches[0].pageX;
      velocity = -(e.touches[0].pageX - touchStartX) * 0.05;
      el.scrollLeft = touchScrollLeft + dx;
    }, { passive: true });

    el.addEventListener('touchend', startMomentum);

    function startMomentum() {
      cancelAnimationFrame(rafId);
      function step() {
        if (Math.abs(velocity) < 0.5) return;
        el.scrollLeft -= velocity;
        velocity *= 0.92;
        rafId = requestAnimationFrame(step);
      }
      rafId = requestAnimationFrame(step);
    }
  });

  /* ----------------------------------------------------------
     6. LIGHTBOX
     ---------------------------------------------------------- */
  var lightbox     = document.getElementById('lightbox');
  var lightboxImg  = document.getElementById('lightboxImg');
  var lightboxClose = document.getElementById('lightboxClose');
  var lightboxPrev = document.getElementById('lightboxPrev');
  var lightboxNext = document.getElementById('lightboxNext');
  var lightboxCounter = document.getElementById('lightboxCounter');

  if (lightbox) {
    // Collect all gallery images
    var galleryImgs = Array.from(
      document.querySelectorAll('.masonry__item img, .h-scroll__item img')
    );
    var currentIdx = 0;

    function showLightbox(idx) {
      currentIdx = ((idx % galleryImgs.length) + galleryImgs.length) % galleryImgs.length;
      var img = galleryImgs[currentIdx];
      lightboxImg.style.opacity = '0';
      lightboxImg.src = img.getAttribute('data-full') || img.src;
      lightboxImg.alt = img.alt;
      lightboxImg.onload = function () {
        lightboxImg.style.opacity = '1';
      };
      if (lightboxCounter) {
        lightboxCounter.textContent = (currentIdx + 1) + ' / ' + galleryImgs.length;
      }
      lightbox.removeAttribute('hidden');
      lightbox.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      lightbox.classList.remove('is-open');
      document.body.style.overflow = '';
      setTimeout(function () { lightbox.setAttribute('hidden', ''); }, 400);
    }

    // Open on image click
    galleryImgs.forEach(function (img, i) {
      img.parentElement.addEventListener('click', function () {
        showLightbox(i);
      });
    });

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxPrev)  lightboxPrev.addEventListener('click', function () { showLightbox(currentIdx - 1); });
    if (lightboxNext)  lightboxNext.addEventListener('click', function () { showLightbox(currentIdx + 1); });

    // Click outside image closes
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox || e.target.id === 'lightboxInner') closeLightbox();
    });

    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape')      closeLightbox();
      if (e.key === 'ArrowLeft')   showLightbox(currentIdx - 1);
      if (e.key === 'ArrowRight')  showLightbox(currentIdx + 1);
    });
  }

  /* ----------------------------------------------------------
     7. ENQUIRY FORM
     ---------------------------------------------------------- */
  var enquiryForm   = document.getElementById('enquiryForm');
  var formSuccess   = document.getElementById('formSuccess');
  var formSubmitBtn = document.getElementById('formSubmit');

  if (enquiryForm) {
    enquiryForm.addEventListener('submit', function (e) {
      e.preventDefault();

      if (formSubmitBtn) {
        formSubmitBtn.disabled = true;
        formSubmitBtn.textContent = 'Sending…';
      }

      // Simulate async submission
      setTimeout(function () {
        enquiryForm.style.display = 'none';
        if (formSuccess) {
          formSuccess.classList.add('is-shown');
          formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 1200);
    });
  }

  /* ----------------------------------------------------------
     8. SMOOTH ANCHOR SCROLL (with nav offset)
     ---------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var id = this.getAttribute('href');
      if (id === '#') return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var navH = nav ? nav.offsetHeight : 88;
      var top  = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });

  /* ----------------------------------------------------------
     9. NAV auto-scrolled on non-hero pages
        (gallery header and enquire page start with scrolled nav)
     ---------------------------------------------------------- */
  if (nav && !document.querySelector('.hero') && !nav.classList.contains('scrolled')) {
    nav.classList.add('scrolled');
  }

})();
