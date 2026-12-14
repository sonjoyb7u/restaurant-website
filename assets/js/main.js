/* ============================================================
   Ember — interaction layer (ES6)
   ============================================================ */

document.documentElement.setAttribute('data-js-ready', '');

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const scrollBehavior = () => (reduceMotion.matches ? 'auto' : 'smooth');

/* ------------------------------------------------------------
   Header + mobile navigation
   ------------------------------------------------------------ */
const header = $('#site-header');
const menuToggle = $('#menu-toggle');
const mobileMenu = $('#mobile-menu');
const body = document.body;

const syncHeader = () => {
  if (!header) return;
  header.classList.toggle('is-scrolled', window.scrollY > 28);
};
syncHeader();
window.addEventListener('scroll', syncHeader, { passive: true });

const isMenuOpen = () => menuToggle?.getAttribute('aria-expanded') === 'true';

const openMenu = () => {
  if (!mobileMenu || !menuToggle) return;
  mobileMenu.classList.add('is-open');
  mobileMenu.setAttribute('aria-hidden', 'false');
  menuToggle.setAttribute('aria-expanded', 'true');
  menuToggle.setAttribute('aria-label', 'Close menu');
  body.classList.add('menu-open');
};

const closeMenu = () => {
  if (!mobileMenu || !menuToggle) return;
  mobileMenu.classList.remove('is-open');
  mobileMenu.setAttribute('aria-hidden', 'true');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open menu');
  body.classList.remove('menu-open');
};

menuToggle?.addEventListener('click', () => {
  isMenuOpen() ? closeMenu() : openMenu();
});

$$('#mobile-menu a').forEach((link) => {
  link.addEventListener('click', closeMenu);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && isMenuOpen()) {
    closeMenu();
    menuToggle?.focus();
  }
});

window.matchMedia('(min-width: 1024px)').addEventListener('change', (event) => {
  if (event.matches && isMenuOpen()) closeMenu();
});

/* ------------------------------------------------------------
   Active section links
   ------------------------------------------------------------ */
const navLinks = $$('.nav-link[data-section]');
const spiedSections = navLinks
  .map((link) => document.getElementById(link.dataset.section))
  .filter(Boolean);

if (navLinks.length && spiedSections.length) {
  const setActiveLink = (id) => {
    navLinks.forEach((link) => {
      const active = link.dataset.section === id;
      link.classList.toggle('is-active', active);
      if (active) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveLink(entry.target.id);
      });
    },
    { rootMargin: '-42% 0px -52% 0px', threshold: 0 }
  );

  spiedSections.forEach((section) => spy.observe(section));
}

/* ------------------------------------------------------------
   Reveal on scroll
   ------------------------------------------------------------ */
const revealElements = $$('[data-reveal]');

if (reduceMotion.matches || !('IntersectionObserver' in window)) {
  revealElements.forEach((el) => el.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
  );

  revealElements.forEach((el) => revealObserver.observe(el));
}

/* ------------------------------------------------------------
   Menu filters
   ------------------------------------------------------------ */
const filterButtons = $$('[data-filter]');
const menuItems = $$('.menu-item');
const menuCount = $('#menu-count');

const filterMenu = (category) => {
  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === category;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });

  let visibleCount = 0;
  menuItems.forEach((item) => {
    const show = item.dataset.category === category;
    item.hidden = !show;
    item.classList.remove('is-active');
    if (show) item.style.animationDelay = `${visibleCount++ * 45}ms`;
  });

  requestAnimationFrame(() => {
    menuItems.forEach((item) => {
      if (!item.hidden) item.classList.add('is-active');
    });
  });

  if (menuCount) {
    menuCount.textContent = `${visibleCount} item${visibleCount === 1 ? '' : 's'}`;
  }
};

if (filterButtons.length) {
  filterButtons.forEach((button, index) => {
    button.addEventListener('click', () => filterMenu(button.dataset.filter));

    button.addEventListener('keydown', (event) => {
      if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
      event.preventDefault();
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      const nextIndex = (index + direction + filterButtons.length) % filterButtons.length;
      filterButtons[nextIndex].focus();
      filterButtons[nextIndex].click();
    });
  });

  filterMenu('starters');
}

/* ------------------------------------------------------------
   Opening hours — computed in New York time
   ------------------------------------------------------------ */
const SCHEDULE = {
  0: { name: 'Sunday', open: 11 * 60, close: 21 * 60 },
  1: { name: 'Monday', open: 17 * 60, close: 22 * 60 },
  2: { name: 'Tuesday', open: 17 * 60, close: 22 * 60 },
  3: { name: 'Wednesday', open: 17 * 60, close: 22 * 60 },
  4: { name: 'Thursday', open: 17 * 60, close: 23 * 60 },
  5: { name: 'Friday', open: 12 * 60, close: 23 * 60 + 30 },
  6: { name: 'Saturday', open: 11 * 60, close: 23 * 60 + 30 },
};

const WEEKDAYS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

const nyFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York',
  weekday: 'short',
  hour: 'numeric',
  minute: 'numeric',
  hour12: false,
});

const newYorkNow = () => {
  const parts = nyFormatter.formatToParts(new Date());
  const get = (type) => parts.find((part) => part.type === type)?.value;
  let hour = Number(get('hour'));
  if (hour === 24) hour = 0;
  const day = WEEKDAYS[get('weekday')] ?? new Date().getDay();
  return { day, minutes: hour * 60 + Number(get('minute')) };
};

const formatMinutes = (total) => {
  const clean = ((total % 1440) + 1440) % 1440;
  const hours24 = Math.floor(clean / 60);
  const minutes = clean % 60;
  const suffix = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;
  return `${hours12}:${String(minutes).padStart(2, '0')} ${suffix}`;
};

const formatRange = (schedule) =>
  `${formatMinutes(schedule.open)} \u2013 ${formatMinutes(schedule.close)}`;

const statusTitle = $('#open-status');
const statusDetail = $('#open-status-detail');
const statusDot = $('#open-status-dot');
const heroHours = $('#hero-today-hours');

const nextOpening = (day, minutes) => {
  for (let offset = 0; offset <= 7; offset += 1) {
    const index = (day + offset) % 7;
    const schedule = SCHEDULE[index];
    if (offset === 0 && minutes < schedule.open) {
      return { daysAhead: 0, schedule };
    }
    if (offset > 0) {
      return { daysAhead: offset, schedule };
    }
  }
  return null;
};

const updateHours = () => {
  const { day, minutes } = newYorkNow();
  const today = SCHEDULE[day];
  const openNow = minutes >= today.open && minutes < today.close;

  $$('.hours-row').forEach((row) => {
    const isToday = Number(row.dataset.day) === day;
    row.classList.toggle('is-today', isToday);
    const badge = $('[data-today]', row);
    if (badge) badge.classList.toggle('hidden', !isToday);
  });

  if (heroHours) heroHours.textContent = formatRange(today);

  if (!statusTitle || !statusDetail || !statusDot) return;

  statusDot.className = `status-dot ${openNow ? 'status-open' : 'status-closed'}`;

  if (openNow) {
    statusTitle.textContent = 'Open now';
    statusDetail.textContent = `Kitchen until ${formatMinutes(today.close - 30)}. Walk-ins welcome at the bar.`;
    return;
  }

  statusTitle.textContent = 'Closed now';

  if (minutes < today.open) {
    statusDetail.textContent = `Opens today at ${formatMinutes(today.open)}.`;
    return;
  }

  const next = nextOpening(day, minutes);
  if (!next) {
    statusDetail.textContent = 'See you soon.';
    return;
  }

  const when = next.daysAhead === 1 ? 'tomorrow' : next.schedule.name;
  statusDetail.textContent = `Opens ${when} at ${formatMinutes(next.schedule.open)}.`;
};

if (statusTitle) {
  updateHours();
  window.setInterval(updateHours, 60 * 1000);
}

/* ------------------------------------------------------------
   Reservation form
   ------------------------------------------------------------ */
const reservationForm = $('#reservation-form');
const reservationSuccess = $('#reservation-success');
const dateInput = $('#res-date');
const timeSelect = $('#res-time');
const guestsSelect = $('#res-guests');

const pad = (value) => String(value).padStart(2, '0');
const toISODate = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const today = new Date();
today.setHours(0, 0, 0, 0);
const tomorrow = new Date(today);
tomorrow.setDate(today.getDate() + 1);

if (dateInput) {
  dateInput.min = toISODate(today);
  dateInput.value = toISODate(tomorrow);
}

if (timeSelect) {
  for (let slot = 17 * 60; slot <= 21 * 60 + 30; slot += 30) {
    const label = formatMinutes(slot);
    timeSelect.add(new Option(label, label));
  }
}

const reservationState = reservationForm
  ? {
      name: {
        el: $('#res-name'),
        message: 'Please enter your full name.',
        valid: (value) => value.trim().length >= 2,
      },
      email: {
        el: $('#res-email'),
        message: 'Please enter a valid email address.',
        valid: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()),
      },
      phone: {
        el: $('#res-phone'),
        message: 'That phone number looks incomplete.',
        valid: (value) => value.trim() === '' || value.replace(/\D/g, '').length >= 7,
      },
      date: {
        el: dateInput,
        message: 'Choose today or a future date.',
        valid: (value) => Boolean(value) && value >= toISODate(new Date()),
      },
      time: {
        el: timeSelect,
        message: 'Choose a time for your table.',
        valid: (value) => Boolean(value),
      },
      guests: {
        el: guestsSelect,
        message: 'Tell us how many are joining.',
        valid: (value) => Boolean(value),
      },
    }
  : null;

const setFieldError = (key, state) => {
  if (!state?.el) return;
  state.el.classList.add('field-error');
  state.el.setAttribute('aria-invalid', 'true');
  const error = $(`[data-error-for="${key}"]`);
  if (error) {
    error.textContent = state.message;
    error.classList.remove('hidden');
  }
};

const clearFieldError = (key, state) => {
  if (!state?.el) return;
  state.el.classList.remove('field-error');
  state.el.removeAttribute('aria-invalid');
  const error = $(`[data-error-for="${key}"]`);
  if (error) {
    error.textContent = '';
    error.classList.add('hidden');
  }
};

const formatReadableDate = (value) => {
  if (!value) return '\u2014';
  const date = new Date(`${value}T12:00:00`);
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(date);
};

if (reservationForm && reservationState) {
  Object.entries(reservationState).forEach(([key, state]) => {
    state.el?.addEventListener('input', () => clearFieldError(key, state));
    state.el?.addEventListener('change', () => clearFieldError(key, state));
  });

  reservationForm.addEventListener('submit', (event) => {
    event.preventDefault();

    let firstInvalid = null;
    Object.entries(reservationState).forEach(([key, state]) => {
      if (!state.el) return;
      if (!state.valid(state.el.value)) {
        setFieldError(key, state);
        if (!firstInvalid) firstInvalid = state.el;
      } else {
        clearFieldError(key, state);
      }
    });

    if (firstInvalid) {
      firstInvalid.focus({ preventScroll: true });
      firstInvalid.scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
      return;
    }

    const submitButton = $('#res-submit');
    if (!submitButton) return;

    const originalContent = submitButton.innerHTML;
    submitButton.disabled = true;
    submitButton.innerHTML = '<span class="spinner" aria-hidden="true"></span><span>Requesting\u2026</span>';

    window.setTimeout(() => {
      submitButton.disabled = false;
      submitButton.innerHTML = originalContent;

      if (reservationSuccess) {
        const successName = $('#success-name');
        const successDate = $('#success-date');
        const successTime = $('#success-time');
        const successGuests = $('#success-guests');

        if (successName) {
          successName.textContent = reservationState.name.el.value.trim().split(/\s+/)[0];
        }
        if (successDate) successDate.textContent = formatReadableDate(dateInput.value);
        if (successTime) successTime.textContent = timeSelect.value;
        if (successGuests) {
          successGuests.textContent = guestsSelect.options[guestsSelect.selectedIndex]?.text ?? '\u2014';
        }

        reservationForm.hidden = true;
        reservationSuccess.hidden = false;
        reservationSuccess.focus({ preventScroll: true });
        reservationSuccess.scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
      }

      showToast('Table requested \u2014 a confirmation is on its way.');
    }, 850);
  });
}

$('#res-again')?.addEventListener('click', () => {
  if (!reservationForm || !reservationSuccess) return;
  reservationSuccess.hidden = true;
  reservationForm.hidden = false;
  reservationForm.reset();
  if (dateInput) dateInput.value = toISODate(tomorrow);
  if (reservationState) {
    Object.entries(reservationState).forEach(([key, state]) => clearFieldError(key, state));
  }
  $('#res-name')?.focus();
});

/* ------------------------------------------------------------
   Newsletter + toast
   ------------------------------------------------------------ */
const toast = $('#toast');
const toastText = toast ? $('[data-toast-text]', toast) : null;
let toastTimer;

const showToast = (message) => {
  if (!toast || !toastText) return;
  toastText.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 4200);
};

const newsletterForm = $('#newsletter-form');
const newsletterEmail = $('#newsletter-email');
const newsletterNote = $('#newsletter-note');

if (newsletterForm && newsletterEmail) {
  newsletterEmail.addEventListener('input', () => {
    newsletterEmail.removeAttribute('aria-invalid');
    newsletterEmail.classList.remove('newsletter-error');
    newsletterNote?.classList.add('hidden');
  });

  newsletterForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = newsletterEmail.value.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      newsletterEmail.setAttribute('aria-invalid', 'true');
      newsletterEmail.classList.add('newsletter-error');
      newsletterEmail.focus();
      if (newsletterNote) {
        newsletterNote.textContent = 'Please enter a valid email address.';
        newsletterNote.classList.remove('hidden');
      }
      return;
    }

    if (newsletterNote) {
      newsletterNote.textContent = "You're on the list \u2014 see you by the fire.";
      newsletterNote.classList.remove('hidden');
    }
    showToast("You're on the list. Watch your inbox.");
    newsletterForm.reset();
  });
}

/* ------------------------------------------------------------
   Footer year + back to top
   ------------------------------------------------------------ */
const year = $('#year');
if (year) year.textContent = String(new Date().getFullYear());

const toTop = $('#to-top');
if (toTop) {
  const syncToTop = () => toTop.classList.toggle('is-visible', window.scrollY > 700);
  syncToTop();
  window.addEventListener('scroll', syncToTop, { passive: true });
  toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  });
}
