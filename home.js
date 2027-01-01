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
const showAll = document.querySelector('#show-all');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function updateControls() {
  previous.disabled = gallery.scrollLeft <= 1;
  next.disabled = gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 1;
}

function slide(direction) {
  const [first, second] = gallery.children;
  const step = second.offsetLeft - first.offsetLeft;
  const columns = Number(getComputedStyle(gallery).getPropertyValue('--cols'));
  gallery.scrollBy({
    left: direction * columns * step,
    behavior: reduceMotion.matches ? 'instant' : 'smooth'
  });
}

previous.addEventListener('click', () => slide(-1));
next.addEventListener('click', () => slide(1));
gallery.addEventListener('scroll', updateControls);
window.addEventListener('resize', updateControls);
showAll.addEventListener('click', () => {
  const expanded = gallery.classList.toggle('sliding') === false;
  controls.hidden = expanded;
  showAll.textContent = expanded ? 'Show fewer demos' : 'View all demos';
  showAll.setAttribute('aria-expanded', String(expanded));
  updateControls();
  gallery.scrollIntoView({block: 'start'});
});
gallery.classList.add('sliding');
galleryFooter.hidden = false;
updateControls();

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
  const pauseButton = document.querySelector('#text-motion-toggle');
  const cycles = [];
  let paused = false;

  function showStatic(cycle) {
    window.clearTimeout(cycle.timer);
    window.clearTimeout(cycle.finish);
    cycle.timer = cycle.finish = 0;
    cycle.index = 0;
    cycle.rows.forEach((row, i) => { row.dataset.state = i === 0 ? 'current' : 'idle'; });
  }

  function canAnimate(cycle) {
    return !paused && !motionPreference.matches && !document.hidden && cycle.visible;
  }

  function schedule(cycle) {
    if (cycle.timer || cycle.finish || !canAnimate(cycle)) return;
    cycle.timer = window.setTimeout(() => {
      cycle.timer = 0;
      if (!canAnimate(cycle)) return;
      const previous = cycle.rows[cycle.index];
      cycle.index = (cycle.index + 1) % cycle.rows.length;
      const next = cycle.rows[cycle.index];
      previous.dataset.state = 'exit';
      next.dataset.state = 'enter';
      cycle.finish = window.setTimeout(() => {
        cycle.finish = 0;
        previous.dataset.state = 'idle';
        next.dataset.state = 'current';
        schedule(cycle);
      }, cycle.kind === 'cascade' ? 900 : 550);
    }, 2400);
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

  if (pauseButton && cycles.length) {
    pauseButton.hidden = motionPreference.matches;
    pauseButton.addEventListener('click', () => {
      paused = !paused;
      pauseButton.setAttribute('aria-pressed', String(paused));
      pauseButton.textContent = paused ? 'Resume text motion' : 'Pause text motion';
      cycles.forEach(update);
    });
  }

  motionPreference.addEventListener('change', () => {
    if (pauseButton) pauseButton.hidden = motionPreference.matches;
    if (motionPreference.matches) cycles.forEach(showStatic);
    else cycles.forEach(update);
  });
  document.addEventListener('visibilitychange', () => cycles.forEach(update));
})();
