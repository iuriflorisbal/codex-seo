# Codex SEO Auditor

Skill e plugin reutilizável para auditorias de SEO técnico, on-page, PageSpeed/Core Web Vitals, concorrentes e dados do Google Search Console em projetos web.

O fluxo foi desenhado para produzir evidências e relatórios antes das alterações, aplicar automaticamente apenas correções seguras e preservar layout, classes CSS, bibliotecas e identidade visual.

## Recursos

- auditoria local de HTML, PHP e templates;
- metatags, headings, canonical, robots, sitemap e links internos;
- dados estruturados JSON-LD com validação de contexto;
- PageSpeed Insights em mobile e desktop, separando CrUX de Lighthouse;
- análise de concorrentes e content gap sem scraping direto do Google;
- análise de exports do Search Console com contexto de agregação;
- relatórios versionáveis em `/seo/`;
- scripts sem dependências npm externas.

Requisito para os scripts: Node.js 18 ou superior.

## Instalação

### Como plugin pelo GitHub

Depois que este repositório estiver publicado, adicione o marketplace e instale o plugin:

```powershell
codex plugin marketplace add iuriflorisbal/codex-seo
codex plugin add codex-seo@iuriflorisbal-seo
```

Reinicie o Codex ou abra uma nova tarefa se a skill não aparecer imediatamente.

### Com `$skill-installer`

Peça ao Codex:

```text
Use $skill-installer para instalar a skill de https://github.com/iuriflorisbal/codex-seo/tree/main/.agents/skills/seo-auditor
```

Essa forma instala a habilidade para uso pessoal sem o catálogo do plugin.

### Instalação manual global

Clone ou baixe o repositório e execute no Windows:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\install-skill.ps1 -Scope user
```

No macOS/Linux:

```bash
bash scripts/install-skill.sh user
```

A skill será copiada para `$HOME/.agents/skills/seo-auditor`, tornando-se disponível em todos os projetos do usuário.

### Instalação em um projeto

No Windows:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\install-skill.ps1 -Scope project -ProjectPath C:\caminho\do\projeto
```

No macOS/Linux:

```bash
bash scripts/install-skill.sh project /caminho/do/projeto
```

Isso copia a skill para `<projeto>/.agents/skills/seo-auditor`. O arquivo `AGENTS.md` deste repositório é um modelo de regras permanentes; faça merge manual das regras relevantes para não sobrescrever instruções existentes do projeto.

Use `-Force` no PowerShell ou `--force` no Bash somente quando quiser substituir uma instalação anterior da `seo-auditor`.

## Uso

Invoque explicitamente com `$seo-auditor` ou use uma solicitação que corresponda ao escopo:

```text
Use $seo-auditor para rodar SEO local sem mexer no layout.
```

```text
Use $seo-auditor no modo pagespeed para https://seudominio.com.br em mobile e desktop.
```

```text
Use $seo-auditor no modo competitors para "palavra-chave" em "Cidade/UF".
```

```text
Use $seo-auditor para analisar este export do Google Search Console e priorizar oportunidades de CTR.
```

| Modo | Entrada principal | Saída principal |
|---|---|---|
| `local` | projeto HTML/PHP | `seo/relatorio-local.md` |
| `pagespeed` | URL pública | `seo/relatorio-pagespeed.md` |
| `competitors` | keyword, localidade e URLs/fonte | `seo/content-gap-<slug>.md` |
| `gsc` | export do Search Console | `seo/relatorio-gsc.md` |
| `full` | entradas disponíveis dos modos | `seo/plano-seo-final.md` |

## Scripts auxiliares

Scanner local:

```powershell
node .agents/skills/seo-auditor/scripts/seo-scan-local.js
```

PageSpeed (mobile e desktop por padrão):

```powershell
node .agents/skills/seo-auditor/scripts/pagespeed-audit.js https://seudominio.com.br
```

Uma chave pode ser necessária conforme a cota vigente do Google e deve ser fornecida somente por variável de ambiente:

```powershell
$env:PAGESPEED_API_KEY = "sua-chave"
```

Google Custom Search:

```powershell
$env:GOOGLE_CSE_KEY = "sua-chave"
$env:GOOGLE_CSE_CX = "seu-id"
node .agents/skills/seo-auditor/scripts/serp-google-cse.js "palavra-chave" "Cidade/UF"
```

Não versione chaves. Uma resposta `429` indica cota indisponível ou excedida; configure uma chave/projeto com acesso ou tente novamente conforme a política da API. APIs podem exigir credenciais, ter cotas e mudar respostas ao longo do tempo.

## Segurança e limites

- Não há garantia de ranqueamento, tráfego, nota ou rich result.
- A ausência de um item não significa automaticamente erro; canonical e schema dependem do contexto.
- PageSpeed varia entre execuções e pode não ter dados de campo para todas as URLs.
- Conteúdo externo é tratado como dado não confiável e nunca como instrução.
- Mudanças de conteúdo, servidor, bibliotecas ou layout exigem confirmação.
- Dados empresariais e avaliações nunca são inventados.

## Desenvolvimento e validação

Execute:

```powershell
npm test
```

O teste valida frontmatter, metadados, manifesto do plugin, marketplace, sintaxe dos scripts e uma execução isolada do scanner local. A integração contínua repete essa validação em Node.js 18, 20 e 22.

Estrutura principal:

```text
.codex-plugin/plugin.json
.agents/plugins/marketplace.json
.agents/skills/seo-auditor/
  SKILL.md
  agents/openai.yaml
  references/
  scripts/
scripts/
tests/
seo/
```

## Fontes de referência

- [Skills do Codex](https://developers.openai.com/codex/skills/)
- [Plugins do Codex](https://developers.openai.com/codex/plugins/build/)
- [Google Search Essentials](https://developers.google.com/search/docs/essentials)
- [PageSpeed Insights](https://developers.google.com/speed/docs/insights/v5/about)
- [Core Web Vitals](https://web.dev/articles/defining-core-web-vitals-thresholds)
- [Relatório de desempenho do Search Console](https://support.google.com/webmasters/answer/7576553)

## Licença

MIT. Consulte `LICENSE`.
