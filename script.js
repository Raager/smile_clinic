/* ============================================================
   script.js — Smile Clinic
   ============================================================ */

(function () {
  'use strict';

  /* ── DOM References ─────────────────────────────────── */
  const header = document.getElementById('header');
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  const reviewCards = document.querySelectorAll('.review-card');
  const reviewDots = document.querySelectorAll('.reviews__dot');
  const fadeElements = document.querySelectorAll('.fade-in');

  /* ── Scroll: header shadow ──────────────────────────── */
  function onScroll() {
    if (window.scrollY > 10) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load

  /* ── Burger menu ─────────────────────────────────────── */
  function toggleMenu() {
    const isOpen = nav.classList.toggle('open');
    burger.classList.toggle('active', isOpen);
    burger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  function closeMenu() {
    nav.classList.remove('open');
    burger.classList.remove('active');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (burger) {
    burger.addEventListener('click', toggleMenu);
  }

  // Close menu when nav link is clicked
  if (nav) {
    nav.querySelectorAll('.nav__link').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });
  }

  // Close menu on outside click
  document.addEventListener('click', function (event) {
    if (
      nav &&
      nav.classList.contains('open') &&
      !nav.contains(event.target) &&
      !burger.contains(event.target)
    ) {
      closeMenu();
    }
  });

  // Close menu on Escape key
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && nav && nav.classList.contains('open')) {
      closeMenu();
      burger.focus();
    }
  });

  /* ── Smooth scroll for anchor links ─────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (event) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        event.preventDefault();
        const headerHeight = header ? header.offsetHeight : 0;
        const targetTop = target.getBoundingClientRect().top + window.scrollY - headerHeight - 8;
        window.scrollTo({ top: targetTop, behavior: 'smooth' });
      }
    });
  });

  /* ── Intersection Observer: fade-in animations ─────── */
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    fadeElements.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    // Fallback: show all elements immediately
    fadeElements.forEach(function (el) {
      el.classList.add('visible');
    });
  }

  /* ── Reviews Slider ──────────────────────────────────── */
  var currentReview = 0;
  var reviewAutoplay = null;

  function showReview(index) {
    reviewCards.forEach(function (card) {
      card.classList.remove('active');
    });
    reviewDots.forEach(function (dot) {
      dot.classList.remove('active');
      dot.setAttribute('aria-selected', 'false');
    });

    if (reviewCards[index]) {
      reviewCards[index].classList.add('active');
    }
    if (reviewDots[index]) {
      reviewDots[index].classList.add('active');
      reviewDots[index].setAttribute('aria-selected', 'true');
    }
    currentReview = index;
  }

  function nextReview() {
    var next = (currentReview + 1) % reviewCards.length;
    showReview(next);
  }

  function startAutoplay() {
    reviewAutoplay = setInterval(nextReview, 5000);
  }

  function stopAutoplay() {
    if (reviewAutoplay) {
      clearInterval(reviewAutoplay);
      reviewAutoplay = null;
    }
  }

  if (reviewDots.length > 0 && reviewCards.length > 0) {
    reviewDots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        var index = parseInt(this.getAttribute('data-index'), 10);
        stopAutoplay();
        showReview(index);
        startAutoplay();
      });
    });

    // Touch swipe support for slider
    var sliderEl = document.getElementById('reviewsSlider');
    if (sliderEl) {
      var touchStartX = 0;
      var touchEndX = 0;

      sliderEl.addEventListener('touchstart', function (e) {
        touchStartX = e.changedTouches[0].clientX;
      }, { passive: true });

      sliderEl.addEventListener('touchend', function (e) {
        touchEndX = e.changedTouches[0].clientX;
        var diff = touchStartX - touchEndX;
        if (Math.abs(diff) > 40) {
          stopAutoplay();
          if (diff > 0) {
            nextReview();
          } else {
            var prev = (currentReview - 1 + reviewCards.length) % reviewCards.length;
            showReview(prev);
          }
          startAutoplay();
        }
      }, { passive: true });
    }

    // Stop autoplay if user hovers
    var reviewsSection = document.querySelector('.reviews');
    if (reviewsSection) {
      reviewsSection.addEventListener('mouseenter', stopAutoplay);
      reviewsSection.addEventListener('mouseleave', startAutoplay);
    }

    startAutoplay();
  }

  /* ── Service cards staggered animation ──────────────── */
  var serviceCards = document.querySelectorAll('.service-card');
  if ('IntersectionObserver' in window && serviceCards.length > 0) {
    var cardObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            cardObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    serviceCards.forEach(function (card, idx) {
      card.style.transitionDelay = (idx * 0.07) + 's';
      cardObserver.observe(card);
    });
  }

  /* ── Active nav link highlight on scroll ─────────────── */
  var sections = document.querySelectorAll('section[id], div[id]');
  var navLinks = document.querySelectorAll('.nav__link');

  function updateActiveNav() {
    var scrollY = window.scrollY + (header ? header.offsetHeight + 20 : 80);
    var currentSection = '';

    sections.forEach(function (section) {
      var top = section.offsetTop;
      var height = section.offsetHeight;
      if (scrollY >= top && scrollY < top + height) {
        currentSection = section.getAttribute('id');
      }
    });

    navLinks.forEach(function (link) {
      link.classList.remove('nav__link--active');
      var href = link.getAttribute('href');
      if (href === '#' + currentSection) {
        link.classList.add('nav__link--active');
      }
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });

})();
