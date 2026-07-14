# Instruções do projeto para Codex

Sempre que o usuário pedir SEO, otimização para Google, ranqueamento, metatags, schema, conteúdo on-page, sitemap, robots, Core Web Vitals, Lighthouse, PageSpeed, análise de concorrentes, content gap, Google Search Console, CTR ou performance relacionada a SEO, use a skill `seo-auditor`.

## Regras permanentes

- Não alterar layout visual sem autorização explícita.
- Não remover classes CSS existentes sem necessidade.
- Não trocar biblioteca visual do projeto sem autorização.
- Não inventar dados da empresa, endereço, telefone, avaliações, certificações, preços ou prêmios.
- Preservar compatibilidade com HTML, PHP, CSS, JS, Bootstrap, Tailwind, jQuery e bibliotecas já usadas no projeto.
- Antes de aplicar mudanças relevantes, gerar relatório dentro de `/seo/`.
- Aplicar automaticamente apenas correções seguras de SEO técnico, sem mudar identidade visual.
- Quando a análise depender de dados externos, concorrentes, Search Console ou PageSpeed, indicar a fonte usada e as limitações.

## Desenvolvimento desta skill

- Tratar `.agents/skills/seo-auditor/` como fonte canônica da habilidade e evitar cópias divergentes.
- Manter o frontmatter de `SKILL.md` somente com `name` e `description`.
- Atualizar `agents/openai.yaml`, `.codex-plugin/plugin.json` e a documentação quando o escopo público mudar.
- Não incluir chaves de API, exports privados do Search Console nem caches de clientes no repositório.
- Executar `npm test` antes de commit ou publicação.
- Registrar revisões relevantes da própria skill em `/seo/` antes de alterar o pacote.

## Chamadas rápidas sugeridas

- `rodar SEO local sem mexer no layout`
- `usar $seo-auditor no modo local`
- `usar $seo-auditor no modo pagespeed para https://seudominio.com.br`
- `usar $seo-auditor no modo competitors para "palavra-chave" em "cidade/UF"`
- `rodar SEO completo com PageSpeed para https://seudominio.com.br e palavra-chave "..."`
- `analisar export do Google Search Console`
