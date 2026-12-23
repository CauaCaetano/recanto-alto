// Toda foto da página abre grande. Dentro dela: setas, dedo para o lado, toque para ampliar. Sem JS, o link leva para a foto.
import { el } from './comum.js';
const grande = i => i.getAttribute('src').replace(/-p\.webp$/, '.webp'), livre = e => !e.target.closest('a,button,input,select,textarea,form,nav,summary');
const lista = [...document.querySelectorAll('a[data-foto],.festa-f img,.cheia>img,.entra-foto img,.dia-fotos img')].map(x => x.matches('a') ? { de: x, src: x.href, alt: x.querySelector('img').alt } : { de: x, src: grande(x), alt: x.alt });
if (lista.length) {
  let n = 0, volta = null, x0 = null, arrastou = false;
  const im = el('img', { alt: '', draggable: 'false' }), leg = el('p', {}), conta = el('span', {}), palco = el('div', { class: 'lupa-foto' }, im);
  const b = (cl, nome, f) => el('button', { type: 'button', class: cl, 'aria-label': nome, onclick: f }), zoom = b('lupa-mais', 'Ampliar a foto', () => amplia(!d.classList.contains('perto')));
  const d = el('dialog', { class: 'lupa', 'aria-label': 'Foto grande' }, palco, el('div', { class: 'lupa-topo' }, conta, zoom, b('lupa-x', 'Fechar', () => d.close())), b('lupa-a', 'Foto anterior', () => vai(-1)), b('lupa-p', 'Próxima foto', () => vai(1)), leg);
  const amplia = (sim, px = .5, py = .5) => { if (sim) { const r = im.naturalWidth / im.naturalHeight, w = Math.min(palco.clientWidth, palco.clientHeight * r), W = Math.max(w * 1.9, palco.clientHeight * r); im.style.width = W + 'px'; im.style.height = W / r + 'px'; } else im.removeAttribute('style'); d.classList.toggle('perto', sim); zoom.setAttribute('aria-label', sim ? 'Diminuir a foto' : 'Ampliar a foto'); if (sim) palco.scrollTo(im.offsetWidth * px - palco.clientWidth / 2, im.offsetHeight * py - palco.clientHeight / 2); };
  const mostra = () => { amplia(false); const f = lista[n]; im.src = f.src; im.alt = f.alt; leg.textContent = f.alt; conta.textContent = `${n + 1} de ${lista.length}`; }, vai = k => { n = (n + k + lista.length) % lista.length; mostra(); };
  const abre = (i, de) => { n = i; volta = de; mostra(); d.showModal(); };
  document.body.append(d);
  lista.forEach((f, i) => { if (f.de.matches('a')) f.de.addEventListener('click', e => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); abre(i, f.de); }); });
  for (const c of document.querySelectorAll('.festa-f,.cheia,.entra')) { const i = lista.findIndex(f => c.contains(f.de)); if (i < 0) continue; const v = b('ver', 'Ver a foto grande', () => abre(i, v)); c.append(v); c.classList.add('abre-foto'); c.addEventListener('click', e => { if (livre(e)) abre(i, v); }); }
  const dia = document.querySelector('.dia-palco'); if (dia) { dia.classList.add('abre-foto'); dia.addEventListener('click', e => { if (!livre(e)) return; const k = Math.max(0, [...dia.querySelectorAll('.trilha button')].findIndex(x => x.hasAttribute('aria-current'))); abre(lista.findIndex(f => f.de === dia.querySelectorAll('.dia-fotos img')[k]), null); }); }
  d.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') vai(-1); if (e.key === 'ArrowRight') vai(1); }); d.addEventListener('close', () => { im.removeAttribute('src'); volta?.focus({ preventScroll: true }); });
  palco.addEventListener('pointerdown', e => { x0 = e.isPrimary ? e.clientX : null; arrastou = false; });
  palco.addEventListener('pointerup', e => { if (x0 !== null && !d.classList.contains('perto') && (visualViewport?.scale || 1) < 1.05 && Math.abs(e.clientX - x0) > 45) { arrastou = true; vai(e.clientX < x0 ? 1 : -1); } x0 = null; }); palco.addEventListener('pointercancel', () => { x0 = null; });
  palco.addEventListener('click', e => { if (arrastou) { arrastou = false; return; } if (e.target !== im) return d.classList.contains('perto') ? amplia(false) : d.close(); const r = im.getBoundingClientRect(); amplia(!d.classList.contains('perto'), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
}
