# Acerta · landing page

Landing page do Acerta, inteligência de mercado para a indústria de materiais de construção, feita como peça de portfólio de UX/UI.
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

1. **Zoom contínuo** (hero + descida + subida): inspirado em *Powers of Ten* (Eames, 1977). Uma câmera única desce do Brasil a São Paulo, à categoria, a uma loja, à nota fiscal e à linha do SKU; depois sobe numa onda que acende as lojas do país e assenta no painel Visão nacional. Régua de escala e breadcrumbs com os níveis do produto.
2. **Manifesto**: as palavras acendem com a rolagem.
3. **Teste "Onde foi parar o seu produto?"**: três apostas (cobertura, faixa de preço, ranking) contra o dado das notas.
4. **Produto vivo**: drill-down Brasil → estado → categoria → classificação → gaveta do produto base, com mapa que enquadra o estado e ordenação da lista.
5. **Radar de mercado**: liderança, Top 3 e canal direto/indireto, com reordenação FLIP ao trocar o recorte.
6. **Análise de IA auditável**: texto escrito ao vivo; cada frase aponta o indicador que a sustenta.
7. **Ciclo Acerta + Acompanha**: simulador de adesão que deixa o mapa mais nítido e mostra o ganho das lojas.
8. **Privacidade e método**: seis princípios, cada um com uma microanimação que o demonstra.
9. **Monte seu recorte**: configurador categorias × estados que preenche o formulário.
10. **Modo case** (tecla N): marcadores sobre a página explicam as decisões de design.

Tudo respeita `prefers-reduced-motion`: a câmera passa a cortar entre os enquadramentos, sem coreografia.
Dados de exemplo; nada é enviado.
