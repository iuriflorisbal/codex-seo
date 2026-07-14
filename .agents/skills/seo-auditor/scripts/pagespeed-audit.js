#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const inputUrl = process.argv[2];
const requestedStrategy = process.argv[3];
const allowedStrategies = new Set(['mobile', 'desktop']);

if (!inputUrl) {
  console.error('Uso: node pagespeed-audit.js <url-http(s)> [mobile|desktop]');
  process.exit(1);
}

let targetUrl;
try {
  targetUrl = new URL(inputUrl);
  if (!['http:', 'https:'].includes(targetUrl.protocol)) throw new Error('protocolo inválido');
} catch {
  console.error('URL inválida. Informe uma URL pública iniciada por http:// ou https://.');
  process.exit(1);
}

if (requestedStrategy && !allowedStrategies.has(requestedStrategy)) {
  console.error('Estratégia inválida. Use mobile ou desktop.');
  process.exit(1);
}

if (typeof fetch !== 'function') {
  console.error('Este script requer Node.js 18 ou superior.');
  process.exit(1);
}

const strategies = requestedStrategy ? [requestedStrategy] : ['mobile', 'desktop'];
const apiKey = process.env.PAGESPEED_API_KEY || '';
const timeoutMs = Number(process.env.PAGESPEED_TIMEOUT_MS || 90000);
const outDir = path.join(process.cwd(), 'seo', 'pagespeed');
fs.mkdirSync(outDir, { recursive: true });

function score(scoreValue) {
  return typeof scoreValue === 'number' ? Math.round(scoreValue * 100) : null;
}

function auditValue(audits, id) {
  const audit = audits && audits[id];
  return audit ? (audit.displayValue || audit.numericValue || audit.scoreDisplayMode || 'n/a') : 'n/a';
}

function fieldMetric(metrics, id, divisor = 1, unit = '') {
  const metric = metrics && metrics[id];
  if (!metric) return null;
  const percentile = typeof metric.percentile === 'number' ? metric.percentile / divisor : null;
  return { percentile, unit, category: metric.category || 'UNKNOWN' };
}

function fieldData(data) {
  const page = data.loadingExperience || {};
  const origin = data.originLoadingExperience || {};
  const selected = page.metrics && Object.keys(page.metrics).length ? page : origin;
  const source = selected === page ? 'url' : (selected === origin && origin.metrics ? 'origem' : 'indisponível');
  const metrics = selected.metrics || {};
  return {
    source,
    overallCategory: selected.overall_category || 'NONE',
    lcp: fieldMetric(metrics, 'LARGEST_CONTENTFUL_PAINT_MS', 1, 'ms'),
    inp: fieldMetric(metrics, 'INTERACTION_TO_NEXT_PAINT', 1, 'ms'),
    cls: fieldMetric(metrics, 'CUMULATIVE_LAYOUT_SHIFT_SCORE', 100, ''),
  };
}

async function fetchJson(endpoint) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(endpoint, { signal: controller.signal });
    if (!response.ok) {
      const body = (await response.text()).slice(0, 1500);
      throw new Error(`PageSpeed respondeu HTTP ${response.status}: ${body}`);
    }
    return await response.json();
  } catch (error) {
    if (error && error.name === 'AbortError') throw new Error(`PageSpeed excedeu o timeout de ${timeoutMs} ms.`);
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

async function run(strategy) {
  const endpoint = new URL('https://www.googleapis.com/pagespeedonline/v5/runPagespeed');
  endpoint.searchParams.set('url', targetUrl.href);
  endpoint.searchParams.set('strategy', strategy);
  endpoint.searchParams.set('locale', 'pt-BR');
  for (const category of ['performance', 'accessibility', 'best-practices', 'seo']) {
    endpoint.searchParams.append('category', category);
  }
  if (apiKey) endpoint.searchParams.set('key', apiKey);

  console.log(`Consultando PageSpeed (${strategy}): ${targetUrl.href}`);
  const data = await fetchJson(endpoint);
  fs.writeFileSync(path.join(outDir, `pagespeed-${strategy}.json`), JSON.stringify(data, null, 2), 'utf8');

  const lighthouse = data.lighthouseResult || {};
  const categories = lighthouse.categories || {};
  const audits = lighthouse.audits || {};
  const summary = {
    url: targetUrl.href,
    strategy,
    fetchedAt: new Date().toISOString(),
    lighthouseVersion: lighthouse.lighthouseVersion || null,
    scores: {
      performance: score(categories.performance && categories.performance.score),
      accessibility: score(categories.accessibility && categories.accessibility.score),
      bestPractices: score(categories['best-practices'] && categories['best-practices'].score),
      seo: score(categories.seo && categories.seo.score),
    },
    labMetrics: {
      fcp: auditValue(audits, 'first-contentful-paint'),
      lcp: auditValue(audits, 'largest-contentful-paint'),
      tbt: auditValue(audits, 'total-blocking-time'),
      cls: auditValue(audits, 'cumulative-layout-shift'),
      speedIndex: auditValue(audits, 'speed-index'),
    },
    fieldData: fieldData(data),
    opportunities: Object.values(audits)
      .filter((audit) => audit && audit.details && ['opportunity', 'diagnostic'].includes(audit.details.type))
      .filter((audit) => audit.score !== 1 && audit.title)
      .slice(0, 30)
      .map((audit) => ({
        id: audit.id,
        title: audit.title,
        displayValue: audit.displayValue || '',
        score: audit.score,
      })),
  };

  fs.writeFileSync(path.join(outDir, `summary-${strategy}.json`), JSON.stringify(summary, null, 2), 'utf8');
  return summary;
}

function cell(value) {
  return String(value ?? 'n/a').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

function formatField(metric) {
  if (!metric || metric.percentile === null) return 'indisponível';
  return `${metric.percentile}${metric.unit ? ` ${metric.unit}` : ''} (${metric.category})`;
}

function report(summaries) {
  const lines = ['# Relatório PageSpeed', '', `- URL: ${targetUrl.href}`, `- Coleta: ${new Date().toISOString()}`, ''];
  for (const summary of summaries) {
    lines.push(`## ${summary.strategy === 'mobile' ? 'Mobile' : 'Desktop'}`, '');
    lines.push('| Categoria Lighthouse | Nota |', '|---|---:|');
    lines.push(`| Performance | ${summary.scores.performance ?? 'n/a'} |`);
    lines.push(`| Accessibility | ${summary.scores.accessibility ?? 'n/a'} |`);
    lines.push(`| Best Practices | ${summary.scores.bestPractices ?? 'n/a'} |`);
    lines.push(`| SEO | ${summary.scores.seo ?? 'n/a'} |`, '');
    lines.push('### Dados de campo (CrUX, percentil 75)', '');
    lines.push(`Fonte disponível: **${summary.fieldData.source}**; avaliação geral: **${summary.fieldData.overallCategory}**.`, '');
    lines.push('| Core Web Vital | Valor |', '|---|---:|');
    lines.push(`| LCP | ${formatField(summary.fieldData.lcp)} |`);
    lines.push(`| INP | ${formatField(summary.fieldData.inp)} |`);
    lines.push(`| CLS | ${formatField(summary.fieldData.cls)} |`, '');
    lines.push('### Dados de laboratório (Lighthouse)', '');
    lines.push('| Métrica | Valor |', '|---|---:|');
    lines.push(`| FCP | ${cell(summary.labMetrics.fcp)} |`);
    lines.push(`| LCP | ${cell(summary.labMetrics.lcp)} |`);
    lines.push(`| TBT | ${cell(summary.labMetrics.tbt)} |`);
    lines.push(`| CLS | ${cell(summary.labMetrics.cls)} |`);
    lines.push(`| Speed Index | ${cell(summary.labMetrics.speedIndex)} |`, '');
  }
  lines.push('## Limitações', '', '- Dados de laboratório podem variar entre execuções.', '- Dados de campo podem estar ausentes e representam uma janela agregada, não esta execução.', '- Diagnósticos devem ser confirmados no código antes de qualquer alteração.', '');
  return `${lines.join('\n')}\n`;
}

function actions(summaries) {
  const lines = ['# Ações sugeridas pelo PageSpeed', '', '> Triagem automatizada. Identificar o recurso e validar dependências antes de aplicar.', ''];
  for (const summary of summaries) {
    lines.push(`## ${summary.strategy === 'mobile' ? 'Mobile' : 'Desktop'}`, '');
    if (!summary.opportunities.length) {
      lines.push('- Nenhuma oportunidade relevante retornada.', '');
      continue;
    }
    lines.push('| Diagnóstico | Valor | Status |', '|---|---|---|');
    for (const item of summary.opportunities) {
      lines.push(`| ${cell(item.title)} | ${cell(item.displayValue)} | Validar no projeto |`);
    }
    lines.push('');
  }
  return `${lines.join('\n')}\n`;
}

(async () => {
  try {
    const summaries = [];
    for (const strategy of strategies) summaries.push(await run(strategy));
    fs.writeFileSync(path.join(process.cwd(), 'seo', 'relatorio-pagespeed.md'), report(summaries), 'utf8');
    fs.writeFileSync(path.join(process.cwd(), 'seo', 'pagespeed-acoes.md'), actions(summaries), 'utf8');
    console.log('Relatórios gerados em /seo/relatorio-pagespeed.md e /seo/pagespeed-acoes.md.');
  } catch (error) {
    console.error(error && error.message ? error.message : String(error));
    process.exit(1);
  }
})();
