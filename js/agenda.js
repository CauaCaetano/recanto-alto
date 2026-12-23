import { loja, el, proposta } from './comum.js'; import { EXEMPLO } from './exemplo.js';
export const soma = (d, n) => new Date(Date.parse(d + 'T00:00Z') + n * 864e5).toISOString().slice(0, 10);
export const noites = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
export const semana = d => new Date(d + 'T00:00Z').getUTCDay();
export const dataBr = (d, o = { day: 'numeric', month: 'long' }) => new Date(d + 'T00:00Z').toLocaleDateString('pt-BR', { timeZone: 'UTC', ...o });
export const hojeSP = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
/** Dias ocupados de mentira, só na proposta: alguns fins de semana e meios de semana a partir de hoje. */
export function exemplo() {
  const hoje = hojeSP(), sexta = soma(hoje, (5 - semana(hoje) + 7) % 7), f = (s, a = 0, n = 2) => [soma(sexta, s * 7 + a), soma(sexta, s * 7 + a + n)];
  const o = { 0: [f(0), f(1, 0, 3), f(2), f(4), f(5, 4), f(7), f(10, 0, 3)], 1: [f(0, 0, 3), f(1), f(3), f(3, 4), f(6), f(8)] };
  return { ok: true, exemplo: true, vende: true, hoje, ...EXEMPLO, quartos: EXEMPLO.quartos.map((q, i) => ({ ...q, ocupado: o[i] || [] })) };
}
export async function agenda() {
  if (proposta) return exemplo();
  try { const r = await fetch(`${loja.api}/functions/v1/sites-agenda`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ loja: loja.loja }) }); return await r.json(); } catch { return { ok: false, erro: 'Sem conexão. Confira a internet e tente de novo.' }; }
}
export const ocupada = (q, d) => q.ocupado.some(([a, b]) => d >= a && d < b);
export const livre = (q, a, b) => !q.ocupado.some(([x, y]) => x < b && y > a);
export const total = (q, a, b) => { let t = 0; for (let d = a; d < b; d = soma(d, 1)) t += [5, 6].includes(semana(d)) ? q.preco_fds : q.preco; return t; };
/** Como o dia aparece agora. */
function estado(d, { q, sel, hoje }) { const oc = ocupada(q, d), saida = !!sel.de && !sel.ate && d > sel.de && livre(q, sel.de, d), passou = d < hoje, morto = passou || (oc && !saida), dentro = !!sel.de && (d === sel.de || (!!sel.ate && d > sel.de && d <= sel.ate));
  return { morto, dentro, classe: [morto && (passou ? 'passou' : 'ocupado'), dentro && 'dentro', d === sel.de && 'ponta', d === sel.de && sel.ate && 'de', d === sel.ate && 'ponta ate'].filter(Boolean).join(' '), texto: `${dataBr(d)}, ${passou ? 'já passou' : oc ? (saida ? 'só saída' : 'ocupado') : 'livre'}` }; }
/** Repinta sem redesenhar: a rolagem e o foco ficam onde estão. */
export function repinta(raiz, x) { for (const b of raiz.querySelectorAll('[data-dia]')) { const e = estado(b.dataset.dia, x); b.className = e.classe; b.disabled = e.morto; b.setAttribute('aria-pressed', String(e.dentro)); b.setAttribute('aria-label', e.texto); } }
export const semanas = () => ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(x => el('span', { class: 'sem', 'aria-hidden': 'true' }, x));
/** Um mês. */
export function umMes(mes, n, { q, sel, hoje, escolhe }, cabeca = true) {
  const [a, m] = mes.split('-').map(Number), ini = new Date(Date.UTC(a, m - 1 + n, 1)).toISOString().slice(0, 10), qt = new Date(Date.UTC(a, m + n, 0)).getUTCDate(), nome = dataBr(ini, { month: 'long', year: 'numeric' }).replace(' de ', ' ');
  return el('section', { class: 'mes', 'aria-label': nome }, el('h3', {}, nome[0].toUpperCase() + nome.slice(1)), el('div', { class: 'dias' }, cabeca && semanas(), Array.from({ length: semana(ini) }, () => el('span')), Array.from({ length: qt }, (_, i) => { const d = soma(ini, i), e = estado(d, { q, sel, hoje }); return el('button', { type: 'button', 'data-dia': d, class: e.classe, disabled: e.morto, 'aria-pressed': String(e.dentro), 'aria-label': e.texto, onclick: () => escolhe(d) }, el('b', {}, String(i + 1))); })));
}
export const legenda = () => el('p', { class: 'legenda' }, el('span', { class: 'l-livre' }, 'Livre'), el('span', { class: 'l-oc' }, 'Ocupado'), el('span', { class: 'l-sel' }, 'Suas noites'));
/** Desenha os meses. `sel` = {de, ate}; `escolhe(dia)` recebe o clique. */
export function meses({ q, sel, mes, hoje, muda, escolhe }) {
  const x = { q, sel, hoje, escolhe }; return el('div', { class: 'cal-largo' }, el('div', { class: 'troca-mes' }, el('button', { type: 'button', 'aria-label': 'Mês anterior', disabled: mes <= hoje.slice(0, 7), onclick: () => muda(-1) }), el('button', { type: 'button', 'aria-label': 'Próximo mês', disabled: mes >= soma(hoje, 330).slice(0, 7), onclick: () => muda(1) })), el('div', { class: 'meses' }, umMes(mes, 0, x), umMes(mes, 1, x)), legenda());
}
export const outroMes = (m, n) => { const [a, b] = m.split('-').map(Number); return new Date(Date.UTC(a, b - 1 + n, 1)).toISOString().slice(0, 7); };
