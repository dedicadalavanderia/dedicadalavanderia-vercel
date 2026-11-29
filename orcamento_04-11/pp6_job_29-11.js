// Politica de privacidade v6 (29/11/2026): Microsoft Clarity. O dono as 16h41: "entrei no clarity [...] pode fazer as alteracoes necessarias".
// Le a pagina 6068, so grava se a sha for a esperada, rele, limpa o cache e confere sem login. Resultado em window.__jobPP6.
(() => {
if (window.__jobPP6 && window.__jobPP6.feito === false) return 'ja em andamento: nada feito';
window.__jobPP6 = {inicio: new Date().toLocaleTimeString('pt-BR'), feito: false, etapa: '', res: {}};
(async () => {
  const J = window.__jobPP6;
  const RAW = 'https://raw.githubusercontent.com/dedicadalavanderia/dedicadalavanderia-vercel/d6a77ebb7b0f8a475fb4d4aefee8afd6d9f8e458/orcamento_04-11/privacidade_v6_29-11.txt';
  const PG = 6068, DE = '715bced0c69a9871', PARA = '8933e7d7c54969b0';
  try {
    J.etapa = 'baixar';
    const novo = await fetch(RAW, {cache: 'no-store', credentials: 'omit'}).then(r => r.text());
    if ((await dedSha16(novo)) !== PARA) throw new Error('conteudo baixado com sha diferente');
    J.etapa = 'nonce';
    const rn = await dedRL('/wp-admin/admin-ajax.php?action=rest-nonce', {credentials: 'include'});
    const nn = (await rn.text()).trim();
    if (rn.status !== 200 || !/^[0-9a-f]{10}$/.test(nn)) throw new Error('nonce: ' + rn.status);
    sessionStorage.setItem('ded_nonce', nn);
    J.etapa = 'conferir antes';
    const p0 = await dedLer2('pages', PG);
    J.res.antes = [p0.sha, p0.st, p0.slug];
    if (p0.st !== 'publish' || (p0.sha !== DE && p0.sha !== PARA)) throw new Error('pagina 6068 diferente do esperado: ' + p0.sha);
    J.etapa = 'gravar';
    if (p0.sha !== PARA) {
      const g = await dedGravar2('pages', PG, novo, PARA);
      J.res.gravou = g;
      if (!g || !g.ok) throw new Error('nao ficou: ' + JSON.stringify(g).slice(0, 200));
    } else { J.res.gravou = 'ja estava'; }
    J.etapa = 'cache';
    J.res.cache = (await dedRL('/wp-admin/index.php?nfd_purge_all=1', {credentials: 'include'})).status;
    J.etapa = 'conferencia sem login';
    const h = await dedRL('/politica-de-privacidade/?nc=' + Date.now(), {credentials: 'omit', cache: 'no-store'});
    const t = await h.text();
    J.res.sem_login = {status: h.status, clarity: (t.match(/Microsoft Clarity/g) || []).length, data: /29 de novembro de 2026/.test(t), clck: /_clck/.test(t), erroPhp: /Fatal error|Parse error/.test(t), h1: (t.match(/<h1/g) || []).length};
    J.etapa = 'fim';
  } catch (e) { J.erro = String(e); }
  J.feito = true; J.fim = new Date().toLocaleTimeString('pt-BR');
})();
return 'iniciado';
})()
