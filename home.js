document.querySelector('#year').textContent = new Date().getFullYear();

const menu = document.querySelector('.menu');
const navigation = document.querySelector('#main-nav');
const headerRow = document.querySelector('header');
const narrow = window.matchMedia('(max-width: 67rem)');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  navigation.hidden = narrow.matches && !open;
}

headerRow.classList.add('enhanced');
menu.hidden = false;
setMenu(false);
narrow.addEventListener('change', () => setMenu(false));
menu.addEventListener('click', () => {
  const opening = menu.getAttribute('aria-expanded') !== 'true';
  setMenu(opening);
  if (opening) navigation.querySelector('a').focus();
});
document.addEventListener('click', (event) => {
  if (event.target.closest('a') || !headerRow.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

const gallery = document.querySelector('#projects');
const galleryFooter = document.querySelector('.gallery-footer');
const controls = galleryFooter.querySelector('.controls');
const [previous, next] = controls.querySelectorAll('button');
const [rangeStart, rangeEnd] = controls.querySelectorAll('number-flow');
const rangeStatus = controls.querySelector('[role="status"]');
const demoCount = gallery.children.length;
controls.querySelector('.demo-total').textContent = 'of ' + demoCount;
let lastRange, announceTimer, cardStep, visibleCards, maxScroll;
const showAll = document.querySelector('#show-all');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function setDemoNumber(element, value) {
  if (element.update) element.update(value);
  else element.textContent = value;
}

function measureGallery() {
  if (controls.hidden) return;
  const [first, second] = gallery.children;
  cardStep = second.offsetLeft - first.offsetLeft;
  visibleCards = Number(getComputedStyle(gallery).getPropertyValue('--cols'));
  maxScroll = gallery.scrollWidth - gallery.clientWidth;
  updateControls();
}

function updateControls() {
  if (controls.hidden || !cardStep) return;
  const left = gallery.scrollLeft;
  previous.disabled = left <= 1;
  next.disabled = left >= maxScroll - 1;
  const start = Math.max(1, Math.min(demoCount - visibleCards + 1, 1 + Math.round(left / cardStep)));
  const end = start + visibleCards - 1;
  const label = (visibleCards === 1 ? 'Demo ' + start : 'Demos ' + start + ' to ' + end) + ' of ' + demoCount;
  if (label === lastRange) return;
  lastRange = label;
  setDemoNumber(rangeStart, start);
  rangeEnd.parentElement.hidden = visibleCards === 1;
  if (visibleCards > 1) setDemoNumber(rangeEnd, end);
  clearTimeout(announceTimer);
  announceTimer = setTimeout(() => { rangeStatus.textContent = label; }, 180);
}

// The plain counter works immediately and stays usable without the animation bundle.
if (!reduceMotion.matches && 'IntersectionObserver' in window && 'customElements' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    const script = document.createElement('script');
    script.src = 'assets/number-flow-0.6.2.js';
    script.onload = () => {
      for (const digit of [rangeStart, rangeEnd]) {
        digit.transformTiming = {duration: 280, easing: 'ease-out'};
        digit.opacityTiming = {duration: 140, easing: 'ease-out'};
      }
      lastRange = null;
      updateControls();
    };
    document.head.append(script);
  }, {rootMargin: '400px'});
  observer.observe(gallery);
}

function slide(direction) {
  gallery.scrollBy({
    left: direction * visibleCards * cardStep,
    behavior: reduceMotion.matches ? 'instant' : 'smooth'
  });
}

previous.addEventListener('click', () => slide(-1));
next.addEventListener('click', () => slide(1));
gallery.addEventListener('scroll', updateControls);
if ('ResizeObserver' in window) new ResizeObserver(measureGallery).observe(gallery.firstElementChild);
else window.addEventListener('resize', measureGallery);
showAll.addEventListener('click', () => {
  const expanded = gallery.classList.toggle('sliding') === false;
  controls.hidden = expanded;
  showAll.textContent = expanded ? 'Show fewer demos' : 'View all demos';
  showAll.setAttribute('aria-expanded', String(expanded));
  measureGallery();
  gallery.scrollIntoView({block: 'start'});
});
gallery.classList.add('sliding');
galleryFooter.hidden = false;
measureGallery();

const contactForm = document.querySelector('#contact-form');
document.querySelectorAll('[data-interest]').forEach((link) => {
  link.addEventListener('click', () => {
    contactForm.elements.namedItem('interest').value = link.dataset.interest;
  });
});

contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const fields = new FormData(contactForm);
  for (const name of ['name', 'message']) {
    if (!fields.get(name).trim()) {
      const field = contactForm.elements.namedItem(name);
      field.value = '';
      field.reportValidity();
      return;
    }
  }
  const subject = encodeURIComponent(`BlackGate ${fields.get('interest')} inquiry from ${fields.get('name').trim()}`);
  const body = encodeURIComponent(`Interest: ${fields.get('interest')}\r\nName: ${fields.get('name').trim()}\r\nBusiness: ${fields.get('business').trim()}\r\nBudget: ${fields.get('budget').trim()}\r\n\r\n${fields.get('message').trim()}`);
  document.querySelector('#form-note').textContent = 'Opening your email app…';
  window.location.href = `mailto:jacermrqz@gmail.com?subject=${subject}&body=${body}`;
});

// Reusable text transitions: no dependency, offscreen and background-tab pauses.
(() => {
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const cycles = [];

  function showStatic(cycle) {
    window.clearTimeout(cycle.timer);
    window.clearTimeout(cycle.finish);
    cycle.timer = cycle.finish = 0;
    cycle.index = 0;
    cycle.rows.forEach((row, i) => { row.dataset.state = i === 0 ? 'current' : 'idle'; });
  }

  function canAnimate(cycle) {
    return !motionPreference.matches && !document.hidden && cycle.visible;
  }

  function schedule(cycle, delay = 2400) {
    if (cycle.timer || cycle.finish || !canAnimate(cycle)) return;
    cycle.timer = window.setTimeout(() => {
      cycle.timer = 0;
      if (!canAnimate(cycle)) return;
      const previous = cycle.rows[cycle.index];
      cycle.index = (cycle.index + 1) % cycle.rows.length;
      const next = cycle.rows[cycle.index];
      previous.dataset.state = 'exit';
      next.dataset.state = 'enter';
      const duration = cycle.kind === 'cascade' ? 1050 : 700;
      cycle.finish = window.setTimeout(() => {
        cycle.finish = 0;
        previous.dataset.state = 'idle';
        next.dataset.state = 'current';
        schedule(cycle, (cycle.kind === 'cascade' ? 2400 : 3200) - duration);
      }, duration);
    }, delay);
  }

  function update(cycle) {
    if (canAnimate(cycle)) schedule(cycle);
    else {
      window.clearTimeout(cycle.timer);
      window.clearTimeout(cycle.finish);
      cycle.timer = cycle.finish = 0;
      cycle.rows.forEach((row, i) => { row.dataset.state = i === cycle.index ? 'current' : 'idle'; });
    }
  }

  const observer = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const cycle = cycles.find((item) => item.element === entry.target);
          if (!cycle) return;
          cycle.visible = entry.isIntersecting;
          update(cycle);
        });
      }, { threshold: .15 })
    : null;

  document.querySelectorAll('[data-text-cycle]').forEach((element) => {
    const phrases = element.dataset.phrases.split('|');
    const kind = element.dataset.textCycle;
    const rows = phrases.map((phrase, index) => {
      const row = document.createElement('span');
      row.className = 'cycle-phrase';
      row.dataset.phrase = phrase;
      row.dataset.state = index === 0 ? 'current' : 'idle';
      if (kind === 'cascade') {
        Array.from(phrase).forEach((character, i) => {
          const letter = document.createElement('span');
          letter.className = 'cycle-letter';
          letter.style.setProperty('--letter', String(i));
          letter.textContent = character === ' ' ? '\u00a0' : character;
          row.append(letter);
        });
      } else row.textContent = phrase;
      return row;
    });
    element.replaceChildren(...rows);
    element.classList.add('is-enhanced');
    const cycle = { element, kind, rows, index: 0, visible: !observer, timer: 0, finish: 0 };
    cycles.push(cycle);
    if (observer) observer.observe(element);
    else update(cycle);
  });

  motionPreference.addEventListener('change', () => {
    if (motionPreference.matches) cycles.forEach(showStatic);
    else cycles.forEach(update);
  });
  document.addEventListener('visibilitychange', () => cycles.forEach(update));
})();

// Reveal selected, static headings and descriptions once as they enter view.
// The text is never hidden while waiting for an observer, and no button is needed.
(() => {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (preference.matches || !('IntersectionObserver' in window)) return;
  const targets = document.querySelectorAll('[data-word-reveal]');
  const active = new Map();

  function restore(element) {
    const entry = active.get(element);
    if (!entry) return;
    window.clearTimeout(entry.timer);
    element.classList.remove('bg-word-reveal');
    element.textContent = entry.text;
    active.delete(element);
  }

  function reveal(element) {
    if (preference.matches || element.children.length) return;
    const text = element.textContent;
    const parts = text.split(/(\s+)/);
    let index = 0;
    const fragment = document.createDocumentFragment();
    parts.forEach(part => {
      if (!part) return;
      if (/^\s+$/.test(part)) {
        fragment.append(document.createTextNode(part));
      } else {
        const word = document.createElement('span');
        word.className = 'bg-reveal-word';
        word.style.setProperty('--word-index', String(index++));
        word.textContent = part;
        fragment.append(word);
      }
    });
    element.replaceChildren(fragment);
    element.classList.add('bg-word-reveal');
    const delay = element.dataset.wordReveal === 'support' ? 140 : 0;
    active.set(element, { text, timer: window.setTimeout(() => restore(element), 520 + Math.max(0, index - 1) * 45 + delay) });
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      reveal(entry.target);
    });
  }, { threshold: .15 });
  targets.forEach(target => observer.observe(target));
  preference.addEventListener('change', () => {
    if (!preference.matches) return;
    observer.disconnect();
    Array.from(active.keys()).forEach(restore);
  });
})();
