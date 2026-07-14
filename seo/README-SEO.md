# Pasta SEO

Esta pasta é usada pela skill `seo-auditor` para salvar relatórios, caches e arquivos de apoio.

Arquivos comuns:

- `relatorio-local.md`
- `relatorio-pagespeed.md`
- `relatorio-concorrentes-[keyword].md`
- `content-gap-[keyword].md`
- `plano-seo-final.md`
- `alteracoes-aplicadas.md`
- `revisao-skill.md`

Subpastas:

- `pagespeed/`: JSONs e resumos do PageSpeed Insights.
- `serp-cache/`: resultados brutos de SERP/API.
- `schemas/`: schemas JSON-LD sugeridos ou aplicados.
- `examples/`: exemplos de chamadas.

Os arquivos JSON brutos de PageSpeed e SERP podem conter respostas grandes e variáveis. O `.gitignore` deste repositório não os versiona por padrão; relatórios Markdown e resumos permanecem revisáveis.

Não salvar neste diretório chaves de API, tokens, exports privados de clientes ou dados pessoais sem uma decisão explícita de segurança e versionamento.
