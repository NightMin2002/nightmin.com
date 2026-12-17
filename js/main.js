'use strict';

const root = document.documentElement;
const page = document.querySelector('#page');
const projects = [...document.querySelectorAll('.project')];
const filters = document.querySelector('.filters');
const overlay = document.querySelector('.overlay');
const viewer = overlay.querySelector('.viewer');
const details = document.querySelector('#details');
const closeControl = viewer.querySelector('.close');
const baseTitle = document.title;
const homepage = document.querySelector('link[rel="canonical"]').href;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const ease = 'cubic-bezier(.2,.78,.25,1)';
const clamp = (n, low, high) => Math.max(low, Math.min(n, high));

function animate(element, frames, duration) {
  if (!reduced.matches) return element.animate(frames, { duration, easing: ease });
}

// Keyboard activation for the custom controls. Links keep normal browser behavior.
document.addEventListener('keydown', event => {
  const control = event.target.closest('[role="button"]');
  if (control && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    if (!event.repeat) control.click();
  }
});

// Reuse the real scroll position for wheel, keyboard and touch. Draw only the rail.
function bindRail(rail, scroller, content) {
  const thumb = rail.firstElementChild;
  const source = scroller === root ? window : scroller;
  let maxScroll = 0, travel = 0, grab = 0, timer;

  function paint() {
    const progress = maxScroll ? clamp(scroller.scrollTop / maxScroll, 0, 1) : 0;
    thumb.style.transform = 'translateY(' + progress * travel + 'px)';
    rail.setAttribute('aria-valuenow', Math.round(100 * progress));
  }
  function measure() {
    const visible = scroller.clientHeight;
    maxScroll = scroller.scrollHeight - visible;
    rail.hidden = maxScroll <= 1 || !visible;
    if (rail.hidden) return;
    const track = rail.clientHeight;
    const size = Math.min(track, Math.max(32, track * visible / scroller.scrollHeight));
    thumb.style.height = size + 'px';
    travel = track - size;
    paint();
  }
  function drag(event) {
    if (!rail.hasPointerCapture(event.pointerId) || !travel) return;
    const offset = event.clientY - rail.getBoundingClientRect().top - grab;
    scroller.scrollTo({top: clamp(offset / travel, 0, 1) * maxScroll, behavior: 'instant'});
  }
  rail.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    event.preventDefault();
    const rect = thumb.getBoundingClientRect();
    grab = event.target === thumb ? event.clientY - rect.top : rect.height / 2;
    rail.setPointerCapture(event.pointerId);
    rail.classList.add('dragging');
    drag(event);
  });
  rail.addEventListener('pointermove', drag);
  rail.addEventListener('lostpointercapture', () => rail.classList.remove('dragging'));
  rail.addEventListener('keydown', event => {
    const height = scroller.clientHeight;
    const moves = {ArrowUp: -48, ArrowDown: 48, PageUp: -height, PageDown: height, Home: -maxScroll, End: maxScroll};
    if (!Object.hasOwn(moves, event.key)) return;
    event.preventDefault();
    scroller.scrollBy({top: moves[event.key], behavior: 'instant'});
  });
  source.addEventListener('scroll', () => {
    paint();
    rail.classList.add('moving');
    clearTimeout(timer);
    timer = setTimeout(() => rail.classList.remove('moving'), 800);
  }, {passive: true});
  const observer = new ResizeObserver(measure);
  observer.observe(content);
  observer.observe(scroller);
  window.addEventListener('resize', measure);
  measure();
}

function positionFilter() {
  const mark = filters.querySelector('i');
  const active = filters.querySelector('[aria-pressed="true"]');
  mark.style.width = active.offsetWidth + 'px';
  mark.style.transform = 'translateX(' + active.offsetLeft + 'px)';
}

function filterProjects(category, motion = true) {
  const before = projects.map(project => project.hidden ? null : project.getBoundingClientRect());
  for (const control of filters.querySelectorAll('[data-filter]')) {
    control.setAttribute('aria-pressed', control.dataset.filter === category);
  }
  positionFilter();
  const grid = document.querySelector('.grid');
  grid.classList.toggle('filtered', category !== 'all');
  grid.dataset.category = category;
  for (const project of projects) {
    project.hidden = category !== 'all' && !project.dataset.type.split(' ').includes(category);
  }
  if (!motion || reduced.matches) return;
  projects.forEach((project, i) => {
    if (project.hidden) return;
    const rect = project.getBoundingClientRect();
    const old = before[i];
    const x = old ? old.left - rect.left : 0;
    const y = old ? old.top - rect.top : 12;
    animate(project, [
      { opacity: old ? .85 : 0, transform: 'translate(' + x + 'px,' + y + 'px)' },
      { opacity: 1, transform: 'translate(0,0)' }
    ], 360);
  });
}

filters.addEventListener('click', event => {
  const control = event.target.closest('[data-filter]');
  if (control?.getAttribute('aria-pressed') === 'false') filterProjects(control.dataset.filter);
});
filters.hidden = false;
new ResizeObserver(positionFilter).observe(filters);
positionFilter();

// Each article ID is also a link that can open the project in a fresh tab.
let activeProject = null;
let returnToCard = false;
let transition = 0;
const notice = document.querySelector('.notice');
let messageTimer;

function openProject(project) {
  transition++;
  if (project.hidden) filterProjects('all', false);
  activeProject = project;
  const title = project.querySelector('h3').textContent;
  viewer.querySelector('h2').textContent = title;
  viewer.querySelector('.poster').src = project.querySelector('img').src;
  viewer.querySelector('.body').replaceChildren(project.querySelector('.story').cloneNode(true));
  document.title = title + ' · Night';
  notice.textContent = '';
  overlay.hidden = false;
  page.inert = true;
  root.classList.add('viewing');
  details.scrollTop = 0;
  closeControl.focus({preventScroll: true});
  animate(overlay, [{opacity: 0}, {opacity: 1}], 220);
  animate(viewer, [
    { opacity: 0, transform: 'translateY(17px) scale(.965)' },
    { opacity: 1, transform: 'none' }
  ], 320);
}

async function hideProject() {
  if (!activeProject) return;
  const version = ++transition;
  const project = activeProject;
  activeProject = null;
  document.title = baseTitle;
  notice.textContent = '';
  animate(viewer, [{transform:'none'}, {transform: 'translateY(9px) scale(.985)'}], 145);
  await animate(overlay, [{opacity: 1}, {opacity: 0}], 145)?.finished;
  if (version !== transition) return;
  overlay.hidden = true;
  page.inert = false;
  root.classList.remove('viewing');
  project.querySelector('.card').focus({preventScroll: true});
  if (returnToCard) project.scrollIntoView({block: 'center', behavior: 'instant'});
  returnToCard = false;
}

function syncProject() {
  const project = projects.find(item => item.id === location.hash.slice(1));
  if (project) openProject(project);
  else hideProject();
}

function closeProject() {
  if (!activeProject) return;
  if (history.state?.fromCard) {
    history.back();
  } else {
    history.replaceState(null, '', '#projects');
    returnToCard = true;
    hideProject();
  }
}

root.classList.add('enhanced');
for (const link of document.querySelectorAll('.card')) {
  link.setAttribute('aria-haspopup', 'dialog');
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button) return;
    event.preventDefault();
    history.pushState({fromCard: true}, '', link.hash);
    syncProject();
  });
}
closeControl.addEventListener('click', closeProject);
overlay.addEventListener('click', event => {
  if (event.target === overlay) closeProject();
});
document.addEventListener('keydown', event => {
  if (overlay.hidden) return;
  if (event.key === 'Escape') {
    if (!event.repeat) closeProject();
    return;
  }
  if (event.key !== 'Tab') return;
  const focusable = viewer.querySelectorAll('a[href], [tabindex="0"]:not([hidden])');
  const first = focusable[0], last = focusable[focusable.length - 1];
  if ((event.shiftKey && document.activeElement === first) ||
      (!event.shiftKey && document.activeElement === last)) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  }
});
window.addEventListener('hashchange', syncProject);
syncProject();
bindRail(document.querySelector('#page-rail'), root, page);
bindRail(document.querySelector('#detail-rail'), details, details.querySelector('.content'));

for (const control of document.querySelectorAll('.copy')) {
  control.hidden = false;
  control.addEventListener('click', async () => {
    const isProject = viewer.contains(control);
    const url = homepage + (isProject ? location.hash : '');
    clearTimeout(messageTimer);
    try {
      await navigator.clipboard.writeText(url);
      notice.textContent = isProject ? '已复制项目链接' : '已复制作品集链接';
      messageTimer = setTimeout(() => { notice.textContent = ''; }, 2000);
    } catch {
      const text = document.createElement('bdi');
      text.textContent = url;
      notice.replaceChildren('请手动复制链接', text);
      window.getSelection().selectAllChildren(text);
      messageTimer = setTimeout(() => { notice.textContent = ''; }, 12000);
    }
    animate(notice, [{opacity: 0, translate: '0 7px'}, {opacity: 1, translate: '0 0'}], 240);
  });
}

const cat = document.querySelector('.cat');
const lights = document.querySelector('.sky-lights');
cat.hidden = false;
let heartTimer;
cat.addEventListener('click', () => {
  cat.classList.add('happy');
  lights.classList.add('shooting');
  clearTimeout(heartTimer);
  heartTimer = setTimeout(() => {
    cat.classList.remove('happy');
    lights.classList.remove('shooting');
  }, 1300);
});

// Pointer effects run only on precise pointing devices and while the mouse moves.
const sky = document.querySelector('.sky');
const scene = document.querySelector('.scene');
const ambient = document.querySelector('.ambient');
const eye = document.createElement('span');
eye.className = 'iris';
eye.setAttribute('aria-hidden', 'true');
const pupil = eye.appendChild(document.createElement('i'));
document.querySelector('#desktop-pet .cover')?.append(eye);

const motion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
let lastCard;
let frame;
function resetTracking() {
  cancelAnimationFrame(frame);
  frame = 0;
  lastCard?.classList.remove('tracking');
  lastCard = null;
  lights.classList.remove('tracking');
  ambient.classList.remove('tracking');
  scene.style.transform = lights.style.transform = pupil.style.transform = '';
}

function pointLight(layer, x, y) {
  const rect = layer.getBoundingClientRect();
  const localX = x - rect.left;
  const localY = y - rect.top;
  layer.style.setProperty('--x', localX + 'px');
  layer.style.setProperty('--y', localY + 'px');
  layer.classList.add('tracking');
  return { u: localX / rect.width - .5, v: localY / rect.height - .5 };
}

function followPointer({clientX: x, clientY: y, target}) {
  frame = 0;
  if (!overlay.hidden || !motion.matches) return;
  const card = target.closest('.project');
  if (lastCard !== card) lastCard?.classList.remove('tracking');
  lastCard = card;
  if (card) {
    const {u, v} = pointLight(card, x, y);
    card.style.setProperty('--pan-x', u * 2.2 + '%');
    card.style.setProperty('--pan-y', v * 2.6 + '%');
  }

  if (target.closest('.sky')) {
    ambient.classList.remove('tracking');
    const rect = sky.getBoundingClientRect();
    const dx = x / rect.width - .5;
    const dy = (y - rect.top) / rect.height - .5;
    scene.style.transform = 'translate(' + dx * -8 + 'px,' + dy * -4 + 'px)';
    lights.style.transform = 'translate(' + dx * 18 + 'px,' + dy * 12 + 'px)';
    pointLight(lights, x, y);
  } else {
    lights.classList.remove('tracking');
    scene.style.transform = lights.style.transform = '';
    pointLight(ambient, x, y);
  }

  const lens = eye.getBoundingClientRect();
  if (lens.width && lens.top < innerHeight && lens.bottom > 0) {
    const dx = x - (lens.left + lens.width / 2);
    const dy = y - (lens.top + lens.height / 2);
    const distance = Math.max(115, Math.hypot(dx, dy));
    pupil.style.transform = 'translate(' + 13 * dx / distance + '%,' + 13 * dy / distance + '%)';
  }
}

document.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || !motion.matches || !overlay.hidden || event.buttons) return;
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => followPointer(event));
}, {passive: true});
document.documentElement.addEventListener('pointerleave', resetTracking);
window.addEventListener('blur', resetTracking);
motion.addEventListener('change', resetTracking);
filters.addEventListener('click', resetTracking);
window.addEventListener('hashchange', resetTracking);
