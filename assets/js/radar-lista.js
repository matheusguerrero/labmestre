/* Radares de oportunidades em lista (conferências, datathons, trainees e estágios)
   Cada página traz um <script type="application/json" id="radar-config"> que diz quais campos usar.
   O script lê <data-base><arquivo>.json e mudancas.json (atualizados pela rotina diária) e desenha
   números, gráfico de prazos, cartões, calendário (por datas ou por meses de abertura), tabela e gráfico
   por grupo. Usa o visual de radar.css. */
(function () {
'use strict';

const raiz = document.getElementById('radar-lista');
const cfgEl = document.getElementById('radar-config');
if (!raiz || !cfgEl || !window.d3) return;
const CFG = JSON.parse(cfgEl.textContent);
const BASE = raiz.dataset.base;

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const MESES_LONGOS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const ORDEM_PRIO = { 'Muito alta': 0, 'Alta': 1, 'Média': 2, 'Baixa': 3 };
const URGENTE = 7;
const MAX_PRAZOS = 20;
const S = CFG.situacoes; // { aberta, espera, fechada, passado }

const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
const mesHoje = +hoje.slice(5, 7);
const dia = (s) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
const diasAte = (s) => (s ? Math.round((dia(s) - dia(hoje)) / 864e5) : null);
const dm = (s) => `${s.slice(8, 10)}/${s.slice(5, 7)}`;
const faltam = (d) => (d === 0 ? 'fecha hoje' : d === 1 ? 'falta 1 dia' : `faltam ${d} dias`);
const corPrio = (p) => (p === 'Muito alta' ? 'var(--rb-p1)' : p === 'Alta' ? 'var(--rb-p2)' : 'var(--rb-p3)');
const lista = (v) => (Array.isArray(v) ? v : v === '' || v == null ? [] : [v]);
const nome = (o) => o[CFG.nome];

const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
const link = (txt, url, cls) => {
  if (!url) return el('span', cls, txt);
  const a = el('a', cls, txt);
  a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
  return a;
};
const falha = (alvo) => {
  if (!alvo) return;
  const f = el('div', 'rb-falha');
  f.append(el('span', 'rb-falha-ponto'), el('span', null, 'Não carregou'));
  alvo.replaceChildren(f);
};
const id = (x) => document.getElementById(x);

// Situação de hoje: o prazo e a data podem ter passado desde a última verificação
const situacaoHoje = (o) => {
  if (S.passado && o.data_fim && o.data_fim < hoje) return S.passado;
  if (o.situacao === S.aberta && o.prazo && o.prazo < hoje) return S.fechada;
  return o.situacao;
};
const aberta = (o) => o.sit === S.aberta;
const onde = (o) => (o.modalidade === 'On-line' || o.modalidade === 'Remoto' ? o.modalidade : o.cidade || o.pais || 'Local a confirmar');
const seloSit = (s) => (s === S.aberta ? 'rb-selo-ok' : s === S.espera ? 'rb-selo-warn' : 'rb-selo-neutro');
const dentroDe = (n) => new Date(dia(hoje) + n * 864e5).toISOString().slice(0, 10);
const abreEmBreve = (o, meses) => {
  const m = lista(o.meses_abertura).map(Number);
  for (let k = 1; k <= meses; k++) if (m.includes(((mesHoje - 1 + k) % 12) + 1)) return true;
  return false;
};

let ITENS = [];
let MUDANCAS = [];

// Abas (opcional, CFG.abas): separam a página inteira por um campo, e a escolha fica no endereço (?onde=mineiras)
const ABAS = CFG.abas || null;
const OPCOES = ABAS ? ABAS.opcoes : [];
const opcao = (valor) => OPCOES.find((a) => a.valor === valor);
let aba = ABAS ? (OPCOES.find((a) => a.endereco === new URLSearchParams(location.search).get(ABAS.parametro)) || { valor: '' }).valor : '';
const daAba = () => (aba ? ITENS.filter((o) => o[ABAS.campo] === aba) : ITENS);

// Números da capa
const numeros = () => {
  const itens = daAba();
  const abertas = itens.filter(aberta);
  const datadas = abertas.filter((o) => o.dias !== null && o.dias >= 0).sort((a, b) => a.dias - b.dias);
  const prox = datadas[0];
  const verif = ITENS.map((o) => o.verificado_em).filter(Boolean).sort().pop() || '';
  const quarto = CFG.quarto === 'abremEmBreve'
    ? itens.filter((o) => !aberta(o) && abreEmBreve(o, 3)).length
    : itens.filter((o) => o.data_inicio && o.data_inicio >= hoje && o.data_inicio <= dentroDe(183)).length;
  const escreve = (k, v) => {
    for (const e of raiz.querySelectorAll(`[data-c="${k}"]`)) { e.textContent = v; e.classList.remove('dash-skeleton'); }
  };
  escreve('n-abertas', String(abertas.length));
  escreve('n-30', String(datadas.filter((o) => o.dias <= 30).length));
  escreve('n-prox', prox ? String(prox.dias) : '—');
  escreve('prox-nota', prox ? `${prox.sigla}, em ${dm(prox.prazo)}` : 'Sem prazo marcado');
  escreve('n-quarto', String(quarto));
  escreve('verificado', verif ? `${dm(verif)}/${verif.slice(0, 4)}` : '—');
  escreve('total', String(ITENS.length));
  if (ABAS) {
    for (const v of ['', ...OPCOES.map((a) => a.valor)]) {
      const n = v ? ITENS.filter((o) => o[ABAS.campo] === v).length : ITENS.length;
      escreve(`aba-${v}`, `${n} ${n === 1 ? 'evento' : 'eventos'}`);
    }
  }
};

// Dica (tooltip) dentro do gráfico
const dica = (caixa) => {
  const d = el('div', 'rb-dica');
  d.style.display = 'none';
  caixa.append(d);
  return {
    mostra(ev, linhas) {
      d.replaceChildren(...linhas);
      d.style.display = 'block';
      const cr = caixa.getBoundingClientRect();
      const x = ev.clientX - cr.left, y = ev.clientY - cr.top;
      const w = d.offsetWidth, h = d.offsetHeight;
      d.style.left = Math.max(4, Math.min(x + 14, cr.width - w - 4)) + 'px';
      d.style.top = (y - h - 12 < 0 ? y + 16 : y - h - 12) + 'px';
    },
    esconde() { d.style.display = 'none'; },
  };
};
const mede = (svg, cls, textos) => {
  const t = svg.append('text').attr('class', cls);
  let m = 0;
  for (const s of textos) { t.text(s); m = Math.max(m, t.node().getComputedTextLength()); }
  t.remove();
  return m;
};
const linhasCartao = (o) => CFG.cartao.map(([rotulo, campo]) => [rotulo, o[campo]]).filter(([, v]) => v);

// Gráfico: dias até cada prazo
const graficoPrazos = () => {
  const caixa = id('grafico-prazos');
  if (!caixa) return;
  caixa.replaceChildren();
  const linhas = daAba().filter((o) => o.sit !== S.passado && o.dias !== null && o.dias >= 0)
    .sort((a, b) => a.dias - b.dias || (ORDEM_PRIO[a.prioridade] ?? 9) - (ORDEM_PRIO[b.prioridade] ?? 9)).slice(0, MAX_PRAZOS);
  id('prazos-vazio').hidden = linhas.length > 0;
  caixa.hidden = !linhas.length;
  if (!linhas.length) return;
  const W = Math.max(280, caixa.clientWidth - 24);
  const passo = 34, topo = 6, base = 26, alt = 16;
  const H = topo + linhas.length * passo + base;
  const svg = d3.select(caixa).append('svg').attr('width', '100%').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', 'Dias até cada prazo');
  const fimTxt = (o) => `${o.dias === 0 ? 'hoje' : o.dias + (o.dias === 1 ? ' dia' : ' dias')} · ${dm(o.prazo)}`;
  const esq = Math.min(W * 0.42, mede(svg, 'rb-rotulo', linhas.map((o) => o.sigla)) + 16);
  const dir = mede(svg, 'rb-fim', linhas.map(fimTxt)) + 12;
  const x = d3.scaleLinear([0, Math.max(30, d3.max(linhas, (o) => o.dias))], [esq, W - dir]);
  const marcas = x.ticks(Math.max(2, Math.floor((W - esq - dir) / 80)));
  svg.append('g').selectAll('line').data(marcas).join('line')
    .attr('x1', (t) => x(t)).attr('x2', (t) => x(t)).attr('y1', topo).attr('y2', H - base)
    .attr('stroke', 'var(--rb-grade)').attr('stroke-width', 1);
  svg.append('g').selectAll('text').data(marcas).join('text')
    .attr('class', 'rb-eixo').attr('x', (t) => x(t)).attr('y', H - base + 17).attr('text-anchor', 'middle')
    .text((t) => (t === 0 ? 'hoje' : `${t} d`));
  const tip = dica(caixa);
  const g = svg.append('g').selectAll('g').data(linhas).join('g').attr('transform', (o, i) => `translate(0, ${topo + i * passo})`);
  g.append('text').attr('class', 'rb-rotulo').attr('x', esq - 14).attr('y', passo / 2).attr('dy', '0.35em').attr('text-anchor', 'end')
    .text((o) => o.sigla)
    .each(function (o) {
      const t = d3.select(this);
      let s = o.sigla;
      while (this.getComputedTextLength() > esq - 16 && s.length > 4) { s = s.slice(0, -1); t.text(s + '…'); }
    });
  g.append('rect').attr('x', esq).attr('width', W - dir - esq).attr('y', (passo - alt) / 2).attr('height', alt).attr('rx', 4).attr('fill', 'var(--rb-trilho)');
  g.append('rect').attr('class', 'rb-barra')
    .attr('x', esq).attr('y', (passo - alt) / 2).attr('height', alt).attr('rx', 4)
    .attr('width', (o) => Math.max(4, x(o.dias) - esq))
    .attr('fill', (o) => corPrio(o.prioridade))
    .attr('stroke', (o) => (o.dias <= URGENTE ? 'var(--rb-dourado)' : 'none')).attr('stroke-width', 2)
    .on('mousemove', (ev, o) => {
      const a = el('div', 'rb-dica-quando', `${o[CFG.org]} · ${onde(o)}`);
      const b = el('div'); b.append(el('b', null, nome(o)));
      tip.mostra(ev, [a, b, ...linhasCartao(o).slice(0, 3).map(([r, v]) => el('div', null, `${r}: ${v}`))]);
    })
    .on('mouseleave', () => tip.esconde());
  g.append('text').attr('class', (o) => (o.dias <= URGENTE ? 'rb-fim' : 'rb-fim rb-fim-suave'))
    .attr('x', (o) => Math.max(esq + 4, x(o.dias)) + 8).attr('y', passo / 2).attr('dy', '0.35em').text(fimTxt);
};

// Cartões dos que estão com inscrição aberta
const cartoes = () => {
  const caixa = id('cards-abertas');
  caixa.replaceChildren();
  const linhas = daAba().filter(aberta).sort((a, b) => (a.dias ?? 1e6) - (b.dias ?? 1e6) || (ORDEM_PRIO[a.prioridade] ?? 9) - (ORDEM_PRIO[b.prioridade] ?? 9));
  id('abertas-vazio').hidden = linhas.length > 0;
  caixa.hidden = !linhas.length;
  for (const o of linhas) {
    const card = el('article', 'rb-card' + (o.dias !== null && o.dias <= URGENTE ? ' rb-urgente' : ''));
    const data = el('div', 'rb-data' + (o.prazo ? '' : ' rb-continuo'));
    if (o.prazo) data.append(el('span', 'rb-data-dia', o.prazo.slice(8, 10)), el('span', 'rb-data-mes', MESES[+o.prazo.slice(5, 7) - 1]));
    else data.append(el('span', 'rb-data-dia', CFG.semPrazo || 'Prazo a confirmar'));
    const corpo = el('div', 'rb-card-corpo');
    const cab = el('div', 'rb-card-cab');
    cab.append(el('span', 'rb-inst', `${o[CFG.org]} · ${onde(o)}`));
    if (o.prioridade === 'Muito alta') cab.append(el('span', 'rb-selo rb-selo-p1', 'Prioridade muito alta'));
    else if (o.prioridade === 'Alta') cab.append(el('span', 'rb-selo rb-selo-p2', 'Prioridade alta'));
    const h = el('h3');
    h.append(link(nome(o), o.url));
    const chips = el('div', 'cf-chips');
    for (const c of CFG.chips) for (const v of lista(o[c])) chips.append(el('span', 'cf-chip', v));
    if (CFG.selo && o[CFG.selo.campo]) chips.append(el('span', 'cf-chip cf-chip-premio', CFG.selo.texto));
    const [primeira, ...resto] = linhasCartao(o);
    corpo.append(cab, h);
    if (primeira) corpo.append(el('p', 'rb-card-valor', `${primeira[0]}: ${primeira[1]}`));
    if (chips.childNodes.length) corpo.append(chips);
    for (const [r, v] of resto) corpo.append(el('p', 'rb-card-nota', `${r}: ${v}`));
    const pe = el('div', 'rb-card-pe');
    pe.append(el('span', 'rb-selo ' + (o.dias !== null && o.dias <= URGENTE ? 'rb-selo-urg' : 'rb-selo-neutro'), o.dias !== null ? faltam(o.dias) : (CFG.semPrazo || 'prazo a confirmar').toLowerCase()));
    if (o.url) pe.append(link(CFG.verLink || 'Ver página', o.url, 'rb-ext'));
    corpo.append(pe);
    card.append(data, corpo);
    caixa.append(card);
  }
};

// Calendário por datas (conferências, datathons)
const calendarioDatas = (caixa) => {
  const inicioMes = hoje.slice(0, 7);
  const futuros = daAba().filter((o) => o.data_inicio && (o.data_fim || o.data_inicio).slice(0, 7) >= inicioMes)
    .sort((a, b) => a.data_inicio.localeCompare(b.data_inicio) || a.sigla.localeCompare(b.sigla, 'pt-BR'));
  for (const [mes, evs] of d3.groups(futuros, (o) => o.data_inicio.slice(0, 7))) {
    const bloco = el('section', 'cf-mes');
    const ano = mes.slice(0, 4);
    bloco.append(el('h3', 'cf-mes-tit', `${MESES_LONGOS[+mes.slice(5, 7) - 1]}${ano !== hoje.slice(0, 4) ? ' de ' + ano : ''}`));
    const ul = el('ul', 'cf-mes-lista');
    for (const o of evs) {
      const li = el('li', 'cf-item' + (o.sit === S.passado ? ' cf-passado' : ''));
      const ini = o.data_inicio, fim = o.data_fim || o.data_inicio;
      const quando = ini === fim ? dm(ini) : ini.slice(5, 7) === fim.slice(5, 7) ? `${ini.slice(8, 10)} a ${dm(fim)}` : `${dm(ini)} a ${dm(fim)}`;
      const corpo = el('div', 'cf-item-corpo');
      corpo.append(link(o.sigla, o.url, 'cf-item-nome'), el('span', 'cf-item-onde', [onde(o), ...CFG.chips.map((c) => lista(o[c]).join(' e '))].filter(Boolean).join(' · ')));
      li.append(el('span', 'cf-item-data', quando), corpo, el('span', 'rb-selo ' + seloSit(o.sit), o.sit === S.aberta && o.prazo ? `${CFG.rotuloPrazo} até ${dm(o.prazo)}` : o.sit));
      ul.append(li);
    }
    bloco.append(ul);
    caixa.append(bloco);
  }
  const semData = daAba().filter((o) => !o.data_inicio && o.sit !== S.passado);
  if (semData.length) {
    const bloco = el('section', 'cf-mes cf-sem-data');
    bloco.append(el('h3', 'cf-mes-tit', CFG.semDataTitulo || 'Data ainda não divulgada'));
    const ul = el('ul', 'cf-mes-lista');
    for (const o of semData.sort((a, b) => a.sigla.localeCompare(b.sigla, 'pt-BR'))) {
      const li = el('li', 'cf-item');
      const corpo = el('div', 'cf-item-corpo');
      corpo.append(link(o.sigla, o.url, 'cf-item-nome'), el('span', 'cf-item-onde', o.data_texto));
      li.append(el('span', 'cf-item-data', '—'), corpo, el('span', 'rb-selo ' + seloSit(o.sit), o.sit));
      ul.append(li);
    }
    bloco.append(ul);
    caixa.append(bloco);
  }
};

// Calendário por meses de abertura (trainees e estágios): uma linha por programa, doze meses a partir do atual
const calendarioMeses = (caixa) => {
  const ordemMeses = Array.from({ length: 12 }, (_, k) => ((mesHoje - 1 + k) % 12) + 1);
  const primeiro = (o) => {
    const m = lista(o.meses_abertura).map(Number);
    const i = ordemMeses.findIndex((x) => m.includes(x));
    return i < 0 ? 99 : i;
  };
  const linhas = ITENS.filter((o) => lista(o.meses_abertura).length)
    .sort((a, b) => (aberta(b) - aberta(a)) || primeiro(a) - primeiro(b) || a.sigla.localeCompare(b.sigla, 'pt-BR'));
  const quadro = el('div', 'cf-grade-rolagem rb-painel');
  const t = el('table', 'cf-grade');
  const cab = el('tr');
  cab.append(el('th', 'cf-grade-nome', 'Programa'));
  ordemMeses.forEach((m, k) => {
    const th = el('th', k === 0 ? 'cf-grade-agora' : '', MESES[m - 1]);
    if (k === 0) th.title = 'Mês atual';
    cab.append(th);
  });
  const thead = el('thead'); thead.append(cab);
  const tbody = el('tbody');
  for (const o of linhas) {
    const tr = el('tr');
    const n = el('th', 'cf-grade-nome');
    n.scope = 'row';
    n.append(link(o.sigla, o.url, 'cf-item-nome'));
    if (aberta(o)) n.append(el('span', 'rb-selo rb-selo-ok cf-grade-selo', o.dias !== null ? `até ${dm(o.prazo)}` : 'aberta'));
    tr.append(n);
    const m = lista(o.meses_abertura).map(Number);
    ordemMeses.forEach((x, k) => {
      const td = el('td', (k === 0 ? 'cf-grade-agora ' : '') + (m.includes(x) ? 'cf-grade-on' : ''));
      if (m.includes(x)) td.title = `${o.sigla}: costuma abrir em ${MESES_LONGOS[x - 1].toLowerCase()}`;
      tr.append(td);
    });
    tbody.append(tr);
  }
  t.append(thead, tbody);
  quadro.append(t);
  caixa.append(quadro);
  const sem = ITENS.filter((o) => !lista(o.meses_abertura).length);
  if (sem.length) {
    const p = el('p', 'rb-sec-nota', `Sem mês de abertura conhecido: ${sem.map((o) => o.sigla).sort((a, b) => a.localeCompare(b, 'pt-BR')).join(', ')}.`);
    caixa.append(p);
  }
};

const calendario = () => {
  const caixa = id('meses');
  if (!caixa) return;
  caixa.replaceChildren();
  caixa.classList.toggle('cf-meses', CFG.calendario !== 'meses');
  if (CFG.calendario === 'meses') calendarioMeses(caixa);
  else calendarioDatas(caixa);
};

// Tabela com filtros
const filtro = { busca: '', ordem: CFG.ordemInicial || 'prazo', dir: 1 };
const CAMPOS = CFG.filtros.map((f) => f.campo);
for (const c of CAMPOS) filtro[c] = '';
const filtrar = () => {
  const q = filtro.busca.trim().toLowerCase();
  return daAba().filter((o) => CAMPOS.every((k) => !filtro[k] || lista(o[k]).includes(filtro[k]))
    && (!q || CFG.busca.map((k) => lista(o[k]).join(' ')).join(' ').toLowerCase().includes(q)));
};
const ordenar = (linhas) => {
  const fora = (o) => (o.sit === S.passado || o.sit === S.fechada ? 1 : 0);
  const cmp = {
    nome: (a, b) => nome(a).localeCompare(nome(b), 'pt-BR'),
    prioridade: (a, b) => (ORDEM_PRIO[a.prioridade] ?? 9) - (ORDEM_PRIO[b.prioridade] ?? 9),
    prazo: (a, b) => fora(a) - fora(b) || (!a.prazo) - (!b.prazo) || (a.prazo || '').localeCompare(b.prazo || ''),
    data: (a, b) => (a.sit === S.passado) - (b.sit === S.passado) || (!a.data_inicio) - (!b.data_inicio) || (a.data_inicio || '').localeCompare(b.data_inicio || ''),
    abertura: (a, b) => {
      const p = (o) => { const m = lista(o.meses_abertura).map(Number); for (let k = 0; k < 12; k++) if (m.includes(((mesHoje - 1 + k) % 12) + 1)) return k; return 99; };
      return (aberta(b) - aberta(a)) || p(a) - p(b);
    },
  }[filtro.ordem];
  return [...linhas].sort((a, b) => filtro.dir * cmp(a, b) || nome(a).localeCompare(nome(b), 'pt-BR'));
};
const celula = (o, c) => {
  if (c.tipo === 'nome') {
    const td = el('td', 'rb-prog');
    td.append(link(nome(o), o.url), el('span', 'rb-sub', o[CFG.org]));
    return td;
  }
  if (c.tipo === 'onde') return el('td', c.cls || null, onde(o));
  if (c.tipo === 'dias') return el('td', 'rb-mono rb-dir', o.dias === null || o.dias < 0 ? '' : String(o.dias));
  if (c.tipo === 'situacao') {
    const td = el('td');
    td.append(el('span', 'rb-selo ' + seloSit(o.sit), o.sit));
    return td;
  }
  return el('td', c.cls || null, lista(o[c.campo]).join(', '));
};
const cabecalho = () => {
  const tr = document.querySelector('#tabela thead tr');
  tr.replaceChildren();
  for (const c of CFG.colunas) {
    const th = el('th', c.tipo === 'dias' ? 'rb-dir' : (c.cls || '').split(' ').filter((x) => x === 'rb-sec2').join(' ') || null);
    if (c.ordem) {
      const b = el('button', null, c.t);
      b.type = 'button';
      b.dataset.ordem = c.ordem;
      th.append(b);
      if (c.ordem === filtro.ordem) th.setAttribute('aria-sort', 'ascending');
    } else th.textContent = c.t;
    tr.append(th);
  }
};
const tabela = () => {
  const tbody = document.querySelector('#tabela tbody');
  tbody.replaceChildren();
  const linhas = ordenar(filtrar());
  const poe = (o) => {
    const tr = el('tr', o.sit === S.passado || o.sit === S.fechada ? 'rb-fora' : '');
    for (const c of CFG.colunas) tr.append(celula(o, c));
    tbody.append(tr);
  };
  if (ABAS && !aba) {
    // Todas juntas: a tabela vem em blocos, um por aba, cada um com o seu título
    const blocos = OPCOES.map((a) => [`${a.titulo} (${a.detalhe})`, linhas.filter((o) => o[ABAS.campo] === a.valor)]);
    blocos.push(['Outras', linhas.filter((o) => !opcao(o[ABAS.campo]))]);
    for (const [titulo, evs] of blocos) {
      if (!evs.length) continue;
      const tr = el('tr', 'rb-bloco');
      const th = el('th', null, titulo);
      th.colSpan = CFG.colunas.length;
      th.scope = 'rowgroup';
      tr.append(th);
      tbody.append(tr);
      evs.forEach(poe);
    }
  } else linhas.forEach(poe);
  id('tabela-vazio').hidden = linhas.length > 0;
  for (const sel of raiz.querySelectorAll('.rb-sel[data-campo]')) {
    sel.value = filtro[sel.dataset.campo] || '';
    sel.classList.toggle('rb-ativo', !!filtro[sel.dataset.campo]);
  }
  for (const b of raiz.querySelectorAll('.rb-limpar')) b.hidden = !(CAMPOS.some((k) => filtro[k]) || filtro.busca);
};
const controles = () => {
  const caixa = raiz.querySelector('.rb-filtros');
  const antes = caixa.querySelector('.rb-busca');
  for (const f of CFG.filtros) {
    const sel = el('select', 'rb-sel');
    sel.dataset.campo = f.campo;
    sel.setAttribute('aria-label', f.rotulo || f.todos);
    const vals = [...new Set(ITENS.flatMap((o) => lista(o[f.campo])).filter(Boolean))];
    vals.sort(f.ordem ? (a, b) => (f.ordem.indexOf(a) + 99) % 99 - (f.ordem.indexOf(b) + 99) % 99 || a.localeCompare(b, 'pt-BR') : (a, b) => a.localeCompare(b, 'pt-BR'));
    sel.replaceChildren(new Option(f.todos, ''), ...vals.map((v) => new Option(v, v)));
    sel.addEventListener('change', () => { filtro[f.campo] = sel.value; tabela(); });
    caixa.insertBefore(sel, antes);
  }
  for (const i of raiz.querySelectorAll('.rb-busca')) i.addEventListener('input', () => { filtro.busca = i.value; tabela(); });
  for (const b of raiz.querySelectorAll('.rb-limpar')) {
    b.addEventListener('click', () => {
      for (const k of CAMPOS) filtro[k] = '';
      filtro.busca = '';
      for (const i of raiz.querySelectorAll('.rb-busca')) i.value = '';
      tabela();
    });
  }
  cabecalho();
  document.querySelector('#tabela thead').addEventListener('click', (ev) => {
    const b = ev.target.closest('button[data-ordem]');
    if (!b) return;
    const k = b.dataset.ordem;
    filtro.dir = filtro.ordem === k ? -filtro.dir : 1;
    filtro.ordem = k;
    for (const th of raiz.querySelectorAll('#tabela th')) {
      const bt = th.querySelector('button[data-ordem]');
      if (bt && bt.dataset.ordem === k) th.setAttribute('aria-sort', filtro.dir === 1 ? 'ascending' : 'descending');
      else th.removeAttribute('aria-sort');
    }
    tabela();
  });
};

// Gráfico por grupo (lugar, setor); um clique filtra a tabela ou troca de aba
const nomeGrupo = (g) => (ABAS && ABAS.campo === CFG.grupo.campo && opcao(g) ? opcao(g).titulo : g);
const graficoGrupos = () => {
  const caixa = id('grafico-grupos');
  if (!caixa) return;
  caixa.replaceChildren();
  const campo = CFG.grupo.campo;
  const vivos = ITENS.filter((o) => o.sit !== S.passado);
  let grupos = [...new Set(vivos.map((o) => o[campo]).filter(Boolean))];
  const ordem = CFG.grupo.ordem;
  grupos.sort(ordem ? (a, b) => (ordem.indexOf(a) + 99) % 99 - (ordem.indexOf(b) + 99) % 99 : (a, b) => vivos.filter((o) => o[campo] === b).length - vivos.filter((o) => o[campo] === a).length || a.localeCompare(b, 'pt-BR'));
  const linhas = grupos.map((g) => {
    const daqui = vivos.filter((o) => o[campo] === g);
    return { g, abertos: daqui.filter(aberta).length, total: daqui.length };
  });
  if (!linhas.length) return;
  const W = Math.max(260, caixa.clientWidth);
  const passo = 30, alt = 14;
  const H = linhas.length * passo + 4;
  const svg = d3.select(caixa).append('svg').attr('width', '100%').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', CFG.grupo.titulo || 'Por grupo');
  const fimTxt = (r) => (r.abertos ? `${r.abertos} de ${r.total}` : String(r.total));
  const esq = Math.min(W * 0.5, mede(svg, 'rb-rotulo', linhas.map((r) => nomeGrupo(r.g))) + 12);
  const dir = mede(svg, 'rb-fim', linhas.map(fimTxt)) + 10;
  const x = d3.scaleLinear([0, d3.max(linhas, (r) => r.total)], [esq, W - dir]);
  const g = svg.append('g').selectAll('g').data(linhas).join('g').attr('class', 'rb-alvo')
    .attr('transform', (r, i) => `translate(0, ${i * passo})`)
    .on('click', (ev, r) => {
      if (ABAS && ABAS.campo === campo) {
        trocaAba(r.g);
        id('todas').scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (!CAMPOS.includes(campo)) return;
      filtro[campo] = filtro[campo] === r.g ? '' : r.g;
      tabela();
      if (filtro[campo]) id('todas').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  g.append('rect').attr('x', 0).attr('width', W).attr('y', 0).attr('height', passo).attr('fill', 'transparent');
  g.append('text').attr('class', 'rb-rotulo').attr('x', esq - 12).attr('y', passo / 2).attr('dy', '0.35em').attr('text-anchor', 'end').text((r) => nomeGrupo(r.g));
  g.append('rect').attr('x', esq).attr('y', (passo - alt) / 2).attr('height', alt).attr('rx', 4)
    .attr('width', (r) => Math.max(3, x(r.total) - esq)).attr('fill', 'var(--rb-p3)');
  g.filter((r) => r.abertos > 0).append('rect').attr('x', esq).attr('y', (passo - alt) / 2).attr('height', alt).attr('rx', 4)
    .attr('width', (r) => Math.max(3, x(r.abertos) - esq)).attr('fill', 'var(--rb-p1)');
  g.append('text').attr('class', 'rb-fim').attr('x', (r) => x(r.total) + 8).attr('y', passo / 2).attr('dy', '0.35em').text(fimTxt);
};

// O que mudou
const mudancas = () => {
  const tbody = document.querySelector('#tabela-mudancas tbody');
  if (!tbody) return;
  tbody.replaceChildren();
  const linhas = [...MUDANCAS].sort((a, b) => (b.data > a.data ? 1 : b.data < a.data ? -1 : b.id.localeCompare(a.id)));
  for (const m of linhas) {
    const tr = el('tr');
    tr.append(el('td', 'rb-mono', `${dm(m.data)}/${m.data.slice(0, 4)}`), el('td', null, m.nome || m.evento || m.oportunidade || ''), el('td', 'rb-desc', m.descricao));
    tbody.append(tr);
  }
  id('mudancas-vazio').hidden = linhas.length > 0;
};

// Troca de aba: botões, endereço e todos os desenhos
const mostraAba = () => {
  for (const b of raiz.querySelectorAll('.rb-nivel[data-aba]')) b.setAttribute('aria-pressed', String(b.dataset.aba === aba));
};
const trocaAba = (valor) => {
  if (valor === aba) return;
  aba = valor;
  const u = new URL(location.href);
  if (aba) u.searchParams.set(ABAS.parametro, opcao(aba).endereco);
  else u.searchParams.delete(ABAS.parametro);
  history.replaceState(null, '', u);
  mostraAba();
  numeros(); graficoPrazos(); cartoes(); calendario(); tabela();
};
if (ABAS) {
  for (const b of raiz.querySelectorAll('.rb-nivel[data-aba]')) b.addEventListener('click', () => trocaAba(b.dataset.aba));
  mostraAba();
}

const tudo = () => { numeros(); graficoPrazos(); cartoes(); calendario(); tabela(); graficoGrupos(); mudancas(); };

const pega = (n) => fetch(`${BASE}${n}.json`, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(`${n}.json: ${r.status}`); return r.json(); });
Promise.all([pega(CFG.arquivo), pega('mudancas').catch(() => [])]).then(([dados, m]) => {
  ITENS = dados.map((o) => ({ ...o, dias: diasAte(o.prazo), sit: situacaoHoje(o) }));
  MUDANCAS = m;
  controles();
  tudo();
}).catch((e) => {
  console.error(e);
  for (const x of ['grafico-prazos', 'cards-abertas', 'meses', 'grafico-grupos']) falha(id(x));
});

// Os gráficos medem a largura da caixa: redesenha quando a largura muda.
let larguraAntes = window.innerWidth;
let espera = 0;
window.addEventListener('resize', () => {
  if (window.innerWidth === larguraAntes || !ITENS.length) return;
  larguraAntes = window.innerWidth;
  clearTimeout(espera);
  espera = setTimeout(() => { graficoPrazos(); graficoGrupos(); }, 150);
});
})();
