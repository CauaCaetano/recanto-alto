// Abre as fotos em tela cheia. Sem JS, o link leva para a foto.
import { el } from './comum.js';
const fotos = [...document.querySelectorAll('a[data-foto]')];
if (fotos.length) {
  let n = 0, x0 = null; const im = el('img', { alt: '' }), leg = el('p', {}), d = el('dialog', { class: 'lupa', 'aria-label': 'Foto ampliada' }, im, el('div', { class: 'lupa-pe' }, el('button', { type: 'button', onclick: () => vai(-1) }, 'Anterior'), leg, el('button', { type: 'button', onclick: () => vai(1) }, 'Próxima'), el('button', { type: 'button', onclick: () => d.close() }, 'Fechar')));
  const mostra = () => { const f = fotos[n], a = f.querySelector('img').alt; im.src = f.href; im.alt = a; leg.textContent = a; }, vai = k => { n = (n + k + fotos.length) % fotos.length; mostra(); };
  document.body.append(d); fotos.forEach((f, i) => f.addEventListener('click', e => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); n = i; mostra(); d.showModal(); }));
  d.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') vai(-1); if (e.key === 'ArrowRight') vai(1); }); d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.addEventListener('close', () => fotos[n].focus({ preventScroll: true }));
  im.addEventListener('pointerdown', e => { x0 = e.clientX; }); im.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 45) vai(e.clientX < x0 ? 1 : -1); x0 = null; });
}
