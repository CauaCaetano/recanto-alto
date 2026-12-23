import { loja, servidor, el, reais, soFone, foneOk } from './comum.js'; import { agenda, livre, total, noites, soma, semana, dataBr, meses, outroMes, ocupada, umMes, repinta, semanas, legenda } from './agenda.js'; import { pixCodigo, qr } from './pix.js';
const a = document.getElementById('agenda'), completo = a.dataset.modo === 'completo', fixo = a.dataset.chale, A = await agenda(), u = new URLSearchParams(location.search), d = { nome: '', telefone: '', recado: '' };
let erro = '', ocupado = false, chale = fixo || u.get('chale'), sel = { de: '', ate: '' }, mes = '', aviso = '', sugerida = null;
const q = () => A.quartos.find(x => x.slug === chale), dia = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !isNaN(Date.parse(s)) ? s : '', curta = x => dataBr(x, { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '');
/** Primeiro fim de semana livre, de sexta a domingo. */
function proximo(k) { let s = soma(A.hoje, (5 - semana(A.hoje) + 7) % 7); for (let i = 0; i < 52; i++, s = soma(s, 7)) if (livre(k, s, soma(s, Math.max(2, A.minimo)))) return { de: s, ate: soma(s, Math.max(2, A.minimo)) }; return { de: '', ate: '' }; }
function motivo(s) { if (!s.de || !s.ate) return 'Escolha a chegada e a saída.'; if (s.de < A.hoje || s.ate <= s.de) return 'A saída precisa ser depois da chegada.'; if (noites(s.de, s.ate) > 30) return 'Pelo site, a estadia vai até 30 noites.'; if (noites(s.de, s.ate) < A.minimo) return `A estadia mínima é de ${A.minimo} noites.`; if (!livre(q(), s.de, s.ate)) return 'Tem noite ocupada nessas datas. Escolha outras no calendário.'; return ''; }
function escolhe(x) { erro = ''; aviso = '';
  if (!sel.de || sel.ate || x <= sel.de) { if (ocupada(q(), x)) return; sel = { de: x, ate: '' }; aviso = 'Agora escolha o dia da saída.'; }
  else if (!livre(q(), sel.de, x)) { sel = { de: x, ate: '' }; aviso = 'Havia noite ocupada no meio. Comecei de novo por este dia.'; }
  else if (noites(sel.de, x) > 30) aviso = 'Pelo site, a estadia vai até 30 noites. Escolha uma saída mais perto.';
  else if (noites(sel.de, x) < A.minimo) { aviso = `A estadia mínima é de ${A.minimo} noites.`; }
  else sel.ate = x;
  tela(x);
}
const campo = (n, r, x = {}) => { const i = el(x.area ? 'textarea' : 'input', { name: n, maxlength: 80, ...x, area: null, oninput: e => { d[n] = e.target.value; erro = ''; const z = a.querySelector('.erro'); if (z) z.textContent = ''; } }); i.value = d[n]; return el('label', {}, r, i); };
const lin = (k, v) => el('div', {}, el('dt', {}, k), el('dd', {}, v));
const pequena = matchMedia('(max-width: 860px)'); let folha = null;
/** Próximos fins de semana livres, para escolher com um toque. */
function fins(k, n) { const r = [], t = Math.max(2, A.minimo); let s = soma(A.hoje, (5 - semana(A.hoje) + 7) % 7); for (let i = 0; i < 30 && r.length < n; i++, s = soma(s, 7)) if (livre(k, s, soma(s, t))) r.push({ de: s, ate: soma(s, t) }); return r; }
const curto = s => { const [a, b] = [s.de, s.ate].map(x => dataBr(x, { day: 'numeric', month: 'short' }).replace(/\./g, '')); return s.de.slice(0, 7) === s.ate.slice(0, 7) ? `${+s.de.slice(8)} a ${b.replace(' de ', ' ')}` : `${a} a ${b}`.replaceAll(' de ', ' '); };
const atalhos = f => el('div', { class: 'atalhos', role: 'group', 'aria-label': 'Fins de semana livres' }, fins(q(), 5).map(s => el('button', { type: 'button', 'aria-pressed': String(sel.de === s.de && sel.ate === s.ate), 'data-de': s.de, 'data-ate': s.ate, onclick: () => { sel = s; aviso = ''; erro = ''; mes = s.de.slice(0, 7); tela(); f?.(s); } }, curto(s))));
/** No celular, o calendário abre em folha: os meses rolam com o dedo e a conta fica sempre embaixo. */
function abreFolha(qual) {
  if (folha) return; const antes = { ...sel }; let valeu = false; if (qual === 'ate' && sel.de) sel = { de: sel.de, ate: '' }; else if (qual === 'de') sel = { de: '', ate: '' }; aviso = '';
  const x = () => ({ q: q(), sel, hoje: A.hoje, escolhe }), ini = A.hoje.slice(0, 7), lista = el('div', { class: 'folha-meses' }, Array.from({ length: 12 }, (_, i) => umMes(ini, i, x(), false))), rola = s => lista.querySelector(`[data-dia="${s}"]`)?.closest('.mes').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  const de = el('b', {}), ate = el('b', {}), cde = el('button', { type: 'button', onclick: () => { sel = { de: '', ate: '' }; aviso = ''; tela(); } }, el('span', {}, 'Chegada'), de), cate = el('button', { type: 'button', onclick: () => { if (sel.de) { sel = { de: sel.de, ate: '' }; aviso = ''; tela(); } } }, el('span', {}, 'Saída'), ate), txt = el('p', { class: 'folha-conta', role: 'status' }), pronto = el('button', { type: 'button', class: 'bt', onclick: () => { valeu = true; f.close(); } }, 'Usar estas datas'), chips = el('div', {});
  const f = el('dialog', { class: 'folha', 'aria-label': 'Escolher as noites' }, el('div', { class: 'folha-topo' }, el('h2', {}, 'Quando vocês vêm?'), el('button', { type: 'button', class: 'folha-fecha', 'aria-label': 'Fechar', onclick: () => f.close() })), el('div', { class: 'folha-datas' }, cde, cate), chips, el('div', { class: 'dias folha-sem' }, semanas()), lista, el('div', { class: 'folha-pe' }, txt, pronto));
  folha = () => { repinta(lista, x()); de.textContent = sel.de ? curta(sel.de) : 'Escolha o dia'; ate.textContent = sel.ate ? curta(sel.ate) : sel.de ? 'Escolha o dia' : '-'; cde.classList.toggle('vez', !sel.de); cate.classList.toggle('vez', !!sel.de && !sel.ate); const c = conta(sel); txt.replaceChildren(...(c ? [el('b', {}, reais(total(q(), sel.de, sel.ate))), el('span', {}, `${noites(sel.de, sel.ate)} noites`)] : [el('span', {}, aviso || (sel.de ? 'Toque no dia da saída.' : 'Toque no dia da chegada.'))])); pronto.disabled = !c; chips.replaceChildren(atalhos(s => rola(s.de))); };
  f.addEventListener('click', e => { if (e.target === f) f.close(); }); f.addEventListener('close', () => { folha = null; f.remove(); document.documentElement.classList.remove('parada'); if (!valeu && !sel.ate) sel = antes; aviso = ''; if (sel.de) mes = sel.de.slice(0, 7); tela(); });
  document.body.append(f); document.documentElement.classList.add('parada'); f.showModal(); folha(); const v = sel.de || antes.de; if (v) lista.scrollTop = lista.querySelector(`[data-dia="${v}"]`).closest('.mes').offsetTop - lista.offsetTop;
}
const barra = document.getElementById('barra'), tab = barra?.querySelector('.tabela'); let antes = null;
const conta = s => s.de && s.ate && !motivo(s) ? `${noites(s.de, s.ate)} noites, total de ${reais(total(q(), s.de, s.ate))}` : '';
const mudaMes = n => { const onde = tab && !tab.hidden ? tab : a; mes = outroMes(mes, n); tela(); onde.querySelectorAll('.troca-mes button')[n < 0 ? 0 : 1]?.focus({ preventScroll: true }); };
/** Tabela de datas que abre nos campos de chegada e saída, com a conta na hora. */
function abre(qual) {
  if (pequena.matches) return abreFolha(qual);
  if (tab.hidden) { antes = { ...sel }; if (sel.de) mes = sel.de.slice(0, 7); }
  if (qual === 'ate' && sel.de) { sel = { de: sel.de, ate: '' }; aviso = 'Escolha o dia da saída.'; } else { sel = { de: '', ate: '' }; aviso = 'Escolha o dia da chegada.'; }
  tab.hidden = false; tela(); tab.querySelector('[data-dia]:not(:disabled)')?.focus({ preventScroll: true });
  const r = tab.getBoundingClientRect(); if (r.bottom > innerHeight) scrollBy({ top: Math.min(r.bottom - innerHeight + 16, barra.getBoundingClientRect().top - 90), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
function guarda() { if (!tab || tab.hidden) return; tab.hidden = true; if (!sel.ate && antes?.ate && livre(q(), antes.de, antes.ate)) sel = antes; aviso = ''; tela(); }
function pinta() {
  if (!barra) return; barra.de.value = sel.ate ? sel.de : ''; barra.ate.value = sel.ate; barra.chale.value = chale;
  for (const b of barra.querySelectorAll('.data')) { const p = b.dataset.p; b.textContent = sel[p] ? curta(sel[p]).replace(' de ', ' ') : 'Escolher'; b.classList.toggle('vez', !tab.hidden && (p === 'de' ? !sel.de : !!sel.de && !sel.ate)); b.setAttribute('aria-expanded', String(!tab.hidden)); }
  barra.querySelector('.conta').textContent = conta(sel) || (tab.hidden ? aviso : ''); if (tab.hidden) return tab.replaceChildren();
  tab.replaceChildren(meses({ q: q(), sel, mes, hoje: A.hoje, escolhe, muda: mudaMes }), el('div', { class: 'tabela-pe' }, el('p', { class: 'dica', role: 'status' }, conta(sel) || aviso), el('button', { type: 'button', class: 'bt claro', onclick: () => { guarda(); barra.querySelector('.data').focus({ preventScroll: true }); } }, sel.ate ? 'Pronto' : 'Fechar')));
}
/** Com a chegada marcada, passar por um dia já mostra o período e o valor. */
function espia(e) {
  const b = e.target.closest?.('[data-dia]'); if (!b || b.disabled || !sel.de || sel.ate) return; const x = b.dataset.dia, raiz = e.currentTarget;
  const s = { de: sel.de, ate: x }, vale = x > sel.de && livre(q(), sel.de, x); raiz.querySelectorAll('[data-dia]').forEach(k => k.classList.toggle('dentro', k.dataset.dia === sel.de || (vale && k.dataset.dia > sel.de && k.dataset.dia <= x)));
  const p = raiz.querySelector('.dica'); if (p) p.textContent = (vale && conta(s)) || aviso;
}
function tela(foco) {
  const k = q(), pronto = sel.de && sel.ate && !motivo(sel), t = pronto ? total(k, sel.de, sel.ate) : 0, sinal = Math.round(t * A.sinal / 100);
  const troca = !fixo && el('fieldset', { class: 'qual' }, el('legend', {}, 'Chalé'), A.quartos.map(x => el('label', {}, el('input', { type: 'radio', name: 'chale', value: x.slug, checked: x.slug === chale, onchange: () => { chale = x.slug; erro = ''; aviso = ''; if (sel.ate && !livre(q(), sel.de, sel.ate)) { sel = { de: '', ate: '' }; aviso = `Essas noites estão ocupadas no ${x.nome.replace(/^Chalé (?=\D)/, '')}. Escolha outras.`; } tela(); a.querySelector(`[value=${x.slug}]`)?.focus(); } }), el('span', {}, x.nome.replace(/^Chalé (?=\D)/, '')))));
  const resumo = el(completo ? 'form' : 'aside', { class: 'resumo', novalidate: completo, onsubmit: completo && fecha, 'aria-label': 'Resumo da reserva' }, el('h3', {}, k.nome),
    el('dl', {}, lin('Chegada', sel.de ? curta(sel.de) : 'Escolha no calendário'), lin('Saída', sel.ate ? curta(sel.ate) : sel.de ? 'Escolha no calendário' : '-'), pronto && lin(noites(sel.de, sel.ate) + (noites(sel.de, sel.ate) > 1 ? ' noites' : ' noite'), reais(t))),
    pronto && el('p', { class: 'total' }, 'Total', el('b', {}, reais(t))), pronto && el('p', { class: 'sinal' }, `Sinal de ${A.sinal}% no Pix agora: ${reais(sinal)}. O restante você acerta com a casa.`), el('p', { class: 'dica', role: 'status' }, aviso),
    completo ? [campo('nome', 'Nome completo', { autocomplete: 'name' }), campo('telefone', 'WhatsApp com DDD', { type: 'tel', autocomplete: 'tel-national', maxlength: 16 }), campo('recado', 'Recado para a casa (se quiser)', { area: true, rows: 2, maxlength: 400 }), el('p', { class: 'erro', role: 'alert' }, erro), el('button', { class: 'bt', disabled: ocupado }, ocupado ? 'Reservando...' : 'Reservar com Pix')]
      : [el('a', { class: 'bt', href: `${loja.base}reservar/?chale=${chale}${sel.ate ? `&de=${sel.de}&ate=${sel.ate}` : ''}` }, 'Continuar reserva')]);
  const campos = el('div', { class: 'cal-cel' }, el('div', { class: 'folha-datas' }, ['de', 'ate'].map(p => el('button', { type: 'button', onclick: () => abreFolha(p) }, el('span', {}, p === 'de' ? 'Chegada' : 'Saída'), el('b', {}, sel[p] ? curta(sel[p]) : 'Escolher')))), el('p', { class: 'rotulo' }, 'Próximos fins de semana livres'), atalhos(), el('button', { type: 'button', class: 'bt claro', onclick: () => abreFolha('') }, 'Ver o calendário inteiro'));
  a.replaceChildren(el('div', { class: 'cal' }, troca, atalhos(), meses({ q: k, sel, mes, hoje: A.hoje, escolhe, muda: mudaMes }), campos), resumo); pinta(); folha?.(); fixa?.();
  if (foco && !folha) (tab && !tab.hidden ? tab : a).querySelector(`[data-dia="${foco}"]`)?.focus({ preventScroll: true });
}
async function fecha(e) {
  e.preventDefault(); if (ocupado) return; const falha = (n, t) => { erro = t; tela(); a.querySelector(n)?.focus(); }, m = motivo(sel);
  if (m) return falha('[data-dia]:not(:disabled)', m); if (d.nome.trim().length < 2) return falha('[name=nome]', 'Escreva seu nome.'); if (!foneOk(d.telefone)) return falha('[name=telefone]', 'Confira o WhatsApp: DDD e número.');
  const t = total(q(), sel.de, sel.ate), quando = `${q().nome}, de ${dataBr(sel.de)} a ${dataBr(sel.ate)}`; if (A.exemplo) return pago({ numero: 0, total_centavos: t, sinal_centavos: Math.round(t * A.sinal / 100) }, quando);
  ocupado = true; erro = ''; tela(); const r = await servidor('sites_chale_reservar', { p_loja: loja.loja, p_dados: { ...d, telefone: soFone(d.telefone), chale, chegada: sel.de, saida: sel.ate } }); ocupado = false;
  if (!r.ok) { if (r.ocupado) { const n = await agenda(); if (n.ok) Object.assign(A, n); sel = { de: '', ate: '' }; } erro = r.erro; return tela(); } pago(r, quando);
}
function pago(r, quando) {
  const cod = r.pix ? pixCodigo(r.pix, r.sinal_centavos, 'RESERVA' + r.numero) : 'DEMONSTRACAO SEM VALOR', av = el('p', { role: 'status' }), t = document.getElementById('tit-r'); t.textContent = r.pix ? `Reserva ${r.numero} feita` : 'É assim que o hóspede paga';
  const area = el('textarea', { readonly: true, rows: 3, 'aria-label': 'Código Pix copia e cola' }, cod);
  a.className = 'pago'; a.replaceChildren(qr(cod), el('div', {}, el('p', { class: 'preco grande' }, reais(r.sinal_centavos), el('small', {}, `sinal de ${reais(r.total_centavos)}`)), el('p', {}, quando + '.'), r.pix ? [area, el('button', { class: 'bt', type: 'button', onclick: async () => { try { await navigator.clipboard.writeText(cod); av.textContent = 'Código copiado. Cole no aplicativo do banco.'; } catch { area.select(); av.textContent = 'Copie o código selecionado.'; } } }, 'Copiar código Pix'), av, el('p', {}, 'As noites ficam guardadas por 24 horas. A casa confere o sinal e confirma no seu WhatsApp.'), el('a', { class: 'bt claro', target: '_blank', rel: 'noopener', href: `https://wa.me/${loja.zap}?text=${encodeURIComponent(`Olá! Fiz a reserva ${r.numero} no site: ${quando}. Paguei o sinal de ${reais(r.sinal_centavos)}.`)}` }, 'Já paguei, avisar a casa')]
    : [el('p', {}, 'Demonstração: nenhuma reserva foi feita e este código não cobra nada. No site no ar, aqui entra o Pix da casa, já com o valor do sinal.'), el('a', { class: 'bt', href: document.body.dataset.painel || '../painel/' }, 'Ver a área da casa')]));
  t.focus(); scrollTo(0, 0);
}
/** Barra fixa do celular: preço e botão sempre à mão, menos quando a reserva já está na tela. */
let fixa = null;
function poeFixa() { if (completo) return; const v = el('p', {}), b = el('button', { type: 'button', class: 'bt', onclick: () => { if (sel.ate) location.href = `${loja.base}reservar/?chale=${chale}&de=${sel.de}&ate=${sel.ate}`; else abreFolha('de'); } }, 'Reservar'), datas = el('button', { type: 'button', class: 'fixa-datas', onclick: () => abreFolha('') }, v), f = el('div', { class: 'fixa', hidden: true }, datas, b);
  fixa = () => { v.replaceChildren(...(sel.ate ? [el('b', {}, reais(total(q(), sel.de, sel.ate))), el('span', {}, curto(sel))] : [el('b', {}, reais(q().preco)), el('span', {}, 'por noite')])); }; document.body.append(f); fixa(); const perto = new Set(), o = new IntersectionObserver(es => { for (const e of es) e.isIntersecting ? perto.add(e.target) : perto.delete(e.target); f.hidden = perto.size > 0; }); [barra, a, document.querySelector('.rodape'), !barra && document.querySelector('.chale-topo')].filter(Boolean).forEach(x => o.observe(x)); }
const fechada = completo && A.vende === false;
if (!A.ok || !A.quartos.length || fechada) a.replaceChildren(el('p', {}, A.erro || (fechada ? 'A reserva pelo site ainda não está aberta. Combine as datas direto com a casa.' : 'A agenda ainda não está aberta.')), el('a', { class: 'bt', href: `https://wa.me/${loja.zap}` }, 'Perguntar no WhatsApp'));
else {
  if (!q()) chale = A.quartos[0].slug; const p = { de: dia(u.get('de')), ate: dia(u.get('ate')) };
  if (p.de && p.ate) { const m = motivo(p); m ? aviso = m : sel = p; } else sel = sugerida = proximo(q());
  mes = (sel.de || (p.de >= A.hoje ? p.de : A.hoje)).slice(0, 7); tela();
  poeFixa(); a.addEventListener('mouseover', espia);
  if (barra) {
    tab.addEventListener('mouseover', espia); barra.querySelectorAll('.data').forEach(b => b.addEventListener('click', () => abre(b.dataset.p)));
    barra.chale.addEventListener('change', () => { chale = barra.chale.value; aviso = ''; if (sel.ate && !livre(q(), sel.de, sel.ate)) { if (sel === sugerida) { sel = sugerida = proximo(q()); if (sel.de) mes = sel.de.slice(0, 7); } else { sel = { de: '', ate: '' }; aviso = `Essas noites estão ocupadas no ${q().nome.replace(/^Chalé (?=\D)/, '')}. Escolha outras.`; } } tela(); });
    barra.addEventListener('submit', e => { if (!sel.ate) { e.preventDefault(); abre(sel.de ? 'ate' : 'de'); } });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !tab.hidden) { guarda(); barra.querySelector('.data').focus({ preventScroll: true }); } });
    // Dentro da agenda, espera o clique terminar: redesenhar antes trocaria o botão embaixo do dedo.
    addEventListener('pointerdown', e => { if (!barra.contains(e.target) && !a.contains(e.target) && !folha) guarda(); });
    a.addEventListener('click', () => { if (!tab.hidden) { tab.hidden = true; pinta(); } }, true);
  }
}
