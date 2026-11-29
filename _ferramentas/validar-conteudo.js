#!/usr/bin/env node
/* Arquivo Vivo · validação de questões, simulados e ferramentas de correção.
   Uso: node _ferramentas/validar-conteudo.js        (na raiz do repositório)
   Confere as regras de correção descritas em CLAUDE.md. Erros (✗) precisam ser corrigidos antes de publicar;
   avisos (!) pedem uma olhada humana. Sai com código 1 se houver erro. */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const p1src = fs.readFileSync(path.join(raiz, 'conteudo/1-periodo.js'), 'utf8');
let erros = 0, avisos = 0;
const erro = m => { erros++; console.log('  ✗ ' + m); };
const aviso = m => { avisos++; console.log('  ! ' + m); };

// lê um literal de array/objeto começando em "abre", respeitando strings
function literal(s, abre){
  const ab = s[abre], fe = ab === '[' ? ']' : '}';
  let d = 0, str = null;
  for(let k = abre; k < s.length; k++){
    const c = s[k];
    if(str){ if(c === '\\'){ k++; continue; } if(c === str) str = null; continue; }
    if(c === "'" || c === '"' || c === '`'){ str = c; continue; }
    if(c === ab) d++; else if(c === fe){ d--; if(!d) return s.slice(abre, k + 1); }
  }
  throw new Error('literal sem fim');
}
const avalia = (s, marca) => { const i = s.indexOf(marca); if(i < 0) return null; return eval('(' + literal(s, s.indexOf(marca[marca.length - 1] === '[' ? '[' : '{', i + marca.length - 1)) + ')'); };

// o avaliador por conceitos do próprio site
global.window = {};
const a0 = html.indexOf('// ===== Avaliação de respostas abertas por conceitos (AVA) =====');
const a1 = html.indexOf('// --- Ferramenta: Conversor para Linguagem Científica ---');
eval(html.slice(a0, a1));
const AVA = window.AVA;

// conteúdo do 1º semestre
let P1 = {};
{ const w = {avP1Instalar: c => { P1 = c; }}; const doc = {getElementById:()=>null, querySelectorAll:()=>[], querySelector:()=>null, addEventListener(){}, createElement:()=>({style:{}, appendChild(){}, setAttribute(){}}), head:{appendChild(){}}, body:{appendChild(){}}};
  try{ new Function('window', 'document', 'avP1Instalar', p1src)(w, doc, w.avP1Instalar); }catch(e){ aviso('não consegui ler conteudo/1-periodo.js: ' + e.message); } }

const semPra = (txt, onde) => { if(/(^|[\s(“"])pra(\s|$)/i.test(txt)) erro(`${onde}: usa "pra" (use "para")`); };

// 1. questões objetivas (simulados e estilo prova)
console.log('\n1. Questões objetivas');
function objetivas(lista, rotulo, prova){
  lista.forEach((q, i) => {
    const onde = `${rotulo} #${i + 1} (${q.tema || ''})`;
    if(q.pede || q.confira) return; // questão de roteiro, não é objetiva
    if(!q.p || !Array.isArray(q.o)) return erro(`${onde}: sem enunciado ou alternativas`);
    if(prova && q.o.length !== 5) erro(`${onde}: estilo prova precisa de 5 alternativas (tem ${q.o.length})`);
    if(new Set(q.o.map(x => String(x).trim().toLowerCase())).size !== q.o.length) erro(`${onde}: alternativas repetidas`);
    if(!(Number.isInteger(q.c) && q.c >= 0 && q.c < q.o.length)) erro(`${onde}: gabarito fora das alternativas`);
    if(!q.w || q.w.length < 20) erro(`${onde}: falta a explicação (w) do gabarito`);
    if(prova && /\bPORQUE\b/.test(q.p) !== !!q.fixa) erro(`${onde}: asserção-razão (PORQUE) precisa de fixa:true, e só ela`);
    if(q.wo !== undefined){
      if(!Array.isArray(q.wo) || q.wo.length !== q.o.length) erro(`${onde}: wo precisa ter uma explicação por alternativa`);
      else q.wo.forEach((x, k) => { if(k === q.c ? x !== null : !(typeof x === 'string' && x.length >= 20)) erro(`${onde}: wo[${k}] ${k === q.c ? 'deve ser null (é a correta)' : 'sem explicação de por que está errada'}`); });
    }
    if(q.chave !== undefined && !(typeof q.chave === 'string' && q.chave.length >= 15 && q.chave.length <= 180)) erro(`${onde}: conceito-chave (chave) deve ter entre 15 e 180 caracteres`);
    semPra([q.p, q.w, q.chave || ''].concat(q.o, q.wo || []).join(' '), onde);
  });
}
const PE = avalia(html, 'const PROVA_ESTILO = {') || {};
Object.entries(PE).forEach(([k, l]) => { objetivas(l, 'PROVA_ESTILO ' + k, true); if(l.length !== 40) aviso(`PROVA_ESTILO ${k}: ${l.length} questões (o padrão é 40)`); });
let simIdx = 0; const reSim = /questoes:\s*\[/g; let m;
while((m = reSim.exec(html))){ const l = eval('(' + literal(html, m.index + m[0].length - 1) + ')'); objetivas(l, 'Simulado ' + (++simIdx), false); }
(P1.simulados || []).forEach(sm => objetivas(sm.questoes || [], sm.id, false));

// 2. exercícios de classificação
console.log('\n2. Exercícios de classificação');
for(const mm of html.matchAll(/^const ([A-Z]{2}_(?:OPCOES|POOL|ESTRUTURAS)) = (\[[^\n]*\]);/gm)) global[mm[1]] = eval(mm[2]);
for(const mm of html.matchAll(/^const ([A-Z]{2})_CENARIOS = \[/gm)){
  let l; try{ l = eval('(' + literal(html, mm.index + mm[0].length - 1) + ')'); }catch(e){ continue; }
  const ops = global[mm[1] + '_OPCOES'] || global[mm[1] + '_POOL'] || global[mm[1] + '_ESTRUTURAS'];
  l.forEach((c, i) => {
    const onde = `${mm[1]} #${i + 1}`;
    if(c.correta === undefined) return;
    if(ops && !ops.includes(c.correta)) erro(`${onde}: a resposta "${c.correta}" não está entre as opções`);
    if(!c.explicacao || c.explicacao.length < 20) erro(`${onde}: falta explicar por que a resposta é essa`);
    semPra([c.situacao, c.explicacao].join(' '), onde);
  });
}

// 3. discursivas e respostas abertas
console.log('\n3. Discursivas e respostas abertas');
function discursiva(q, onde, crits, modelo, tema){
  if(!crits || !crits.length) return erro(`${onde}: sem critérios de correção`);
  if(!modelo || modelo.length < 80) return erro(`${onde}: sem resposta modelo completa`);
  const a = AVA.analisar(modelo, crits, tema);
  if(a.alertas.length) erro(`${onde}: a resposta modelo dispara alerta de erro conceitual (${a.alertas.map(e => e.msg).join('; ')})`);
  a.itens.forEach(it => {
    if(it.st === 'manual') aviso(`${onde}: critério genérico, que a correção não consegue checar: "${it.c.slice(0, 70)}"`);
    else if(it.st === 'falta') erro(`${onde}: a resposta modelo não cobre o critério "${it.c.slice(0, 70)}" (faltou: ${it.faltou.slice(0, 4).join(', ')})`);
    else if(it.st !== 'ok') aviso(`${onde}: a resposta modelo cobre só em parte "${it.c.slice(0, 60)}" (faltou: ${it.faltou.slice(0, 4).join(', ')})`);
  });
  semPra([q.q || q.p || '', modelo].concat(crits).join(' '), onde);
}
const i0 = html.indexOf('var DISCURSIVAS = [');
const DS = eval('(' + literal(html, html.indexOf('[', i0)) + ')');
DS.concat(P1.discursivas || []).forEach(q => discursiva(q, 'Discursiva ' + q.id, q.crit, q.modelo, [q.tema, q.q, q.caso].join(' ')));
const td = html.indexOf('const TD = [');
eval('(' + literal(html, html.indexOf('[', td)) + ')').forEach((q, i) => discursiva(q, `Treino ${q.a} #${i + 1}`, q.k, q.m, q.a + ' ' + q.p));

// 4. conversor de linguagem científica: cada frase precisa de núcleo, e a sugestão precisa passar
console.log('\n4. Conversor de linguagem científica');
const F = eval('(' + literal(html, html.indexOf('[', html.indexOf('const FRASES = ['))) + ')');
const c0 = html.indexOf('// Núcleo de informação de cada frase'), c1 = html.indexOf("document.getElementById('corrigirBtn').addEventListener", c0);
eval(html.slice(c0, c1) + ';global.CONV_NUCLEO = CONV_NUCLEO; global.convAvaliar = convAvaliar; global.convHTML = convHTML;');
if(CONV_NUCLEO.length !== F.length) erro(`FRASES tem ${F.length} frases e CONV_NUCLEO tem ${CONV_NUCLEO.length}: cada frase nova precisa do seu núcleo, na mesma ordem`);
F.forEach((f, i) => { const r = convHTML(convAvaliar(f.sugestao, i)); if(r.classe !== 'good') erro(`Conversor #${i + 1}: a própria sugestão não passa na correção`); if(convHTML(convAvaliar(f.frase, i)).classe === 'good') erro(`Conversor #${i + 1}: a frase informal original passa como certa`); });

console.log(`\n${erros ? '✗' : '✓'} ${erros} erro(s), ${avisos} aviso(s).`);
process.exit(erros ? 1 : 0);
