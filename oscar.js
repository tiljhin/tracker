/* RUMO AO OSCAR (26/12/2026) — aba pública. Os dados vêm só da função oscar_publico() (ver oscar.sql);
   filmes e datas são editados no painel privado. Link direto: /tracker/#oscar */
(() => {
  const URL_P = 'https://jifjciqjrmmxerugjlsh.supabase.co/rest/v1/rpc/oscar_publico';
  const KEY_P = 'sb_publishable_bt9fDOd39N1uu6hTDBcD4Q_T04s1Y3l';   // pública
  const FIM = new Date('2027-03-14T20:00:00-03:00').getTime(), DIA = '2027-03-14', INDICADOS = '2027-01-21';
  const box = document.getElementById('oscar'), geral = document.getElementById('geral');
  const SEM = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
  const hoje = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
  const dm = d => d.slice(8) + '/' + d.slice(5, 7);
  const sem = d => SEM[new Date(d + 'T12:00:00').getDay()];
  const faltam = d => Math.round((new Date(d + 'T12:00:00') - new Date(hoje() + 'T12:00:00')) / 86400000);
  const hora = h => h ? h.replace(':00', 'h').replace(':', 'h') : '';
  let dados = null, ultimo = 0, erro = false;
  try { dados = JSON.parse(localStorage.getItem('trkOscar') || 'null'); } catch (e) {}

  const capa = (f, tam) => f && /^\/[\w-]+\.(jpg|png)$/.test(f.capa || '') ? `<img src="https://image.tmdb.org/t/p/${tam}${f.capa}" alt="Capa de ${esc(f.titulo)}" loading="lazy">` : '';
  const onde = f => {
    if (!f.onde) return '';
    const s = servico(f.onde), pago = /aluguel|compra/i.test(f.onde);
    return `<span class="svc" style="--sv:${s.cor}">${s.nome}${pago ? ' · ALUGUEL' : ''}</span>`;
  };
  const info = f => [f.ano, f.min ? `${Math.floor(f.min / 60)}h ${pad(f.min % 60)}min` : ''].filter(Boolean).map(esc).join(' · ');
  const estrelas = n => '★'.repeat(n) + '☆'.repeat(5 - n);
  const vazia = d => d === DIA ? ['🏆', 'Noite do Oscar', 'A gente reage junto, sem retransmitir a cerimônia.']
    : d > DIA ? ['?', 'Filme a definir', 'Sessão normal do BigoFlix.']
    : ['?', 'A escolher', 'Sai depois dos indicados (21/01).'];

  function cartao(f, d, h, prox) {
    const v = vazia(d || '');
    const selo = f && f.visto ? `<em>✓ JÁ ASSISTIMOS${f.nota ? `<i aria-label="nota ${f.nota} de 5">${estrelas(f.nota)}</i>` : ''}</em>` : '';
    return `<article class="os-t${prox ? ' prox' : ''}">${d ? `<div class="os-d"><span>${sem(d)} · ${dm(d)}</span><span>${hora(h)}</span></div>` : ''}
      <div class="os-c"><span>${f ? '🎬' : v[0]}</span>${capa(f, 'w342')}${selo}</div>
      <div class="os-b"><b>${f ? esc(f.titulo) : v[1]}</b><small>${f ? info(f) : v[2]}</small>${f ? onde(f) : ''}</div></article>`;
  }

  function relogio() {
    let s = Math.floor((FIM - Date.now()) / 1000);
    if (s <= 0) return `<div class="os-agora">${hoje() === DIA ? 'É AGORA! Corre pra live.' : 'A premiação já aconteceu.'}</div>`;
    const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
    return [[d, 'DIAS'], [h, 'HORAS'], [m, 'MIN'], [s % 60, 'SEG']].map(([n, l]) => `<div><b>${pad(n)}</b><small>${l}</small></div>`).join('');
  }

  function desenha() {
    const hj = hoje(), filmes = dados?.filmes || [], sessoes = dados?.sessoes || [];
    const de = d => filmes.filter(f => f.data === d);
    const prox = sessoes.find(s => s.data >= hj);
    const marcos = [['2027-01-21', 'Indicados oficiais'], ['2027-03-08', 'Bolão (regras em definição)'], [DIA, 'Noite do Oscar · live 19h30, premiação 20h']];
    const vez = marcos.find(m => m[0] >= hj);
    let destaque = '';
    if (prox) {
      const f = de(prox.data)[0], v = vazia(prox.data), n = faltam(prox.data);
      destaque = `<section class="sc"><div class="os-prox"><div class="poster"><span>${f ? '🎬' : v[0]}</span>${capa(f, 'w500')}</div><div class="filme-i">
        <div class="tg-w"><span class="tg l">PRÓXIMA SESSÃO · ${n === 0 ? 'É HOJE' : n === 1 ? 'AMANHÃ' : `EM ${n} DIAS`}</span></div>
        <div class="filme-t">${f ? esc(f.titulo) : v[1]}</div>
        <div class="fchips"><span class="cls">${sem(prox.data)} ${dm(prox.data)}${prox.hora ? ' · ' + esc(hora(prox.hora)) : ''}</span>${f && f.ano ? `<span>${esc(f.ano)}</span>` : ''}${f && f.min ? `<span>${Math.floor(f.min / 60)}h ${pad(f.min % 60)}min</span>` : ''}</div>
        ${f ? onde(f) + (f.sinopse ? `<p class="sin">${esc(f.sinopse)}</p>` : '') : `<p class="sin">${v[2]}</p>`}</div></div></section>`;
    }
    const grade = sessoes.map(s => {
      const L = de(s.data);
      return (L.length ? L : [null]).map(f => cartao(f, s.data, s.hora, s === prox)).join('');
    }).join('');
    const soltos = filmes.filter(f => !f.data);
    box.innerHTML = `
      <div class="os-hero"><img src="bigoflix.webp" width="489" height="420" alt="BigoFlix">
        <div><div class="os-k">BIGOFLIX APRESENTA</div><h1 class="os-h">Rumo ao Oscar 2027</h1>
        <div class="os-cd" id="osCd" role="timer">${relogio()}</div>
        <div class="os-q">Premiação: domingo, 14/03, às 20h de Brasília</div></div></div>
      <div class="os-marcos">${marcos.map(m => `<div class="os-m${m[0] < hj ? ' foi' : m === vez ? ' vez' : ''}"><b>${dm(m[0])}</b><span>${m[1]}</span></div>`).join('')}</div>
      ${!dados ? `<section class="sc"><p class="os-cred">${erro ? 'Não deu pra carregar os filmes agora. Tenta de novo em instantes.' : 'Carregando os filmes…'}</p></section>` : `
      ${destaque}
      <h2 class="os-tit">AS SESSÕES</h2><div class="os-g">${grade || '<p class="os-cred">Nenhuma sessão marcada ainda.</p>'}</div>
      ${soltos.length ? `<h2 class="os-tit">NA LISTA, AINDA SEM DATA</h2><div class="os-g">${soltos.map(f => cartao(f)).join('')}</div>` : ''}`}
      <section class="sc os-bolao"><div class="lbl">BOLÃO DOS BIGODINHOS</div><p>${hj < INDICADOS ? 'Os indicados oficiais saem em <b>21/01</b>. Depois disso, eles aparecem aqui.' : 'Os indicados já saíram.'} O bolão ainda está sendo montado: quando abrir, é nesta página.</p></section>
      <p class="os-cred">Capas e informações: <a href="https://www.themoviedb.org" target="_blank" rel="noopener" style="color:inherit">TMDB</a>. Esta página usa a API do TMDB, mas não é endossada nem certificada por ele. Disponibilidade nos serviços pode mudar.</p>`;
    box.querySelectorAll('img').forEach(i => { i.onerror = () => { i.hidden = true; }; });
  }

  async function buscarOscar() {
    ultimo = Date.now();
    try {
      if (new URLSearchParams(location.search).has('demo')) return;
      const r = await fetch(URL_P, { method: 'POST', headers: { apikey: KEY_P, 'Content-Type': 'application/json' }, body: '{}' });
      if (!r.ok) throw new Error(r.status);
      const novo = await r.json();
      erro = false;
      if (JSON.stringify(novo) === JSON.stringify(dados)) return;
      dados = novo;
      try { localStorage.setItem('trkOscar', JSON.stringify(dados)); } catch (e) {}
    } catch (e) { erro = true; }
    if (!box.hidden) desenha();
  }

  function troca() {
    const on = location.hash === '#oscar';
    box.hidden = !on; geral.hidden = on;
    document.body.classList.toggle('no-oscar', on);
    document.querySelectorAll('.abas button').forEach(b => { const s = (b.dataset.ir === 'oscar') === on; b.classList.toggle('on', s); b.setAttribute('aria-current', s ? 'page' : 'false'); });
    if (on) { desenha(); buscarOscar(); }
  }
  document.querySelector('.abas').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.ir === 'oscar') location.hash = 'oscar';
    else { history.pushState(null, '', location.pathname + location.search); troca(); }
  });
  addEventListener('hashchange', troca);
  addEventListener('popstate', troca);
  setInterval(() => {
    if (box.hidden || document.hidden) return;
    const c = document.getElementById('osCd'); if (c) c.innerHTML = relogio();
    if (Date.now() - ultimo > 60000) buscarOscar();
  }, 1000);
  troca();
})();
