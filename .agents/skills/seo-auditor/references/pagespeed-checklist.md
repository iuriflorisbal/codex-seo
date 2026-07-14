# PageSpeed e Core Web Vitals

## Separar as fontes de dados

- Dados de campo (CrUX): usuários reais e janela móvel; podem faltar para URLs com pouco tráfego.
- Dados de laboratório (Lighthouse): execução simulada; variam com rede, localização, servidor e terceiros.
- Diagnósticos: oportunidades técnicas que precisam ser confirmadas no código.

Não misturar valores de campo e laboratório na mesma conclusão sem rotulá-los.

## Core Web Vitals de campo

Avaliar no percentil 75:

| Métrica | Bom | Precisa melhorar | Ruim |
|---|---:|---:|---:|
| LCP | até 2,5 s | acima de 2,5 s até 4 s | acima de 4 s |
| INP | até 200 ms | acima de 200 ms até 500 ms | acima de 500 ms |
| CLS | até 0,1 | acima de 0,1 até 0,25 | acima de 0,25 |

Usar TBT como aproximação diagnóstica de responsividade em laboratório, não como substituto de INP.

## Diagnósticos comuns

- recurso LCP grande, tardio ou descoberto tarde;
- lazy loading aplicado ao elemento acima da dobra;
- imagens sem dimensões e mudanças inesperadas de layout;
- JavaScript longo, terceiros e tarefas no thread principal;
- CSS ou fontes bloqueando renderização;
- cache e compressão inadequados no servidor;
- excesso de DOM, componentes ou bibliotecas;
- erros de rede e console.

## Gate antes de corrigir

- Identificar o elemento LCP antes de preload ou mudança de lazy loading.
- Confirmar dimensões reais antes de escrever `width`/`height`.
- Confirmar ordem e dependências antes de adicionar `defer` ou `async`.
- Confirmar uso e política de privacidade antes de remover scripts de terceiros.
- Medir novamente após a mudança e registrar as condições.

Mudanças de cache, compressão, CDN, imagem em massa, fonte e biblioteca exigem aprovação ou responsável de infraestrutura/conteúdo.
