/**
 * ORALUXE ADVANCED DENTAL CARE — script.js
 * Premium Vanilla JavaScript Engine
 * Handles: Scroll Reveal, Typing Effect, Navbar, Symptoms,
 *          FAQ Accordion, Marquee, Particle System, Counter Animation,
 *          Booking Form, Mobile Menu
 */

'use strict';

/* ═══════════════════════════════════════════════════════════════
   1. UTILITY HELPERS
═══════════════════════════════════════════════════════════════ */

/**
 * Throttle function to limit execution rate.
 * @param {Function} fn
 * @param {number} limit — ms between calls
 */
function throttle(fn, limit) {
  let lastCall = 0;
  return function (...args) {
    const now = Date.now();
    if (now - lastCall >= limit) {
      lastCall = now;
      fn.apply(this, args);
    }
  };
}

/**
 * Safe querySelector wrapper.
 */
function $(selector, parent = document) {
  return parent.querySelector(selector);
}

/**
 * Safe querySelectorAll wrapper, returns Array.
 */
function $$(selector, parent = document) {
  return Array.from(parent.querySelectorAll(selector));
}

/* ═══════════════════════════════════════════════════════════════
   2. FOOTER YEAR
═══════════════════════════════════════════════════════════════ */
(function setCurrentYear() {
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();

/* ═══════════════════════════════════════════════════════════════
   3. NAVBAR — SCROLL STATE & MOBILE MENU
═══════════════════════════════════════════════════════════════ */
(function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  const overlay   = document.getElementById('mobileOverlay');

  if (!navbar) return;

  // Scroll-based class toggle
  const onScroll = throttle(function () {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }, 100);

  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile hamburger toggle
  function closeMobileMenu() {
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    navLinks.classList.remove('open');
    overlay.classList.remove('active');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function openMobileMenu() {
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    navLinks.classList.add('open');
    overlay.classList.add('active');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  hamburger && hamburger.addEventListener('click', function () {
    const isOpen = hamburger.classList.contains('open');
    if (isOpen) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  });

  overlay && overlay.addEventListener('click', closeMobileMenu);

  // Close menu when any nav link is clicked
  $$('.nav-link').forEach(function (link) {
    link.addEventListener('click', closeMobileMenu);
  });

  // Close menu on Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMobileMenu();
  });

  // Active link highlighting on scroll
  const sections = $$('section[id], footer[id]');
  const navLinkEls = $$('.nav-link');

  const sectionObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinkEls.forEach(function (link) {
          link.classList.remove('active');
          if (link.getAttribute('href') === '#' + id) {
            link.classList.add('active');
          }
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });

  sections.forEach(function (sec) { sectionObserver.observe(sec); });
})();

/* ═══════════════════════════════════════════════════════════════
   4. LUXURIOUS SCROLL REVEAL — Intersection Observer
═══════════════════════════════════════════════════════════════ */
(function initScrollReveal() {
  const items = $$('.reveal-item');
  if (!items.length) return;

  const revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        // Trigger typing effect if applicable
        const typingEls = $$('[data-typing="true"]', entry.target);
        typingEls.forEach(function (el) {
          if (!el.dataset.typed) {
            el.dataset.typed = 'pending';
            setTimeout(function () {
              startTypingEffect(el);
            }, 400);
          }
        });
        // If the element itself is a typing target
        if (entry.target.dataset.typing === 'true' && !entry.target.dataset.typed) {
          entry.target.dataset.typed = 'pending';
          setTimeout(function () {
            startTypingEffect(entry.target);
          }, 500);
        }
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.08,
    rootMargin: '0px 0px -40px 0px'
  });

  items.forEach(function (item) {
    revealObserver.observe(item);
  });
})();

/* ═══════════════════════════════════════════════════════════════
   5. CHARACTER-BY-CHARACTER TYPING EFFECT
═══════════════════════════════════════════════════════════════ */

/**
 * Typing speed in ms per character.
 */
const TYPING_SPEED = 40;

/**
 * @param {HTMLElement} el — element to animate
 */
function startTypingEffect(el) {
  if (el.dataset.typed === 'done') return;
  el.dataset.typed = 'done';

  const originalText = el.dataset.originalText || el.textContent.trim();
  el.dataset.originalText = originalText;

  // Clear the element and create structure
  el.textContent = '';
  const textSpan = document.createElement('span');
  const cursor   = document.createElement('span');
  cursor.className = 'typing-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  el.appendChild(textSpan);
  el.appendChild(cursor);

  let index = 0;

  function typeNextChar() {
    if (index < originalText.length) {
      textSpan.textContent += originalText.charAt(index);
      index++;
      setTimeout(typeNextChar, TYPING_SPEED);
    } else {
      // Hide cursor after typing is complete
      setTimeout(function () {
        cursor.style.animation = 'none';
        cursor.style.opacity   = '0';
        cursor.style.transition = 'opacity 0.5s ease';
      }, 800);
    }
  }

  typeNextChar();
}

/* ═══════════════════════════════════════════════════════════════
   6. ANIMATED STAT COUNTERS (HERO)
═══════════════════════════════════════════════════════════════ */
(function initCounters() {
  const counters = $$('[data-count]');
  if (!counters.length) return;

  let hasRun = false;

  const heroSection = document.getElementById('hero');
  if (!heroSection) return;

  const counterObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting && !hasRun) {
        hasRun = true;
        counters.forEach(function (counter) {
          animateCounter(counter);
        });
        counterObserver.disconnect();
      }
    });
  }, { threshold: 0.4 });

  counterObserver.observe(heroSection);

  function animateCounter(el) {
    const target   = parseInt(el.getAttribute('data-count'), 10);
    const duration = 2200; // ms
    const start    = performance.now();

    function update(currentTime) {
      const elapsed  = currentTime - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString('en-IN');

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = target.toLocaleString('en-IN');
      }
    }

    requestAnimationFrame(update);
  }
})();

/* ═══════════════════════════════════════════════════════════════
   7. HERO PARTICLE SYSTEM
═══════════════════════════════════════════════════════════════ */
(function initParticles() {
  const container = document.getElementById('heroParticles');
  if (!container) return;

  const PARTICLE_COUNT = 25;

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    createParticle(container);
  }

  function createParticle(parent) {
    const p = document.createElement('div');
    p.className = 'particle';

    const size  = Math.random() * 3 + 1;
    const left  = Math.random() * 100;
    const top   = Math.random() * 100;
    const dur   = Math.random() * 8 + 6;
    const delay = Math.random() * 10;
    const tx    = (Math.random() - 0.5) * 120;
    const ty    = -(Math.random() * 100 + 40);

    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${left}%;
      top: ${top}%;
      --dur: ${dur}s;
      --delay: ${delay}s;
      --tx: ${tx}px;
      --ty: ${ty}px;
    `;

    parent.appendChild(p);
  }
})();

/* ═══════════════════════════════════════════════════════════════
   8. SYMPTOM CARDS — HOVER/TAP REVEAL
═══════════════════════════════════════════════════════════════ */
(function initSymptomCards() {
  const cards = $$('.symptom-card');
  if (!cards.length) return;

  cards.forEach(function (card) {
    // Mouse events for desktop
    card.addEventListener('mouseenter', function () {
      card.classList.add('active');
      card.setAttribute('aria-expanded', 'true');
    });

    card.addEventListener('mouseleave', function () {
      card.classList.remove('active');
      card.setAttribute('aria-expanded', 'false');
    });

    // Touch / click events for mobile
    card.addEventListener('click', function (e) {
      e.stopPropagation();
      const isActive = card.classList.contains('active');

      // Close all others on mobile tap
      if (window.innerWidth <= 1024) {
        cards.forEach(function (c) {
          c.classList.remove('active');
          c.setAttribute('aria-expanded', 'false');
        });
        if (!isActive) {
          card.classList.add('active');
          card.setAttribute('aria-expanded', 'true');
        }
      }
    });

    // Keyboard accessibility
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const isActive = card.classList.contains('active');
        cards.forEach(function (c) {
          c.classList.remove('active');
          c.setAttribute('aria-expanded', 'false');
        });
        if (!isActive) {
          card.classList.add('active');
          card.setAttribute('aria-expanded', 'true');
        }
      }
      if (e.key === 'Escape') {
        card.classList.remove('active');
        card.setAttribute('aria-expanded', 'false');
      }
    });
  });

  // Close all when clicking outside
  document.addEventListener('click', function () {
    if (window.innerWidth <= 1024) {
      cards.forEach(function (c) {
        c.classList.remove('active');
        c.setAttribute('aria-expanded', 'false');
      });
    }
  });
})();

/* ═══════════════════════════════════════════════════════════════
   9. FAQ ACCORDION
═══════════════════════════════════════════════════════════════ */
(function initFAQ() {
  const faqItems = $$('.faq-item');
  if (!faqItems.length) return;

  faqItems.forEach(function (item) {
    const btn    = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');

    if (!btn || !answer) return;

    btn.addEventListener('click', function () {
      const isOpen = item.classList.contains('open');

      // Close all
      faqItems.forEach(function (otherItem) {
        const otherAnswer = otherItem.querySelector('.faq-answer');
        const otherBtn    = otherItem.querySelector('.faq-question');
        otherItem.classList.remove('open');
        if (otherAnswer) {
          otherAnswer.hidden = true;
          otherAnswer.style.visibility = '';
        }
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });

      // Open clicked (if it was closed)
      if (!isOpen) {
        item.classList.add('open');
        answer.hidden = false;
        answer.style.visibility = 'visible';
        btn.setAttribute('aria-expanded', 'true');

        // Smooth scroll into view on mobile
        if (window.innerWidth <= 768) {
          setTimeout(function () {
            btn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }, 100);
        }
      }
    });
  });
})();

/* ═══════════════════════════════════════════════════════════════
   10. MARQUEE REVIEW TRACK — PAUSE ON HOVER
═══════════════════════════════════════════════════════════════ */
(function initMarquee() {
  const track = document.getElementById('marqueeTrack');
  if (!track) return;

  // Pause on hover is handled via CSS (animation-play-state: paused)
  // We add JS for touch devices
  let isPaused = false;

  track.addEventListener('touchstart', function () {
    track.style.animationPlayState = 'paused';
    isPaused = true;
  }, { passive: true });

  track.addEventListener('touchend', function () {
    setTimeout(function () {
      track.style.animationPlayState = '';
      isPaused = false;
    }, 2500); // Resume after 2.5s to let user read
  }, { passive: true });
})();

/* ═══════════════════════════════════════════════════════════════
   11. BOOKING FORM — VALIDATION & SUBMISSION
═══════════════════════════════════════════════════════════════ */
(function initBookingForm() {
  const form       = document.getElementById('bookingForm');
  const successMsg = document.getElementById('formSuccessMsg');
  const submitBtn  = document.getElementById('formSubmitBtn');

  if (!form) return;

  // Set minimum date to today
  const dateInput = document.getElementById('appointmentDate');
  if (dateInput) {
    const today = new Date();
    // Format to YYYY-MM-DD in IST
    const pad = n => String(n).padStart(2, '0');
    const minDate = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
    dateInput.min = minDate;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    if (!validateForm()) return;

    // Simulate async submission
    const btnText  = submitBtn.querySelector('.btn-text');
    const btnArrow = submitBtn.querySelector('.btn-arrow');

    submitBtn.disabled = true;
    if (btnText) btnText.textContent = 'Sending…';
    if (btnArrow) btnArrow.textContent = '⏳';

    setTimeout(function () {
      // Show success
      submitBtn.style.display = 'none';
      successMsg.hidden = false;
      form.reset();

      // Restore button after 5s
      setTimeout(function () {
        submitBtn.style.display = '';
        submitBtn.disabled = false;
        if (btnText) btnText.textContent = 'Confirm My Appointment';
        if (btnArrow) btnArrow.textContent = '→';
        successMsg.hidden = true;
      }, 5000);
    }, 1800);
  });

  function validateForm() {
    const name   = document.getElementById('patientName');
    const phone  = document.getElementById('patientPhone');
    const date   = document.getElementById('appointmentDate');
    const type   = document.getElementById('treatmentType');

    clearErrors();

    let valid = true;

    if (!name || !name.value.trim()) {
      showError(name, 'Please enter your full name.');
      valid = false;
    }

    if (!phone || !phone.value.trim() || !/^[\+\d\s\-\(\)]{7,15}$/.test(phone.value.trim())) {
      showError(phone, 'Please enter a valid phone number.');
      valid = false;
    }

    if (!date || !date.value) {
      showError(date, 'Please select a preferred date.');
      valid = false;
    }

    if (!type || !type.value) {
      showError(type, 'Please select a treatment type.');
      valid = false;
    }

    return valid;
  }

  function showError(input, message) {
    if (!input) return;
    input.style.borderColor = 'rgba(255, 100, 100, 0.6)';
    input.style.boxShadow   = '0 0 0 3px rgba(255, 80, 80, 0.1)';

    const errEl = document.createElement('span');
    errEl.className   = 'form-error';
    errEl.textContent = message;
    errEl.style.cssText = 'font-size:0.72rem;color:rgba(255,120,120,0.9);margin-top:4px;display:block;';
    input.parentNode.appendChild(errEl);

    input.addEventListener('input', function clearOnType() {
      input.style.borderColor = '';
      input.style.boxShadow   = '';
      const existingErr = input.parentNode.querySelector('.form-error');
      if (existingErr) existingErr.remove();
      input.removeEventListener('input', clearOnType);
    }, { once: true });
  }

  function clearErrors() {
    $$('.form-error').forEach(function (el) { el.remove(); });
    $$('.form-group input, .form-group select').forEach(function (el) {
      el.style.borderColor = '';
      el.style.boxShadow   = '';
    });
  }
})();

/* ═══════════════════════════════════════════════════════════════
   12. SMOOTH SCROLL FOR CTA BUTTONS LINKING TO ANCHORS
═══════════════════════════════════════════════════════════════ */
(function initSmoothScroll() {
  $$('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const navHeight = parseInt(getComputedStyle(document.documentElement)
        .getPropertyValue('--nav-height'), 10) || 76;

      const targetTop = target.getBoundingClientRect().top + window.scrollY - navHeight - 20;

      window.scrollTo({
        top: targetTop,
        behavior: 'smooth'
      });
    });
  });
})();

/* ═══════════════════════════════════════════════════════════════
   13. TYPING EFFECT — DOCTOR SECTION (STANDALONE OBSERVER)
═══════════════════════════════════════════════════════════════ */
(function initDoctorTyping() {
  const doctorName = document.querySelector('.doctor-name[data-typing="true"]');
  if (!doctorName) return;

  // Already handled by the scroll reveal observer, but
  // this is a fallback for elements outside .reveal-item
  const obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting && !doctorName.dataset.typed) {
        doctorName.dataset.typed = 'pending';
        setTimeout(function () {
          startTypingEffect(doctorName);
        }, 300);
        obs.disconnect();
      }
    });
  }, { threshold: 0.5 });

  obs.observe(doctorName);
})();

/* ═══════════════════════════════════════════════════════════════
   14. PARALLAX EFFECT — HERO SECTION (subtle depth)
═══════════════════════════════════════════════════════════════ */
(function initParallax() {
  const heroContent = document.querySelector('.hero-content');
  if (!heroContent) return;

  // Only enable on desktop
  if (window.innerWidth < 1024) return;

  const onScroll = throttle(function () {
    const scrollY = window.scrollY;
    if (scrollY < window.innerHeight) {
      heroContent.style.transform = `translateY(${scrollY * 0.12}px)`;
      heroContent.style.opacity   = Math.max(0, 1 - scrollY / 600);
    }
  }, 16);

  window.addEventListener('scroll', onScroll, { passive: true });
})();

/* ═══════════════════════════════════════════════════════════════
   15. INTERACTIVE CURSOR GLOW (Desktop only)
═══════════════════════════════════════════════════════════════ */
(function initCursorGlow() {
  if (window.innerWidth < 1024) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const glow = document.createElement('div');
  glow.id = 'cursorGlow';
  glow.style.cssText = `
    position: fixed;
    width: 300px;
    height: 300px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(0,255,204,0.04) 0%, transparent 70%);
    pointer-events: none;
    z-index: 0;
    transform: translate(-50%, -50%);
    transition: opacity 0.3s ease;
    will-change: transform;
  `;
  document.body.appendChild(glow);

  let mouseX = 0, mouseY = 0;
  let glowX  = 0, glowY  = 0;

  document.addEventListener('mousemove', function (e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function animateGlow() {
    // Lerp for smooth following
    glowX += (mouseX - glowX) * 0.08;
    glowY += (mouseY - glowY) * 0.08;
    glow.style.left = glowX + 'px';
    glow.style.top  = glowY + 'px';
    requestAnimationFrame(animateGlow);
  }

  animateGlow();

  document.addEventListener('mouseleave', function () {
    glow.style.opacity = '0';
  });
  document.addEventListener('mouseenter', function () {
    glow.style.opacity = '1';
  });
})();

/* ═══════════════════════════════════════════════════════════════
   16. TECH CARD MICRO-INTERACTION — TILT EFFECT
═══════════════════════════════════════════════════════════════ */
(function initCardTilt() {
  if (window.innerWidth < 1024) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cards = $$('.tech-card, .symptom-card, .review-card');

  cards.forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      const rect    = card.getBoundingClientRect();
      const centerX = rect.left + rect.width  / 2;
      const centerY = rect.top  + rect.height / 2;
      const dx      = (e.clientX - centerX) / (rect.width  / 2);
      const dy      = (e.clientY - centerY) / (rect.height / 2);

      const tiltX = dy * -4;   // degrees
      const tiltY = dx *  4;

      card.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', function () {
      card.style.transform = '';
      card.style.transition = 'transform 0.5s ease';
      setTimeout(function () { card.style.transition = ''; }, 500);
    });
  });
})();

/* ═══════════════════════════════════════════════════════════════
   17. WHATSAPP FLOAT BUTTON — SMART SHOW/HIDE
═══════════════════════════════════════════════════════════════ */
(function initWhatsappFloat() {
  const btn = document.getElementById('whatsappFloat');
  if (!btn) return;

  btn.style.opacity    = '0';
  btn.style.transform  = 'translateY(20px)';
  btn.style.transition = 'opacity 0.4s ease, transform 0.4s ease';

  const onScroll = throttle(function () {
    if (window.scrollY > 400) {
      btn.style.opacity   = '1';
      btn.style.transform = 'translateY(0)';
    } else {
      btn.style.opacity   = '0';
      btn.style.transform = 'translateY(20px)';
    }
  }, 150);

  window.addEventListener('scroll', onScroll, { passive: true });
})();

/* ═══════════════════════════════════════════════════════════════
   18. PERFORMANCE — LAZY LOAD IMAGES
═══════════════════════════════════════════════════════════════ */
(function initLazyLoad() {
  const images = $$('img[loading="lazy"]');
  if (!images.length || !('IntersectionObserver' in window)) return;

  const imgObserver = new IntersectionObserver(function (entries, observer) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        const img = entry.target;
        if (img.dataset.src) {
          img.src = img.dataset.src;
        }
        img.style.opacity    = '0';
        img.style.transition = 'opacity 0.6s ease';
        img.onload = function () {
          img.style.opacity = '1';
        };
        observer.unobserve(img);
      }
    });
  }, { rootMargin: '200px' });

  images.forEach(function (img) { imgObserver.observe(img); });
})();

/* ═══════════════════════════════════════════════════════════════
   19. PREVENT HORIZONTAL SCROLL (Mobile Safety Net)
═══════════════════════════════════════════════════════════════ */
(function preventHorizontalScroll() {
  function enforceNoHorizontalScroll() {
    if (document.documentElement.scrollWidth > window.innerWidth) {
      document.documentElement.style.overflowX = 'hidden';
      document.body.style.overflowX = 'hidden';
    }
  }

  enforceNoHorizontalScroll();
  window.addEventListener('resize', throttle(enforceNoHorizontalScroll, 300));
})();

/* ═══════════════════════════════════════════════════════════════
   20. PAGE LOAD — INITIAL REVEAL FOR HERO
═══════════════════════════════════════════════════════════════ */
(function initHeroReveal() {
  const heroItems = $$('#hero .reveal-item');
  heroItems.forEach(function (item, index) {
    setTimeout(function () {
      item.classList.add('revealed');
    }, 200 + index * 160);
  });
})();

/* ═══════════════════════════════════════════════════════════════
   21. NAV LINK ACTIVE STYLE (CSS injection for .active state)
═══════════════════════════════════════════════════════════════ */
(function injectActiveNavStyle() {
  const style = document.createElement('style');
  style.textContent = `
    .nav-link.active {
      color: var(--accent-mint) !important;
      background: rgba(0, 255, 204, 0.07) !important;
    }
  `;
  document.head.appendChild(style);
})();

/* ═══════════════════════════════════════════════════════════════
   22. SECTION ORNAMENT LINES (Dynamic decorative accents)
═══════════════════════════════════════════════════════════════ */
(function addSectionOrnaments() {
  const sectionTitles = $$('.section-title');
  sectionTitles.forEach(function (title) {
    if (title.closest('.doctor-layout')) return; // Skip doctor heading
    const ornament = document.createElement('div');
    ornament.style.cssText = `
      width: 48px;
      height: 2px;
      background: linear-gradient(to right, #00ffcc, transparent);
      border-radius: 2px;
      margin: 16px auto 0;
    `;
    title.parentNode.insertBefore(ornament, title.nextSibling);
  });
})();

/* ═══════════════════════════════════════════════════════════════
   END OF SCRIPT
═══════════════════════════════════════════════════════════════ */
console.log('%c🦷 ORALUXE Advanced Dental Care', 'color: #00ffcc; font-size: 16px; font-weight: bold;');
console.log('%cPremium Dental Experience — Kolkata, West Bengal', 'color: rgba(255,255,255,0.6); font-size: 12px;');
