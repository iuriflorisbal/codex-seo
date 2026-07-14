#!/usr/bin/env node

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const skillRoot = path.join(root, '.agents', 'skills', 'seo-auditor');
const scripts = [
  'seo-scan-local.js',
  'pagespeed-audit.js',
  'serp-google-cse.js',
].map((name) => path.join(skillRoot, 'scripts', name));

function run(command, args, options = {}) {
  return spawnSync(command, args, { encoding: 'utf8', ...options });
}

function check(condition, message) {
  assert.ok(condition, message);
  process.stdout.write(`✓ ${message}\n`);
}

const skill = fs.readFileSync(path.join(skillRoot, 'SKILL.md'), 'utf8');
const frontmatter = skill.match(/^---\r?\n([\s\S]*?)\r?\n---/);
check(frontmatter, 'SKILL.md possui frontmatter YAML');
const keys = [...frontmatter[1].matchAll(/^([a-z_]+):/gm)].map((match) => match[1]);
assert.deepStrictEqual(keys, ['name', 'description']);
check(/^name: seo-auditor$/m.test(frontmatter[1]), 'nome da skill corresponde ao diretório');
check(/^description: .{80,}$/m.test(frontmatter[1]), 'descrição contém escopo e gatilhos');
check(skill.split(/\r?\n/).length < 500, 'SKILL.md permanece abaixo de 500 linhas');

const openaiYaml = fs.readFileSync(path.join(skillRoot, 'agents', 'openai.yaml'), 'utf8');
check(/display_name: "SEO Auditor"/.test(openaiYaml), 'openai.yaml possui display_name');
check(/default_prompt: ".*\$seo-auditor/.test(openaiYaml), 'prompt padrão menciona $seo-auditor');

const plugin = JSON.parse(fs.readFileSync(path.join(root, '.codex-plugin', 'plugin.json'), 'utf8'));
check(plugin.name === 'codex-seo', 'manifesto possui nome estável');
check(/^\d+\.\d+\.\d+$/.test(plugin.version), 'versão do plugin usa semver');
check(plugin.skills === './.agents/skills/', 'manifesto aponta para a skill do projeto');
check(fs.existsSync(path.join(root, plugin.skills, 'seo-auditor', 'SKILL.md')), 'caminho de skills do plugin existe');
check(!JSON.stringify(plugin).includes('[TODO:'), 'manifesto não possui placeholders');

const marketplace = JSON.parse(fs.readFileSync(path.join(root, '.agents', 'plugins', 'marketplace.json'), 'utf8'));
const entry = marketplace.plugins.find((item) => item.name === 'codex-seo');
check(entry && entry.source.source === 'url', 'marketplace aponta para fonte Git');
check(entry.policy.installation === 'AVAILABLE' && entry.policy.authentication === 'ON_INSTALL', 'marketplace possui políticas obrigatórias');

for (const script of scripts) {
  const result = run(process.execPath, ['--check', script]);
  assert.strictEqual(result.status, 0, result.stderr);
  process.stdout.write(`✓ sintaxe válida: ${path.basename(script)}\n`);
}

const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'seo-auditor-'));
try {
  fs.writeFileSync(path.join(fixture, 'index.html'), '<!doctype html><html><head><title>Teste</title></head><body><h1>Teste</h1><img src="foto.jpg"><script type="application/ld+json">{}</script></body></html>', 'utf8');
  const scan = run(process.execPath, [scripts[0]], { cwd: fixture });
  assert.strictEqual(scan.status, 0, scan.stderr);
  const report = fs.readFileSync(path.join(fixture, 'seo', 'relatorio-local.md'), 'utf8');
  check(report.includes('imagem(ns) sem atributo alt'), 'scanner identifica imagem sem alt');
  check(!report.includes('script(s) externo(s) potencialmente bloqueante(s)'), 'scanner não marca JSON-LD inline como bloqueante');
} finally {
  fs.rmSync(fixture, { recursive: true, force: true });
}

const invalidStrategy = run(process.execPath, [scripts[1], 'https://example.com', 'tablet']);
check(invalidStrategy.status === 1 && invalidStrategy.stderr.includes('Estratégia inválida'), 'PageSpeed rejeita estratégia inválida sem acessar a rede');

const pageSpeedFixture = fs.mkdtempSync(path.join(os.tmpdir(), 'seo-pagespeed-'));
try {
  const pageSpeed = run(process.execPath, ['--require', path.join(__dirname, 'mock-pagespeed-fetch.js'), scripts[1], 'https://example.com', 'mobile'], { cwd: pageSpeedFixture });
  assert.strictEqual(pageSpeed.status, 0, pageSpeed.stderr);
  const pageSpeedReport = fs.readFileSync(path.join(pageSpeedFixture, 'seo', 'relatorio-pagespeed.md'), 'utf8');
  const pageSpeedActions = fs.readFileSync(path.join(pageSpeedFixture, 'seo', 'pagespeed-acoes.md'), 'utf8');
  check(pageSpeedReport.includes('2400 ms (FAST)') && pageSpeedReport.includes('0.08 (FAST)'), 'PageSpeed separa dados de campo e formata Core Web Vitals');
  check(pageSpeedActions.includes('Recursos bloqueiam a renderização'), 'PageSpeed gera lista de ações');
} finally {
  fs.rmSync(pageSpeedFixture, { recursive: true, force: true });
}

const missingCseEnv = { ...process.env };
delete missingCseEnv.GOOGLE_CSE_KEY;
delete missingCseEnv.GOOGLE_CSE_CX;
const missingCse = run(process.execPath, [scripts[2], 'teste'], { env: missingCseEnv });
check(missingCse.status === 1 && missingCse.stderr.includes('GOOGLE_CSE_KEY'), 'CSE exige credenciais por ambiente');

const cseFixture = fs.mkdtempSync(path.join(os.tmpdir(), 'seo-cse-'));
try {
  const cse = run(process.execPath, ['--require', path.join(__dirname, 'mock-cse-fetch.js'), scripts[2], 'palavra teste', 'Cidade/UF'], {
    cwd: cseFixture,
    env: { ...process.env, GOOGLE_CSE_KEY: 'test-key', GOOGLE_CSE_CX: 'test-cx' },
  });
  assert.strictEqual(cse.status, 0, cse.stderr);
  const cseReport = fs.readFileSync(path.join(cseFixture, 'seo', 'concorrentes-palavra-teste-cidade-uf.md'), 'utf8');
  check(cseReport.includes('conteúdo externo não confiável'), 'CSE rotula resultados externos como não confiáveis');
  check(cseReport.includes('Resultado \\[teste\\] \\*externo\\*'), 'CSE escapa metacaracteres Markdown');
} finally {
  fs.rmSync(cseFixture, { recursive: true, force: true });
}

process.stdout.write('\nTodos os testes passaram.\n');
