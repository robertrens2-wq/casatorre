/* ============================================================
   CASA TORRE — main.js
   ============================================================ */
(function () {
  'use strict';

  /* ----------------------------------------------------------
     1. NAV — scroll behaviour
     ---------------------------------------------------------- */
  var nav = document.getElementById('nav');

  function updateNav() {
    if (!nav) return;
    if (nav.classList.contains('scrolled')) return;
    nav.classList.toggle('scrolled', window.scrollY > 80);
  }
  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav();

  /* ----------------------------------------------------------
     2. MOBILE NAV
     ---------------------------------------------------------- */
  var hamburger  = document.getElementById('navHamburger');
  var mobileNav  = document.getElementById('navMobile');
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

  if (hamburger) hamburger.addEventListener('click', function () {
    nav.classList.contains('nav--open') ? closeNav() : openNav();
  });
  if (navOverlay) navOverlay.addEventListener('click', closeNav);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(); });

  /* ----------------------------------------------------------
     3. HERO — load animation trigger
     ---------------------------------------------------------- */
  var heroSection = document.querySelector('.hero');
  if (heroSection) {
    setTimeout(function () { heroSection.classList.add('loaded'); }, 120);
  }

  /* ----------------------------------------------------------
     4. SCROLL ANIMATIONS — IntersectionObserver
     ---------------------------------------------------------- */
  if ('IntersectionObserver' in window) {
    var animObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el    = entry.target;
        var delay = parseInt(el.getAttribute('data-delay') || '0', 10);
        setTimeout(function () { el.classList.add('is-visible'); }, delay);
        animObserver.unobserve(el);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('[data-animate]').forEach(function (el) {
      animObserver.observe(el);
    });
  } else {
    document.querySelectorAll('[data-animate]').forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  /* ----------------------------------------------------------
     5. NON-HERO PAGES — start nav scrolled
     ---------------------------------------------------------- */
  if (nav && !heroSection && !nav.classList.contains('scrolled')) {
    nav.classList.add('scrolled');
  }

  /* ----------------------------------------------------------
     6. SMOOTH ANCHOR SCROLL
     ---------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var id = this.getAttribute('href');
      if (id === '#') return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var navH = nav ? nav.offsetHeight : 80;
      var top  = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });

  /* ----------------------------------------------------------
     7. ENQUIRY FORM
     ---------------------------------------------------------- */
  var enquiryForm   = document.getElementById('enquiryForm');
  var formSuccess   = document.getElementById('formSuccess');
  var formSubmitBtn = document.getElementById('formSubmit');

  if (enquiryForm) {
    enquiryForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (formSubmitBtn) { formSubmitBtn.disabled = true; formSubmitBtn.textContent = 'Sending\u2026'; }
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
     8. LIGHTBOX (ready for when photos are added)
     ---------------------------------------------------------- */
  var lightbox        = document.getElementById('lightbox');
  var lightboxImg     = document.getElementById('lightboxImg');
  var lightboxClose   = document.getElementById('lightboxClose');
  var lightboxPrev    = document.getElementById('lightboxPrev');
  var lightboxNext    = document.getElementById('lightboxNext');
  var lightboxCounter = document.getElementById('lightboxCounter');

  if (lightbox) {
    var galleryImgs = Array.from(document.querySelectorAll('.masonry__item img, .h-scroll__item img'));
    var currentIdx  = 0;

    function showLightbox(idx) {
      currentIdx = ((idx % galleryImgs.length) + galleryImgs.length) % galleryImgs.length;
      var img = galleryImgs[currentIdx];
      lightboxImg.style.opacity = '0';
      lightboxImg.src = img.getAttribute('data-full') || img.src;
      lightboxImg.alt = img.alt;
      lightboxImg.onload = function () { lightboxImg.style.opacity = '1'; };
      if (lightboxCounter) lightboxCounter.textContent = (currentIdx + 1) + ' / ' + galleryImgs.length;
      lightbox.removeAttribute('hidden');
      lightbox.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      lightbox.classList.remove('is-open');
      document.body.style.overflow = '';
      setTimeout(function () { lightbox.setAttribute('hidden', ''); }, 400);
    }

    galleryImgs.forEach(function (img, i) {
      img.parentElement.addEventListener('click', function () { showLightbox(i); });
    });

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxPrev)  lightboxPrev.addEventListener('click', function () { showLightbox(currentIdx - 1); });
    if (lightboxNext)  lightboxNext.addEventListener('click', function () { showLightbox(currentIdx + 1); });

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox || e.target.id === 'lightboxInner') closeLightbox();
    });

    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape')     closeLightbox();
      if (e.key === 'ArrowLeft')  showLightbox(currentIdx - 1);
      if (e.key === 'ArrowRight') showLightbox(currentIdx + 1);
    });
  }

})();
