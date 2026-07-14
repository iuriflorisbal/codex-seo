# Análise de Google Search Console

## Contexto obrigatório

Registrar antes da análise:

- propriedade e tipo (`Domínio` ou `Prefixo de URL`);
- período e período de comparação;
- tipo de pesquisa (`web`, `imagem`, `vídeo` ou `notícias`);
- filtros de país, dispositivo, aparência e consulta;
- dimensão exportada (`consultas`, `páginas`, `datas` ou combinação disponível);
- agregação por propriedade ou página.

## Cuidados de interpretação

- CTR é cliques divididos por impressões no mesmo recorte.
- Posição média representa a posição superior observada dentro da agregação; não é um ranking fixo.
- Totais podem mudar entre agregação por propriedade e por página.
- Consultas anonimizadas e limites de exportação podem impedir que a soma das linhas corresponda ao total.
- Comparar períodos equivalentes e considerar sazonalidade, mudança de marca, dispositivo e país.
- Priorizar tendências de cliques e impressões antes de concluir por posição isolada.

## Heurísticas de oportunidade

- Alta impressão e CTR abaixo de páginas/consultas comparáveis: revisar alinhamento entre intenção, title, snippet e conteúdo.
- Posição média próxima da primeira página: confirmar estabilidade, intenção e relevância antes de priorizar.
- Duas páginas para consultas próximas: investigar intenção, canonical, links internos e histórico antes de rotular canibalização.
- Queda: segmentar por página, consulta, dispositivo, país e aparência; correlacionar com alterações e datas conhecidas.

Registrar fórmulas, filtros e limiares usados no relatório para permitir reprodução.
