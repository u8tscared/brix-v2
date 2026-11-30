/* Départements : un parcours au défilement. À gauche, le fil des huit départements suit la
   lecture (celui à l'écran s'allume, le trait se remplit). À droite, chaque département
   déroule tout son détail : sa fonction phare, puis toutes ses fonctions, avec l'offre. */
import { gsap, ScrollTrigger, reduce, $, $$, ic, scrollToEl } from '../core.js';
import { DEPARTMENTS, PLANS } from '../../data/departments.js';
import bmark from '../../../partials/brix-b.svg?raw';

const TAG = { new: ['new', 'Nouveau'], only: ['only', 'Exclusif Brix'], soon: ['soon', 'Bientôt'] };
const ORDER = ['start', 'pro', 'equipe', 'entreprise'];
const minPlan = (d) => PLANS[ORDER[Math.min(...d.features.map((f) => ORDER.indexOf(f.plan)))]];
const two = (n) => String(n).padStart(2, '0');
// le département de l'assistant porte le logo Brix, pas d'étincelles
export const depIcon = (d, cls = '') => (d.id === 'bob' ? `<span class="b-logo ${cls}" aria-hidden="true">${bmark}</span>` : ic(d.icon, cls));

const row = (f) => `
  <li class="jf">
    <span class="jf-ic">${ic(f.icon)}</span>
    <div class="jf-tx"><b>${f.name}${f.tag ? ` <span class="badge ${TAG[f.tag][0]}">${TAG[f.tag][1]}</span>` : ''}</b><span>${f.desc}</span></div>
    <span class="jf-plan p-${f.plan}">${PLANS[f.plan]}</span>
  </li>`;

export function deptHTML(d, i, { link = true, limit = 0 } = {}) {
  const hero = d.features.find((f) => f.tag === 'only') || d.features.find((f) => f.tag === 'new') || d.features[0];
  const rest = d.features.filter((f) => f !== hero);
  const only = d.features.filter((f) => f.tag === 'only').length;
  return `
  <article class="jd" id="dep-${d.id}" data-dep="${d.id}" style="--dc:${d.color}" aria-labelledby="jd-t-${d.id}">
    <header class="jd-h">
      <div class="jd-k"><span class="jd-n mono">${two(i + 1)}<i>/${two(DEPARTMENTS.length)}</i></span><span class="jd-chip"><span class="jd-dot">${depIcon(d)}</span>${d.name}</span></div>
      <h3 id="jd-t-${d.id}">${d.title} <em>${d.accent}</em></h3>
      <p>${d.pitch}</p>
      <ul class="jd-meta">
        <li>${ic('layers')}<b class="mono">${d.features.length}</b> fonctions</li>
        <li>${ic('check')}Dès Brix ${minPlan(d)}</li>
        ${only ? `<li class="only">${only} exclusivité${only > 1 ? 's' : ''} Brix</li>` : ''}
      </ul>
    </header>
    <div class="jd-spot">
      <span class="jd-ghost" aria-hidden="true">${ic(hero.icon)}</span>
      <span class="jd-spot-ic">${ic(hero.icon)}</span>
      <div><span class="jd-spot-k mono">La fonction phare</span><h4>${hero.name}${hero.tag ? ` <span class="badge ${TAG[hero.tag][0]}">${TAG[hero.tag][1]}</span>` : ''}</h4><p>${hero.desc}</p></div>
      <span class="jf-plan p-${hero.plan}">${PLANS[hero.plan]}</span>
    </div>
    <ul class="jd-list${limit && rest.length > limit ? ' cut' : ''}" style="--lim:${limit}">${rest.map(row).join('')}</ul>
    ${limit && rest.length > limit ? `<button type="button" class="btn line jd-more" data-more>Voir les ${rest.length - limit} autres fonctions ${ic('chevron-down')}</button>` : ''}
    ${link ? `<a class="link jd-link" href="fonctionnalites.html#${d.id}">Tout le détail de ${d.name} ${ic('arrow-right')}</a>` : ''}
  </article>`;
}

export function initDepts() {
  const rail = $('[data-jr-rail]'), list = $('[data-jr-list]');
  if (!rail || !list) return;
  const small = matchMedia('(max-width: 720px)').matches;
  list.innerHTML = DEPARTMENTS.map((d, i) => deptHTML(d, i, { limit: small ? 4 : 0 })).join('');
  rail.innerHTML = `<span class="jr-line" aria-hidden="true"><i></i></span>${DEPARTMENTS.map((d, i) => `<a href="#dep-${d.id}" data-id="${d.id}" style="--dc:${d.color}"><span class="jr-n mono">${two(i + 1)}</span><span class="jr-dot">${depIcon(d)}</span><span class="jr-t">${d.name}</span></a>`).join('')}`;
  const links = $$('a', rail), blocks = $$('.jd', list), fill = $('.jr-line i', rail);
  let cur = -1;

  function setActive(i) {
    if (i === cur || i < 0) return;
    cur = i;
    links.forEach((a, k) => { a.classList.toggle('on', k === i); a.classList.toggle('done', k < i); if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    blocks.forEach((b, k) => b.classList.toggle('on', k === i));
    // barre horizontale (tablette, téléphone) : l'onglet actif reste visible
    const a = links[i];
    if (rail.scrollWidth > rail.clientWidth + 4) rail.scrollTo({ left: a.offsetLeft - rail.clientWidth / 2 + a.offsetWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
  }

  // le département « à l'écran » est celui qui traverse le tiers haut de la fenêtre
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) setActive(blocks.indexOf(e.target)); });
  }, { rootMargin: '-34% 0px -58% 0px' });
  blocks.forEach((b) => io.observe(b));
  setActive(0);

  // le trait du fil se remplit avec la progression dans la liste
  if (fill) {
    if (reduce) fill.style.transform = 'scaleY(1)';
    else gsap.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: list, start: 'top 45%', end: 'bottom 55%', scrub: 0.5 } });
  }

  const go = (id) => { const b = blocks.find((x) => x.dataset.dep === id); if (b) scrollToEl(b); };
  rail.addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); e.stopPropagation(); go(a.dataset.id); history.replaceState(null, '', `#dep-${a.dataset.id}`); });
  document.addEventListener('dept:select', (e) => go(e.detail));

  list.addEventListener('click', (e) => {
    const m = e.target.closest('[data-more]');
    if (!m) return;
    const ul = m.previousElementSibling;
    ul.classList.remove('cut');
    m.remove();
    ScrollTrigger.refresh();
  });

  // entrée de chaque département : l'en-tête, la fonction phare, puis les lignes
  if (!reduce) {
    blocks.forEach((b) => {
      const parts = [...$('.jd-h', b).children, $('.jd-spot', b)];
      const rows = $$('.jf', b).filter((r) => r.offsetParent);
      gsap.set([...parts, ...rows], { opacity: 0, y: 22 });
      ScrollTrigger.create({
        trigger: b, start: 'top 82%', once: true,
        onEnter: () => {
          gsap.to(parts, { opacity: 1, y: 0, duration: 0.9, stagger: 0.06, ease: 'expo.out', clearProps: 'transform' });
          gsap.to(rows, { opacity: 1, y: 0, duration: 0.8, stagger: 0.035, delay: 0.18, ease: 'expo.out', clearProps: 'transform' });
        },
      });
    });
  }
}
