// Pagina em espanhol /es/ (29/11/2026, passo 38; 831 "ok"): cria a PREVIA em rascunho (pagina nova, slug "es", titulo final,
// Yoast). Nada no ar muda. Conteudo baixado do ramo temporario pelo commit e conferido pela sha. Ritmo: dedRL.
// Resultado em window.__jobESP.
(() => {
if (window.__jobESP && window.__jobESP.feito === false) return 'ja em andamento: nada feito';
window.__jobESP = {inicio: new Date().toLocaleTimeString('pt-BR'), feito: false, etapa: '', res: {}};
(async () => {
  const J = window.__jobESP;
  const SLUG = "es", TITULO = "Lavander\u00eda y tintorer\u00eda en Florian\u00f3polis, con retiro y entrega gratis", SHA = "5e79293659219b11", RAW = "https://raw.githubusercontent.com/dedicadalavanderia/dedicadalavanderia-vercel/a3ad1701908fc992e574bd922a243df0759f45ac/orcamento_04-11/es_v1_29-11.txt";
  const Y_TIT = "Lavander\u00eda en Florian\u00f3polis: retiro y entrega | Dedicada", Y_DESC = "Lavadero de ropa y tintorer\u00eda en Florian\u00f3polis. Retiro y entrega gratis en hoteles y departamentos de los barrios de la ruta. WhatsApp en espa\u00f1ol.";
  const faixa = (h) => { const b = (h.match(/<body[^>]*class="([^"]*)"/) || [])[1] || ''; const h1 = [...h.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map(m => m[1].replace(/<[^>]+>/g, '').trim()); return {titulo_escondido: /qode-title-hidden/.test(b), h1}; };
  try {
    J.etapa = 'baixar';
    const conteudo = await fetch(RAW, {cache: 'no-store'}).then(r => r.text());
    J.res.baixado = {len: conteudo.length, sha: await dedSha16(conteudo)};
    if (J.res.baixado.sha !== SHA) throw new Error('sha do arquivo baixado diferente');
    J.etapa = 'nonce';
    const rn = await dedRL('/wp-admin/admin-ajax.php?action=rest-nonce', {credentials: 'include'});
    const n = (await rn.text()).trim();
    if (!/^[a-f0-9]{10}$/.test(n)) throw new Error('nonce invalido (sem sessao do WordPress?)');
    sessionStorage.setItem('ded_nonce', n);
    const H = {'X-WP-Nonce': n};
    J.etapa = 'redirection';
    const rd = await dedRL('/wp-json/redirection/v1/redirect?filterBy%5Burl%5D=%2Fes&per_page=100', {headers: H, credentials: 'include'}).then(r => r.json());
    const regras = (rd.items || []).filter(x => /^\/es\/?$/.test(x.url)).map(x => [x.id, x.url, x.action_data && x.action_data.url, x.enabled, x.action_code]);
    J.res.redirection = {total_com_es: (rd.items || []).length, exatas: regras};
    if (regras.length) throw new Error('regra do Redirection em /es/: ' + JSON.stringify(regras));
    J.etapa = 'slug';
    const st = 'publish,draft,pending,private,future';
    for (const t of ['pages', 'posts']) {
      const j = await dedRL(`/wp-json/wp/v2/${t}?slug=${SLUG}&status=${st}&context=edit&_fields=id,status`, {headers: H, credentials: 'include'}).then(r => r.json());
      if (!Array.isArray(j)) throw new Error('resposta estranha ao checar slug em ' + t);
      if (j.length) throw new Error('slug ocupado em ' + t + ': ' + JSON.stringify(j));
    }
    J.etapa = 'post';
    const r = await dedRL('/wp-json/wp/v2/pages', {method: 'POST', headers: Object.assign({'Content-Type': 'application/json'}, H), credentials: 'include',
      body: JSON.stringify({title: TITULO, slug: SLUG, status: 'draft', parent: 0, template: '', comment_status: 'closed', ping_status: 'closed', content: conteudo})});
    const pag = await r.json();
    J.res.post = {status: r.status, id: pag.id, st: pag.status, slug: pag.slug};
    if (!pag.id) throw new Error('POST sem id: ' + JSON.stringify(pag).slice(0, 200));
    J.etapa = 'reler';
    const re = await dedLer2('pages', pag.id);
    J.res.relido = {sha: re.sha, len: re.len, st: re.st, slug: re.slug, title: re.title, ok: re.sha === SHA && re.st === 'draft'};
    if (!J.res.relido.ok) throw new Error('releitura nao bate: ' + JSON.stringify(J.res.relido));
    J.etapa = 'yoast';
    J.res.yoast = await dedYoast2(pag.id, Y_TIT, Y_DESC);
    J.etapa = 'previa';
    const hp = await dedRL('/?page_id=' + pag.id + '&preview=true', {credentials: 'include'}).then(r => r.text());
    J.res.faixa = faixa(hp);
    const miolo = (hp.split('ded-trilha')[1] || '').split('ded-es-local')[0];
    J.res.whats_com_texto = (hp.match(/wa\.me\/5548984280639\?text=/g) || []).length;
    J.res.amp038_conteudo = miolo.split('&#038;').length - 1;
    J.res.shortcode_cru = (miolo.match(/\[preco[^\]]*\]/g) || []).length;
    J.res.precos = [...miolo.matchAll(/data-label="Desde">([^<]{0,40})/g)].map(m => m[1].trim()).slice(0, 12);
    J.res.lang_es = (miolo.match(/lang="es"/g) || []).length;
    J.res.html_lang = (hp.match(/<html[^>]*lang="([^"]+)"/) || [])[1];
    J.res.title_tag = (hp.match(/<title>([^<]*)<\/title>/) || [])[1];
    J.res.previa = '/?page_id=' + pag.id + '&preview=true';
    J.etapa = 'fim';
  } catch (e) { J.erro = String(e); }
  J.feito = true; J.fim = new Date().toLocaleTimeString('pt-BR');
})();
return 'iniciado';
})()
