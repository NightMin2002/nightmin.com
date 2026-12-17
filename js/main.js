'use strict';

const projects = [...document.querySelectorAll('.project')];
const filters = document.querySelector('.filters');
const dialog = document.querySelector('dialog');
const baseTitle = document.title;
const homepage = document.querySelector('link[rel="canonical"]').href;

function filterProjects(category) {
  for (const button of filters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === category));
  }
  for (const project of projects) {
    project.hidden = category !== 'all' && !project.dataset.type.split(' ').includes(category);
  }
}

filters.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) filterProjects(button.dataset.filter);
});
filters.hidden = false;

// The article IDs double as permanent links. With JS off, each story stays inline.
function showCurrentProject() {
  const project = projects.find(item => item.id === location.hash.slice(1));
  if (!project) {
    dialog.close();
    document.title = baseTitle;
    return;
  }
  if (project.hidden) filterProjects('all');
  const title = project.querySelector('h3').textContent;
  dialog.querySelector('h2').textContent = title;
  dialog.querySelector('.poster').src = project.querySelector('img').src;
  dialog.querySelector('.body').replaceChildren(project.querySelector('.story').cloneNode(true));
  dialog.querySelector('.notice').textContent = '';
  document.title = title + ' · Night';
  dialog.showModal();
  dialog.scrollTop = 0;
}

if (typeof dialog.showModal === 'function') {
  document.documentElement.classList.add('enhanced');
  for (const link of document.querySelectorAll('.card')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button) return;
      event.preventDefault();
      history.pushState({ fromCard: true }, '', link.hash);
      showCurrentProject();
    });
  }
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    const project = projects.find(item => item.id === location.hash.slice(1));
    if (!project || dialog.open) return;
    document.title = baseTitle;
    if (history.state?.fromCard) {
      history.back();
    } else {
      // A visitor followed a shared link directly. Keep them on the portfolio.
      history.replaceState(null, '', '#projects');
      project.querySelector('.card').focus({ preventScroll: true });
      project.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  });
  window.addEventListener('hashchange', showCurrentProject);
  showCurrentProject();
}

for (const button of document.querySelectorAll('.copy')) {
  const inDialog = dialog.contains(button);
  const notice = document.querySelector(inDialog ? 'dialog .notice' : 'body > .notice');
  let timer;
  button.hidden = false;
  button.addEventListener('click', async () => {
    const url = homepage + (inDialog ? location.hash : '');
    try {
      await navigator.clipboard.writeText(url);
      notice.textContent = inDialog ? '已复制项目链接' : '已复制作品集链接';
      clearTimeout(timer);
      timer = setTimeout(() => { notice.textContent = ''; }, 2100);
    } catch {
      window.prompt('请复制下方链接', url);
    }
  });
}

const cat = document.querySelector('.cat');
cat.hidden = false;
let heartTimer;
cat.addEventListener('click', () => {
  cat.classList.add('happy');
  clearTimeout(heartTimer);
  heartTimer = setTimeout(() => cat.classList.remove('happy'), 1300);
});
