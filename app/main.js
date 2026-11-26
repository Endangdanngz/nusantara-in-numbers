// Router for Nusantara in Numbers: hash routes (#/, #/populasi, ...) render views into #app.
import { VIEWS } from './views.js';

const app = document.getElementById('app');

function route() {
  const hash = window.location.hash || '#/';
  const path = hash.slice(1).split('?')[0] || '/';
  const render = VIEWS[path] ?? VIEWS['/'];
  app.replaceChildren(render());
  document.querySelectorAll('[data-nav]').forEach((a) => {
    const target = a.getAttribute('href').slice(1) || '/';
    a.classList.toggle('active', target === path);
  });
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
