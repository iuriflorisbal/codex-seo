# Revisão da skill `seo-auditor`

Data da revisão: 14/07/2026

## Escopo

Revisar a estrutura da skill, instruções operacionais, referências, scripts auxiliares, documentação de instalação e preparo para distribuição no GitHub, sem alterar o layout visual de projetos que usem a habilidade.

## Diagnóstico inicial

### Pontos fortes

- Escopo de SEO técnico, on-page, performance, concorrentes e Search Console bem definido.
- Regras explícitas para não inventar dados e não alterar identidade visual.
- Separação por modos (`local`, `pagespeed`, `competitors`, `gsc` e `full`).
- Scripts auxiliares sem dependências npm externas.
- Relatórios e caches separados em `/seo/`.

### Lacunas encontradas

- Ausência de `agents/openai.yaml` para apresentação e prompt padrão da skill.
- Ausência de manifesto de plugin para distribuição instalável.
- Documentação descreve apenas cópia para projetos e não diferencia instalação global e local.
- Não há validação automatizada no repositório nem integração contínua.
- O scanner local pode sinalizar falsos positivos em scripts inline/JSON-LD e não distingue ausência de `width` e `height`.
- Os scripts que consultam APIs não possuem timeout uniforme nem mensagens de falha suficientemente orientadas à correção.
- A análise de Search Console não registra claramente diferenças de agregação, período e dimensões.
- A referência de dados estruturados precisa reforçar que marcação válida não garante rich result.
- O fluxo não define de forma estrita quais correções podem ser aplicadas automaticamente.

## Plano de correção

1. Enxugar e tornar o `SKILL.md` mais operacional, com entradas, saídas, gates e critérios de segurança.
2. Atualizar referências com fontes primárias e limitações atuais.
3. Corrigir robustez e falsos positivos dos scripts.
4. Adicionar metadados da skill e manifesto de plugin.
5. Reescrever a documentação pública com instalação global, por projeto e via plugin/installer.
6. Adicionar validação automatizada, testes locais e workflow de CI.
7. Executar validação estrutural, testes dos scripts e revisão final do diff.

## Fontes primárias consultadas

- OpenAI, documentação de skills do Codex.
- Google Search Central, diretrizes de dados estruturados e canonicalização.
- Google PageSpeed Insights API e documentação de Core Web Vitals.
- Google Search Console, documentação do relatório de desempenho.

As recomendações externas podem mudar. A skill deve registrar a fonte e a data da coleta sempre que uma auditoria depender de dados da web ou de APIs.

## Resultado da revisão

### Alterações concluídas

- `SKILL.md` reescrito com modos, entradas, saídas, gates de segurança e leitura progressiva de referências.
- Metadados de interface adicionados em `agents/openai.yaml`.
- Referências atualizadas para SEO local, dados estruturados, Core Web Vitals, concorrentes e Search Console.
- Lista de fontes primárias adicionada para impedir recomendações desatualizadas ou sem origem.
- Scanner local corrigido para reduzir falsos positivos em JSON-LD/scripts inline e distinguir ausência de `width` e `height`.
- Script PageSpeed atualizado com validação de URL/estratégia, timeout, separação CrUX/Lighthouse, LCP/INP/CLS e geração de ações.
- Script Google CSE atualizado com timeout, slug seguro, escape Markdown e rotulagem de conteúdo externo não confiável.
- Manifesto de plugin e marketplace GitHub adicionados.
- README público, licença MIT e instaladores para escopo global e de projeto adicionados.
- Testes automatizados e workflow GitHub Actions adicionados para Node.js 18, 20 e 22.

### Validação executada

- `npm test`: aprovado.
- Sintaxe dos três scripts Node.js: aprovada.
- Scanner local: aprovado em fixture isolada.
- PageSpeed: fluxo de sucesso aprovado com resposta simulada; validação de estratégia aprovada.
- Google CSE: fluxo de sucesso e ausência de credenciais aprovados com resposta simulada.
- Instalador PowerShell: aprovado em diretório temporário dentro do workspace.
- Busca por placeholders e padrões comuns de segredos: nenhum valor sensível encontrado; a única ocorrência de `[TODO:` pertence ao próprio teste preventivo.

### Limitações da validação

- O validador Python oficial do `skill-creator`/`plugin-creator` não pôde ser executado porque não há Python funcional instalado. Os mesmos campos essenciais, caminhos, semver, políticas e placeholders foram validados pelos testes Node.js do repositório.
- O Bash não está disponível neste Windows; `install-skill.sh` foi revisado, mas a execução deve ser confirmada pelo CI Linux.
- A chamada real ao PageSpeed alcançou a API, que respondeu HTTP 429 por cota sem chave. O tratamento do erro funcionou; a geração completa foi coberta por mock determinístico.

## Fontes verificadas em 14/07/2026

- https://developers.openai.com/codex/skills/
- https://developers.openai.com/codex/plugins/build/
- https://developers.google.com/search/docs/appearance/structured-data/sd-policies
- https://developers.google.com/search/docs/crawling-indexing/canonicalization
- https://developers.google.com/speed/docs/insights/v5/about
- https://developers.google.com/speed/docs/insights/v5/reference
- https://web.dev/articles/defining-core-web-vitals-thresholds
- https://support.google.com/webmasters/answer/17011364

## Publicação

O pacote está pronto para commit. A publicação remota depende da criação do repositório `iuriflorisbal/codex-seo` e de um meio autenticado de push; o GitHub CLI não está instalado neste computador e o conector disponível não oferece criação de repositórios.
