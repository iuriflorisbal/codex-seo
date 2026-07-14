# Checklist SEO local

## Rastreabilidade e indexação

- Confirmar status HTTP, indexabilidade e ambiente antes de sugerir mudanças.
- Revisar `robots.txt`, meta robots e `X-Robots-Tag`; não usar `robots.txt` como canonicalização.
- Verificar canonical quando houver URLs duplicadas ou muito semelhantes. Não inserir URL pública por suposição.
- Verificar sitemap com URLs absolutas, canônicas e indexáveis. Sitemap é um sinal, não garantia de rastreamento ou indexação.

## Metadados

- Manter `<title>` descritivo e específico por página, sem repetição artificial de palavras-chave.
- Manter meta description coerente com o conteúdo e a intenção; tratar como sugestão de snippet, não texto garantido na SERP.
- Revisar Open Graph e Twitter Card quando compartilhamento social fizer parte do escopo.
- Não declarar ausência de canonical como erro universal: confirmar a estratégia de duplicidade do site.

## Headings e conteúdo

- Usar um heading principal claro na maioria das páginas e uma hierarquia lógica de H2/H3.
- Não alterar headings usados por seletores ou componentes sem verificar CSS e JavaScript.
- Não usar headings apenas para aparência visual.
- Conferir alinhamento entre intenção, title, heading principal e conteúdo visível.
- Evitar conteúdo repetitivo, keyword stuffing e texto criado apenas para mecanismo de busca.

## Semântica e links

- Usar `header`, `main`, `section`, `article`, `nav` e `footer` quando representarem a função real do bloco.
- Manter texto de link descritivo e destino funcional.
- Usar botão para ação e link para navegação, preservando o comportamento existente.
- Revisar links internos para páginas canônicas e relevantes.

## Imagens

- Escrever texto alternativo útil para imagens informativas e `alt=""` para imagens decorativas.
- Definir `width` e `height` somente com dimensões ou proporção verificáveis.
- Usar lazy loading abaixo da primeira dobra; não aplicá-lo automaticamente ao provável elemento LCP.
- Validar `decoding="async"` e formatos alternativos no contexto do projeto.

## Dados estruturados

- Preferir JSON-LD quando aplicável.
- Representar conteúdo visível e dados confirmados.
- Verificar propriedades obrigatórias na documentação do tipo específico.
- Validar sintaxe e elegibilidade, sem prometer rich result ou melhoria de ranking.

## Evidência

- Registrar arquivo/URL, trecho ou seletor, severidade, impacto provável e forma de validação.
- Marcar como `não verificável` todo item que dependa do HTML renderizado, servidor ou dado externo indisponível.
