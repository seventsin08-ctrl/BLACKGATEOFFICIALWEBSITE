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
