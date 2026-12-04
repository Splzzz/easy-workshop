'use strict';

const menu = document.querySelector('.mobile-menu');
const menuToggle = menu.querySelector('summary');
const mobile = matchMedia('(max-width: 719px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function closeMenu(returnFocus = false) {
  if (!menu.open) return;
  menu.open = false;
  if (returnFocus) menuToggle.focus();
}

menu.querySelector('nav').addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link) return;
  closeMenu();
  if (link.hash) {
    const target = document.querySelector(link.hash);
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.open) closeMenu(true);
});
menu.addEventListener('focusout', event => {
  if (event.relatedTarget && !menu.contains(event.relatedTarget)) closeMenu();
});
mobile.addEventListener('change', () => closeMenu());

const choices = [...document.querySelectorAll('[data-work]')];
const slots = [...document.querySelectorAll('.photo-slot')];
const counter = document.querySelector('#counter');
const workName = document.querySelector('#work-name');
const status = document.querySelector('#work-status');
const enlarge = document.querySelector('#enlarge');
const lightbox = document.querySelector('#lightbox');
let requested = 0;
let visible = 0;
let revision = 0;

async function showWork(index) {
  requested = (index + choices.length) % choices.length;
  const nextIndex = requested;
  const version = ++revision;
  if (nextIndex === visible) return;
  const button = choices[nextIndex];
  const name = button.getAttribute('aria-label');
  const id = button.dataset.work;
  const shots = ['before', 'after'].map((state, side) => {
    const shot = new Image();
    shot.src = 'assets/works/' + id + '-' + state + '.webp';
    shot.alt = name + (side ? ' — после работы' : ' — до работы');
    return shot;
  });
  try {
    await Promise.all(shots.map(shot => shot.decode()));
  } catch {
    if (version === revision) {
      requested = visible;
      status.textContent = 'Не удалось загрузить фотографии. Попробуйте ещё раз.';
    }
    return;
  }
  if (version !== revision) return;
  visible = nextIndex;
  slots.forEach((slot, side) => {
    const previous = slot.lastElementChild;
    slot.replaceChildren(previous, shots[side]);
    previous.alt = '';
    if (reducedMotion.matches) previous.remove();
    else {
      const fade = shots[side].animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 260, easing: 'cubic-bezier(.22,.74,.22,1)'
      });
      fade.finished.then(() => previous.remove(), () => previous.remove());
    }
  });
  choices.forEach((choice, i) => choice.setAttribute('aria-pressed', String(i === nextIndex)));
  workName.textContent = name;
  counter.textContent = String(nextIndex + 1).padStart(2, '0') + ' / 07';
  enlarge.href = 'assets/vk-work-' + id + '.webp';
  status.textContent = name + ', работа ' + (nextIndex + 1) + ' из 7.';
}

choices.forEach((button, index) => button.addEventListener('click', () => showWork(index)));
document.querySelector('#prev').addEventListener('click', () => showWork(requested - 1));
document.querySelector('#next').addEventListener('click', () => showWork(requested + 1));
document.querySelector('.gallery').addEventListener('keydown', event => {
  if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
  event.preventDefault();
  showWork(requested + (event.key === 'ArrowRight' ? 1 : -1));
  if (event.target.closest('[data-work]')) choices[requested].focus();
});

enlarge.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  document.querySelector('#original').src = enlarge.href;
  document.querySelector('#zoom-title').textContent = workName.textContent;
  lightbox.showModal();
});
lightbox.querySelector('button').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', event => {
  if (event.target !== lightbox) return;
  const box = lightbox.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) lightbox.close();
});

const context = document.querySelector('.service-context');
document.querySelectorAll('a[href="#quote"]').forEach(link => {
  link.addEventListener('click', () => {
    const service = link.dataset.service;
    context.hidden = !service;
    context.textContent = service ? 'Услуга: ' + service : '';
  });
});

