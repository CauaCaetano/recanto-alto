// Quem já ficou conta como foi: a mensagem vai pronta para o WhatsApp da casa. Nada é guardado aqui.
import { loja } from './comum.js';
const f = document.getElementById('conte');
f?.addEventListener('submit', e => { e.preventDefault(); const v = new FormData(f), t = `Olá! Já fiquei no ${loja.nome} e quero contar como foi.\nNota: ${v.get('nota')} de 5\n${String(v.get('texto')).trim()}\n${String(v.get('nome')).trim()}`; window.open(`https://wa.me/${loja.zap}?text=${encodeURIComponent(t)}`, '_blank', 'noopener'); f.querySelector('[role=status]').textContent = 'O WhatsApp abriu com a mensagem pronta. É só enviar.'; });
