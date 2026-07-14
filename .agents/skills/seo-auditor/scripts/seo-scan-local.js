#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const root = process.cwd();
const outDir = path.join(root, 'seo');
const extensions = new Set(['.html', '.htm', '.php']);
const ignored = new Set([
  'node_modules', '.git', 'vendor', 'dist', 'build', '.next', '.nuxt', 'coverage', 'seo',
  ...String(process.env.SEO_SCAN_IGNORE || '').split(',').map((item) => item.trim()).filter(Boolean),
]);

fs.mkdirSync(outDir, { recursive: true });

function walk(directory, files = []) {
  for (const item of fs.readdirSync(directory, { withFileTypes: true })) {
    if (item.isSymbolicLink()) continue;
    if (item.isDirectory()) {
      if (!ignored.has(item.name)) walk(path.join(directory, item.name), files);
    } else if (extensions.has(path.extname(item.name).toLowerCase())) {
      files.push(path.join(directory, item.name));
    }
  }
  return files;
}

function tags(content, name) {
  return content.match(new RegExp(`<${name}\\b[^>]*>`, 'gi')) || [];
}

function attribute(tag, name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = tag.match(new RegExp(`\\b${escaped}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return match ? (match[1] ?? match[2] ?? match[3] ?? '') : null;
}

function hasBooleanAttribute(tag, name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`\\b${escaped}(?:\\s*=|\\s|/?>)`, 'i').test(tag);
}

function attrEquals(tag, name, expected) {
  const value = attribute(tag, name);
  return value !== null && value.toLowerCase() === expected.toLowerCase();
}

function attrHasToken(tag, name, expected) {
  const value = attribute(tag, name);
  return value !== null && value.toLowerCase().split(/\s+/).includes(expected.toLowerCase());
}

function scanFile(file) {
  const content = fs.readFileSync(file, 'utf8');
  const relative = path.relative(root, file).split(path.sep).join('/');
  const issues = [];
  const add = (priority, message) => issues.push({ priority, message });

  const htmlTags = tags(content, 'html');
  const metaTags = tags(content, 'meta');
  const linkTags = tags(content, 'link');
  const imageTags = tags(content, 'img');
  const scriptTags = tags(content, 'script');

  if (!/<title\b[^>]*>[\s\S]*?\S[\s\S]*?<\/title>/i.test(content)) add('Importante', 'Title ausente ou vazio.');
  if (!metaTags.some((tag) => attrEquals(tag, 'name', 'description') && String(attribute(tag, 'content') || '').trim())) {
    add('Importante', 'Meta description ausente ou vazia.');
  }
  if (!linkTags.some((tag) => attrHasToken(tag, 'rel', 'canonical'))) {
    add('Verificar', 'Canonical não encontrado; confirmar se a estratégia de duplicidade exige canonical explícito.');
  }
  if (!htmlTags.some((tag) => String(attribute(tag, 'lang') || '').trim())) add('Importante', 'Atributo lang não encontrado no elemento html.');
  if (!metaTags.some((tag) => attrEquals(tag, 'name', 'viewport'))) add('Importante', 'Meta viewport não encontrada.');

  const h1Count = tags(content, 'h1').length;
  if (h1Count === 0) add('Importante', 'Heading principal H1 não encontrado.');
  if (h1Count > 1) add('Verificar', `${h1Count} elementos H1 encontrados; confirmar hierarquia e intenção.`);
  if (!tags(content, 'main').length) add('Oportunidade', 'Elemento main não encontrado; revisar semântica do conteúdo principal.');

  const missingAlt = imageTags.filter((tag) => attribute(tag, 'alt') === null).length;
  const missingWidth = imageTags.filter((tag) => attribute(tag, 'width') === null).length;
  const missingHeight = imageTags.filter((tag) => attribute(tag, 'height') === null).length;
  if (missingAlt) add('Importante', `${missingAlt} imagem(ns) sem atributo alt.`);
  if (missingWidth) add('Oportunidade', `${missingWidth} imagem(ns) sem width; confirmar dimensões reais.`);
  if (missingHeight) add('Oportunidade', `${missingHeight} imagem(ns) sem height; confirmar dimensões reais.`);

  const blockingScripts = scriptTags.filter((tag) => {
    if (attribute(tag, 'src') === null) return false;
    if (hasBooleanAttribute(tag, 'defer') || hasBooleanAttribute(tag, 'async')) return false;
    return !attrEquals(tag, 'type', 'module');
  }).length;
  if (blockingScripts) add('Verificar', `${blockingScripts} script(s) externo(s) potencialmente bloqueante(s); validar dependências antes de alterar.`);

  if (!metaTags.some((tag) => attrEquals(tag, 'property', 'og:title'))) add('Oportunidade', 'Open Graph og:title não encontrado.');
  if (!metaTags.some((tag) => attrEquals(tag, 'name', 'twitter:card'))) add('Oportunidade', 'Twitter Card não encontrada.');
  if (!scriptTags.some((tag) => attrEquals(tag, 'type', 'application/ld+json'))) {
    add('Verificar', 'JSON-LD não encontrado; confirmar se existe tipo aplicável à página.');
  }

  const robotsNoindex = metaTags.some((tag) =>
    attrEquals(tag, 'name', 'robots') && /(?:^|,)\s*noindex\b/i.test(String(attribute(tag, 'content') || '')),
  );
  if (robotsNoindex) add('Crítico', 'Meta robots contém noindex; confirmar se é intencional para este ambiente.');

  return { file: relative, issues };
}

function escapeCell(value) {
  return String(value).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

const files = walk(root).sort();
const results = files.map(scanFile);
const issueCount = results.reduce((sum, result) => sum + result.issues.length, 0);
const lines = [
  '# Relatório SEO local — triagem automatizada',
  '',
  `- Data: ${new Date().toISOString()}`,
  `- Raiz: ${root}`,
  `- Arquivos analisados: ${files.length}`,
  `- Sinais encontrados: ${issueCount}`,
  '',
  '> Este scanner usa heurísticas sobre o código-fonte. Confirmar cada sinal no HTML renderizado e no contexto do projeto antes de editar.',
  '',
];

for (const result of results) {
  lines.push(`## ${result.file}`, '');
  if (!result.issues.length) {
    lines.push('- Nenhum sinal básico encontrado pelo scanner.', '');
    continue;
  }
  lines.push('| Prioridade | Sinal |', '|---|---|');
  for (const issue of result.issues) lines.push(`| ${issue.priority} | ${escapeCell(issue.message)} |`);
  lines.push('');
}

if (!files.length) lines.push('Nenhum arquivo HTML, HTM ou PHP foi encontrado fora dos diretórios ignorados.', '');

fs.writeFileSync(path.join(outDir, 'relatorio-local.md'), `${lines.join('\n')}\n`, 'utf8');
console.log(`Relatório gerado em /seo/relatorio-local.md (${files.length} arquivo(s), ${issueCount} sinal(is)).`);
