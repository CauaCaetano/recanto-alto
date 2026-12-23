import { reais } from './comum.js';
const f = document.querySelector('.conta-taxa'), r = n => f.querySelector(`[data-r=${n}]`), taxa = +f.dataset.taxa, valor = +f.dataset.valor;
function conta() {
  const diaria = Math.round(+f.diaria.value * 100), ok = diaria >= 5000 && diaria <= 2000000, fim = diaria * 2, t = Math.round(fim * taxa / 100), n = Math.ceil(valor / t);
  r('fim').textContent = ok ? reais(fim) : '-'; r('taxa').textContent = ok ? reais(t) : '-'; r('mes').textContent = ok ? reais(t * +f.vezes.value) : '-';
  r('paga').textContent = ok ? (n > 1 ? `O site se paga em ${n} fins de semana reservados direto.` : 'O site se paga em um fim de semana reservado direto.') : 'Coloque uma diária entre R$ 50 e R$ 20.000.';
}
f.addEventListener('input', conta); f.addEventListener('submit', e => e.preventDefault()); conta();
