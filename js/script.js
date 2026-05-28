/* Hospital Management - Main JS */

document.addEventListener('DOMContentLoaded', function () {

  /* ===== Mobile Nav ===== */
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      const spans = hamburger.querySelectorAll('span');
      spans[0].style.transform = navLinks.classList.contains('open') ? 'rotate(45deg) translate(5px,5px)' : '';
      spans[1].style.opacity = navLinks.classList.contains('open') ? '0' : '1';
      spans[2].style.transform = navLinks.classList.contains('open') ? 'rotate(-45deg) translate(5px,-5px)' : '';
    });
    // close on link click
    navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      navLinks.classList.remove('open');
    }));
  }

  /* ===== Active Nav Link ===== */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });

  /* ===== Back to Top ===== */
  const backBtn = document.getElementById('backToTop');
  if (backBtn) {
    window.addEventListener('scroll', () => {
      backBtn.classList.toggle('visible', window.scrollY > 400);
    });
    backBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ===== Counter Animation ===== */
  const counters = document.querySelectorAll('[data-count]');
  function animateCounters() {
    counters.forEach(el => {
      const target = parseInt(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      let current = 0;
      const step = Math.ceil(target / 60);
      const timer = setInterval(() => {
        current = Math.min(current + step, target);
        el.textContent = current.toLocaleString() + suffix;
        if (current >= target) clearInterval(timer);
      }, 25);
    });
  }
  // Intersection observer for stats
  const statsSection = document.querySelector('.stats-section, .hero-stats');
  if (statsSection) {
    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { animateCounters(); obs.disconnect(); }
    }, { threshold: 0.4 });
    obs.observe(statsSection);
  }

  /* ===== Scroll Fade-In ===== */
  const fadeEls = document.querySelectorAll('.service-card, .doctor-card, .testimonial-card, .emergency-card, .feature-item');
  const fadeObs = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }, i * 80);
        fadeObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  fadeEls.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(28px)';
    el.style.transition = 'opacity 0.55s ease, transform 0.55s ease';
    fadeObs.observe(el);
  });

  /* ===== Toast ===== */
  window.showToast = function (msg, type = 'success') {
    let toast = document.querySelector('.toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      document.body.appendChild(toast);
    }
    toast.style.background = type === 'error' ? '#e74c3c' : '#2ecc71';
    toast.innerHTML = `<span>${type === 'success' ? '✓' : '✗'}</span> ${msg}`;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3500);
  };

  /* ===== Appointment Form Validation ===== */
  const apptForm = document.getElementById('appointmentForm');
  if (apptForm) {
    const validators = {
      name: val => val.trim().length >= 2 ? '' : 'Please enter your full name (min 2 chars).',
      email: val => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) ? '' : 'Please enter a valid email address.',
      phone: val => /^[\d\s\-\+\(\)]{7,15}$/.test(val) ? '' : 'Please enter a valid phone number.',
      date: val => {
        if (!val) return 'Please select an appointment date.';
        const sel = new Date(val), today = new Date();
        today.setHours(0,0,0,0);
        return sel >= today ? '' : 'Please select a future date.';
      },
      department: val => val ? '' : 'Please select a department.',
    };

    function validate(field) {
      const input = apptForm.querySelector(`[name="${field}"]`);
      const errEl = apptForm.querySelector(`#err_${field}`);
      if (!input) return true;
      const msg = validators[field] ? validators[field](input.value) : '';
      input.classList.toggle('error', !!msg);
      if (errEl) { errEl.textContent = msg; errEl.classList.toggle('show', !!msg); }
      return !msg;
    }

    // Live validation on blur
    Object.keys(validators).forEach(field => {
      const input = apptForm.querySelector(`[name="${field}"]`);
      if (input) input.addEventListener('blur', () => validate(field));
    });

    apptForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const fields = Object.keys(validators);
      const valid = fields.map(f => validate(f)).every(Boolean);
      if (valid) {
        const formContent = apptForm;
        const successEl = document.getElementById('formSuccess');
        if (formContent && successEl) {
          formContent.style.display = 'none';
          successEl.classList.add('show');
        }
        showToast('Appointment booked successfully!');
      } else {
        showToast('Please fix the errors above.', 'error');
        const firstError = apptForm.querySelector('.error');
        if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });

    // Reset button
    const resetBtn = document.getElementById('resetForm');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        const formContent = apptForm;
        const successEl = document.getElementById('formSuccess');
        apptForm.reset();
        apptForm.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
        apptForm.querySelectorAll('.error-msg').forEach(el => { el.textContent = ''; el.classList.remove('show'); });
        if (formContent) formContent.style.display = 'block';
        if (successEl) successEl.classList.remove('show');
      });
    }

    // Min date = today
    const dateInput = apptForm.querySelector('[name="date"]');
    if (dateInput) {
      const today = new Date().toISOString().split('T')[0];
      dateInput.setAttribute('min', today);
    }
  }

  /* ===== Doctor Search / Filter ===== */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const doctorCards = document.querySelectorAll('.doctor-card');
  if (filterBtns.length && doctorCards.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const dept = btn.dataset.dept;
        doctorCards.forEach(card => {
          const match = dept === 'all' || card.dataset.dept === dept;
          card.style.display = match ? 'block' : 'none';
          if (match) { card.style.opacity = '0'; card.style.transform = 'translateY(20px)'; setTimeout(() => { card.style.opacity = '1'; card.style.transform = 'translateY(0)'; card.style.transition = 'all 0.35s ease'; }, 50); }
        });
      });
    });
  }

  /* ===== Doctor Search ===== */
  const searchInput = document.getElementById('doctorSearch');
  if (searchInput && doctorCards.length) {
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.toLowerCase();
      doctorCards.forEach(card => {
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(q) ? 'block' : 'none';
      });
    });
  }

  /* ===== Smooth scroll for anchor links ===== */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  });

  /* ===== Sticky Nav shadow on scroll ===== */
  const navbar = document.querySelector('nav');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.style.boxShadow = window.scrollY > 10 ? '0 4px 20px rgba(0,0,0,0.12)' : '0 2px 15px rgba(0,0,0,0.08)';
    });
  }
});