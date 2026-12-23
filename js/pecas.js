// Comportamento comum: cabeçalho sobre a foto, e tiras de fotos que correm com o mouse.
const topo = document.querySelector('.topo'), palco = document.querySelector('[data-palco]');
if (palco) { const v = () => topo.classList.toggle('sobre', palco.getBoundingClientRect().bottom > 90); v(); addEventListener('scroll', v, { passive: true }); addEventListener('resize', v); }
for (const t of document.querySelectorAll('.corre')) {
  let de = null, anda = false; t.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && !e.button) { de = [e.clientX, t.scrollLeft]; anda = false; } });
  addEventListener('pointermove', e => { if (!de) return; const x = e.clientX - de[0]; if (Math.abs(x) > 5) { anda = true; t.classList.add('puxa'); } if (anda) t.scrollLeft = de[1] - x; }); addEventListener('pointerup', () => { de = null; t.classList.remove('puxa'); });
  t.addEventListener('dragstart', e => e.preventDefault()); t.addEventListener('click', e => { if (anda) { e.preventDefault(); e.stopPropagation(); anda = false; } }, true);
  const b = (cl, nome, s) => { const x = document.createElement('button'); x.type = 'button'; x.className = cl; x.setAttribute('aria-label', nome); x.addEventListener('click', () => t.scrollBy({ left: s * t.clientWidth * .7, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })); return x; };
  const m = document.createElement('div'), l = b('volta', 'Fotos anteriores', -1), r = b('vai', 'Próximas fotos', 1); m.className = 'corre-bt'; m.append(l, r); t.after(m);
  const ve = () => { l.disabled = t.scrollLeft < 4; r.disabled = t.scrollLeft > t.scrollWidth - t.clientWidth - 4; m.hidden = l.disabled && r.disabled; }; t.addEventListener('scroll', ve, { passive: true }); new ResizeObserver(ve).observe(t); ve();
}
