# Acerta · landing page

Landing page do Acerta, inteligência de mercado para a indústria de materiais de construção, feita como peça de portfólio de UX/UI.
É uma página de conceito: as telas do produto aparecem em estrutura (skeleton animado), sem números, marcas ou preços, e os mapas e distribuições são ilustrativos.
Site estático, sem etapa de build: HTML, CSS e JavaScript puros, com GSAP (ScrollTrigger, SplitText, Flip) e Lenis copiados em `vendor/`, na mesma base da LP do Acompanha.

## Rodar

```bash
python3 -m http.server 8765
```

Depois abra http://localhost:8765.

## Estrutura

- `index.html`: todas as seções e o conteúdo
- `css/style.css`: tokens do arquivo de produto (navy #183358, âmbar #A85B0C, Plus Jakarta Sans e Inter) e layout
- `js/main.js`: motor do zoom em canvas, interações e motion
- `js/brazil-map.js`: mapa do Brasil por UF (@svg-maps/brazil, CC BY 4.0)
- `vendor/`: GSAP, Lenis e fontes locais
- `docs/superpowers/specs/`: documento de design

## Peças interativas

1. **Zoom contínuo** (hero + descida + subida): inspirado em *Powers of Ten* (Eames, 1977). Uma câmera única desce do Brasil a um estado, à categoria, a uma loja e ao registro de compra; depois sobe numa onda que acende as lojas do país e assenta no painel. Loja, registro e painel aparecem em estrutura.
2. **Manifesto**: as palavras acendem com a rolagem.
3. **Teste "Onde foi parar o seu produto?"**: três estimativas (cobertura, faixa de preço, ranking) ao lado do lugar em que o dado medido entraria.
4. **Produto em estrutura**: drill-down Brasil → estado → categoria → classificação → gaveta do produto base, com mapa que enquadra o estado e ordenação FLIP da lista.
5. **Radar**: marcas sem nome, com a sua destacada, reordenadas com FLIP ao trocar o recorte.
6. **Análise de IA auditável**: frases em estrutura que se escrevem linha a linha e apontam o indicador que as sustenta.
7. **Amostra**: controle que deixa o mapa mais nítido conforme cresce a amostra.
8. **Privacidade e método**: seis princípios, cada um com uma microanimação que o demonstra.
9. **Modo case** (tecla N): marcadores sobre a página explicam as decisões de design.

Tudo respeita `prefers-reduced-motion`: a câmera passa a cortar entre os enquadramentos e os skeletons param de pulsar.
Nada é enviado pelo formulário.
