# Padrões de dados estruturados

Usar JSON-LD quando apropriado e validar o tipo específico na documentação atual do Google e no Schema.org.

## Regras comuns

- Representar o conteúdo principal e visível da página.
- Usar somente dados confirmados e atuais.
- Incluir propriedades obrigatórias do recurso pretendido.
- Não marcar conteúdo oculto, irrelevante, falso ou criado apenas no JSON-LD.
- Não assumir que marcação válida gera rich result ou melhora ranking.
- Testar com Rich Results Test quando o tipo tiver recurso compatível e revisar no Search Console após publicação.

## Organization

Usar para a organização ou marca. Campos comuns: `name`, `url`, `logo` e `sameAs`. Confirmar URLs e identidade antes de escrever.

## LocalBusiness

Usar para negócio com localização/atendimento local quando o subtipo for realmente aplicável. Confirmar `name`, `url`, `telephone`, `address`, `geo`, horários e `areaServed`. Não inventar nem inferir dados ausentes.

## Product

Usar em página de produto real. Confirmar `name`, `description`, `image`, `brand` e os requisitos do recurso pretendido. Incluir `offers`, preço, disponibilidade e avaliações somente quando reais, visíveis e atualizados.

## FAQPage

Usar apenas quando perguntas e respostas completas estiverem visíveis e o tipo fizer sentido semântico. Verificar a documentação atual antes de prometer elegibilidade: a disponibilidade de recursos de FAQ no Google é restrita e pode mudar.

## BreadcrumbList

Usar quando a página fizer parte de uma hierarquia de navegação real. Manter posições, nomes e URLs coerentes com o caminho visível ou lógico do site.
