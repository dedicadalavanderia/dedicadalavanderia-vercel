// Pagina em espanhol /es/ (29/11/2026; o dono as 15h38: 839 "aprovado", 838 "ok"): PUBLICA a pagina 6433 (rascunho -> publicada, sem mudar
// o conteudo), grava o rodape v5 (link "Espanol") no widget custom_html-6 e na copia 2533, limpa o cache e confere sem login.
// So grava se as shas de antes forem as esperadas. Ritmo: dedRL. Resultado em window.__jobESPUB.
(() => {
if (window.__jobESPUB && window.__jobESPUB.feito === false) return 'ja em andamento: nada feito';
window.__jobESPUB = {inicio: new Date().toLocaleTimeString('pt-BR'), feito: false, etapa: '', res: {}};
(async () => {
  const J = window.__jobESPUB;
  const BASE = 'https://raw.githubusercontent.com/dedicadalavanderia/dedicadalavanderia-vercel/577128e6f21c89bf9b57b57c0d4133022ce9a535/orcamento_04-11/';
  const PG = 6433, SHA_PG = '3685e2fd49fae92f', LINK = 'https://dedicadalavanderia.com.br/es/';
  const W_DE = '3b2500a60d1bd5d4', W_PARA = 'c6516ca39caf1191', P_DE = 'cc3fa093e078e4ae', P_PARA = '759ddec4b91084af';
  try {
    J.etapa = 'baixar';
    const w = await fetch(BASE + 'rodape_widget_v5_29-11.txt', {cache: 'no-store', credentials: 'omit'}).then(r => r.text());
    const p = await fetch(BASE + 'rodape_previa_v5_29-11.txt', {cache: 'no-store', credentials: 'omit'}).then(r => r.text());
    if ((await dedSha16(w)) !== W_PARA || (await dedSha16(p)) !== P_PARA) throw new Error('rodape baixado com sha diferente');
    J.etapa = 'nonce';
    const rn = await dedRL('/wp-admin/admin-ajax.php?action=rest-nonce', {credentials: 'include'});
    const nn = (await rn.text()).trim();
    if (rn.status !== 200 || !/^[0-9a-f]{10}$/.test(nn)) throw new Error('nonce: ' + rn.status);
    sessionStorage.setItem('ded_nonce', nn);
    const H = {'X-WP-Nonce': nn, 'Content-Type': 'application/json'};
    const lerW = async (id) => (await dedRL('/wp-json/wp/v2/widgets/' + id + '?context=edit', {headers: H, credentials: 'include'})).json();
    const gravW = async (id, corpo) => { const r = await dedRL('/wp-json/wp/v2/widgets/' + id, {method: 'POST', headers: H, credentials: 'include', body: JSON.stringify(corpo)}); return r.status; };
    J.etapa = 'conferir antes';
    const pg = await dedLer2('pages', PG);
    const w6 = await lerW('custom_html-6');
    const s6 = await dedSha16((((w6 || {}).instance || {}).raw || {}).content || '');
    const p0 = await dedLer2('pages', 2533);
    J.res.antes = {pg: [pg.sha, pg.st, pg.slug], w6: [s6, w6.sidebar], p2533: [p0.sha, p0.st]};
    if (pg.sha !== SHA_PG || (pg.st !== 'draft' && pg.st !== 'publish')) throw new Error('pagina 6433 diferente do esperado');
    if (s6 !== W_DE && s6 !== W_PARA) throw new Error('widget diferente do esperado: ' + s6);
    if (p0.sha !== P_DE && p0.sha !== P_PARA) throw new Error('2533 diferente do esperado: ' + p0.sha);
    J.etapa = 'publicar';
    if (pg.st === 'draft') {
      const r = await dedRL('/wp-json/wp/v2/pages/' + PG, {method: 'POST', headers: H, credentials: 'include', body: JSON.stringify({status: 'publish'})});
      const j = await r.json();
      J.res.pub = {status: r.status, st: j.status, link: j.link, slug: j.slug};
      if (j.status !== 'publish' || j.link !== LINK) throw new Error('publicacao: ' + JSON.stringify(J.res.pub));
      const re = await dedLer2('pages', PG);
      J.res.pub.relido = [re.sha, re.st];
      if (re.sha !== SHA_PG || re.st !== 'publish') throw new Error('releitura da 6433 nao bate');
    } else { J.res.pub = 'ja estava publicada'; }
    J.etapa = 'rodape';
    if (s6 !== W_PARA) {
      const st = await gravW('custom_html-6', {instance: {raw: Object.assign({}, w6.instance.raw, {content: w})}});
      const r6 = await lerW('custom_html-6');
      const s = await dedSha16(((r6.instance || {}).raw || {}).content || '');
      J.res.w6 = [st, s, s === W_PARA, r6.sidebar];
      if (s !== W_PARA) throw new Error('custom_html-6 nao ficou');
    } else { J.res.w6 = 'ja estava'; }
    J.etapa = '2533';
    if (p0.sha !== P_PARA) {
      const g = await dedGravar2('pages', 2533, p, P_PARA);
      J.res.p2533 = g;
      if (!g || !g.ok) throw new Error('2533 nao ficou: ' + JSON.stringify(g).slice(0, 200));
    } else { J.res.p2533 = 'ja estava'; }
    J.etapa = 'cache';
    J.res.cache = (await dedRL('/wp-admin/index.php?nfd_purge_all=1', {credentials: 'include'})).status;
    J.etapa = 'conferencia sem login';
    const h = await dedRL('/es/?nc=' + Date.now(), {credentials: 'omit', cache: 'no-store'});
    const t = await h.text();
    J.res.es = {status: h.status, final: h.url.replace(location.origin, '').split('?')[0], title: (t.match(/<title>([^<]*)/) || [])[1], canonical: (t.match(/rel="canonical" href="([^"]+)"/) || [])[1],
      robots: (t.match(/name=['"]robots['"] content=['"]([^'"]+)/) || [])[1], h1: (t.match(/<h1/g) || []).length, lang_es: (t.match(/lang="es"/g) || []).length,
      cru: (t.match(/\[preco/g) || []).length, fotos: (t.match(/ded-es-foto/g) || []).length, rodape: /\/es\/" hreflang="es" lang="es">Espa/.test(t)};
    const h2 = await dedRL('/?nc=' + Date.now(), {credentials: 'omit', cache: 'no-store'});
    const t2 = await h2.text();
    J.res.inicio = {status: h2.status, rodape: /\/es\/" hreflang="es" lang="es">Espa/.test(t2)};
    J.etapa = 'fim';
  } catch (e) { J.erro = String(e); }
  J.feito = true; J.fim = new Date().toLocaleTimeString('pt-BR');
})();
return 'iniciado';
})()
