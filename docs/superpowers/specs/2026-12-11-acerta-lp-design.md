# Acerta · landing page · design

Data: 2026-12-11 · Autor do produto e do design: lucas von · Status: aprovado para implementação

## 1. Intenção

O Acerta é inteligência de mercado para a indústria de materiais de construção de grande porte. A fabricante vende ao distribuidor e perde a visibilidade do que acontece depois: em que loja o produto chegou, quanto o concorrente vendeu na mesma prateleira, em qual faixa de preço o mercado gira. O Acerta mostra esse sell-out a partir das notas fiscais de compra das lojas, lidas pelo Acompanha, o app de compras usado pelas próprias lojas. O resultado é market size, share, ranking, cobertura de lojas, canal direto versus indireto, radar de concorrentes e análise por IA, com drill-down do Brasil ao estado, à categoria, à classificação e ao produto base (SKU).

A LP tem dois propósitos, e os dois valem igualmente. Ela precisa converter, levando a pessoa a agendar uma demonstração. E precisa funcionar como peça de portfólio de UX/UI do autor: muito motion, interatividade com propósito, acabamento profissional e uma ideia central memorável.

Persona: profissionais por volta dos 30 anos, homens e mulheres, em áreas comerciais, de trade marketing, inteligência de mercado ou BI de indústrias grandes. São fluentes em dashboards, céticos com promessas vagas e lidam com relatórios de distribuidor e planilhas de sell-in.

## 2. Conceito escolhido: zoom contínuo

A página se apoia em *Powers of Ten*, de Charles e Ray Eames (1977): uma câmera única que muda de escala sem cortes. O scroll desce do Brasil até a linha de uma nota fiscal e depois sobe de volta, mostrando que milhares dessas linhas formam o painel. O zoom traduz literalmente o drill-down do produto. A subida mostra a agregação, que é o valor do produto. O Acompanha aparece como a origem dos dados, ou seja, como motor da história, não como anexo.

### Abordagens consideradas

| Abordagem | O que é | Por que não (ou sim) |
|---|---|---|
| **A. Zoom contínuo** (escolhida) | Uma câmera de scroll do país à nota fiscal e de volta ao painel; testes interativos | É a mais memorável e a única que expressa o diferencial (sell-out na loja). É a mais cara: exige mapa vetorial e coreografia de câmera |
| B. Do ruído ao sinal | Planilhas e relatórios de distribuidor se organizam no painel | Repete o recurso central da LP do Acompanha (caos para ordem) e enfraquece a segunda peça do portfólio |
| C. A página é o produto | O hero é o painel e o scroll aplica recortes | Demonstra bem a UX, mas parece demo guiada e transmite menos grandeza. A ideia de o mapa terminar como painel real foi absorvida pelo A |

## 3. Objetivos, não objetivos e antiobjetivos

**Objetivos**
- Comunicar em até cinco segundos que o Acerta mostra o que acontece depois do distribuidor, na loja.
- Fazer a pessoa operar o produto (recortes, drill-down, radar, IA) sem login.
- Tornar o ciclo virtuoso Acerta e Acompanha tangível e desejável para a indústria.
- Servir de case: anotações de design ativáveis, como na LP do Acompanha.
- Converter para "Agendar demonstração".

**Não objetivos**
- Backend, dados reais, envio de formulário. Tudo fica no navegador, com dados fictícios coerentes com o protótipo.
- CMS, i18n, blog.
- Replicar a estrutura da LP do Acompanha seção a seção.

**Antiobjetivos** (falham mesmo que funcionem)
- Motion que esconde informação ou atrasa a leitura: toda animação precisa revelar uma relação (escala, agregação, comparação).
- Prints de dashboard como imagens. A interface é sempre HTML/SVG real e vivo.
- Visual de template SaaS genérico (gradientes roxos, ilustrações 3D de banco de imagens, "glassmorphism").
- Afirmações de produto não verificadas (número de lojas, precisão, conformidade legal) apresentadas como fato.
- Página que só funciona em desktop ou que trava em notebook corporativo.

## 4. Restrições

- **Stack:** HTML, CSS e JS sem framework, como na LP do Acompanha. GSAP + ScrollTrigger + SplitText + Lenis, servidos de `vendor/`. SVG para mapa e gráficos. Sem build obrigatório; deploy estático (Vercel).
- **Linguagem visual:** a do produto Acerta. Fundos `#fafafa`/`#fafaf9`/branco, navy `#183358` (primário) e `#2b4870`, navy claro `#c2cdde` para "presença/mercado", âmbar `#a85b0c` para canal indireto e alertas, divisores `#e5e5ea`. Tipografia Plus Jakarta Sans (display) e Inter (texto), as mesmas da família Acompanha. O verde `#10c28e` aparece apenas onde o Acompanha entra em cena, como assinatura do irmão.
- **Dados:** fictícios e consistentes com o arquivo "portfólio · dados fictícios" do Figma. "Sua marca" é a Alvenita; os concorrentes são Pedramix, Liganorte, Colatto, Unimassa, Vedraz, Cimbra e Nortecola; os produtos são Porcelanato Esmaltado e Piso Acetinado 60×60 (PB-3112); o mês é mai/26. O rodapé informa que são dados de exemplo.
- **Acessibilidade:** WCAG 2.2 AA. `prefers-reduced-motion` troca a câmera por cortes com cross-fade, mantendo todo o conteúdo. Teclado em todos os interativos. Números animados têm valor final no DOM para leitores de tela.
- **Performance:** LCP < 2,5 s em 4G; nada de vídeo pesado no hero; animações só em `transform`/`opacity`; o mapa é um único SVG otimizado.
- **Responsivo:** a câmera também existe no mobile, com enquadramentos próprios (não é o desktop reduzido).

## 5. Estrutura da página

A ordem é proposta. Os textos são rascunhos de tom, a ser refinados na implementação.

0. **Navegação fixa.** Logo acerta · O zoom · Teste · Produto · Acompanha · Recorte · toggle "Notas de design" · Entrar · Agendar demonstração.

1. **Hero: o país em pontos.** O mapa do Brasil é formado por milhares de pontos, um por loja, que respiram. Headline no espírito de "Você vende para o distribuidor. Quem decide é a loja." Subtítulo: o Acerta mostra o que acontece depois do distribuidor, loja por loja, nota por nota. CTAs: "Começar o zoom" (rola) e "Agendar demonstração". Uma HUD discreta de escala, inspirada na régua dos Eames, mostra a profundidade atual: `país · estado · categoria · loja · nota · SKU`. Ela usa os mesmos chips de recorte do produto.

2. **A descida (pinned, coração da página).** A câmera, guiada pelo scroll, faz cinco paradas, e cada uma tem uma frase curta:
   - Brasil → São Paulo (o estado se destaca; os outros esmaecem).
   - São Paulo → categoria Pisos e Porcelanatos (os pontos se recolorem por categoria).
   - → uma loja fictícia (o ponto vira o card da loja: nome, cidade, fornecedores).
   - → uma nota fiscal dessa loja (DANFE estilizado, citação visual do Acompanha).
   - → uma linha da nota: Piso Acetinado 60×60, quantidade, valor, fabricante. Aqui entra a virada: "Esta linha é tudo o que a sua indústria não via."

3. **A subida.** A linha se desprende e vira um ponto. Mil notas sobem juntas, como partículas, e se agregam em barras de share, ranking e cobertura. Os KPIs contam até os valores do protótipo (R$ 14,42 bi de market size, 5º de 11, 15,24% de share, 1.668/3.887 lojas). O mapa se reconstrói e o enquadramento se assenta no painel Visão nacional, recriado em HTML. Mensagem: "Milhões de notas. Uma tela."

4. **Teste: "Onde foi parar o seu produto?"** É o equivalente, para a indústria, do teste de dez segundos do Acompanha. A pessoa vê o que a fabricante sabe hoje: o sell-in ("vendemos 2,0 mi de Piso Acetinado aos distribuidores em SP"). Depois aposta, com controles diretos (sliders, seleção de estado no mapa), em três coisas: a cobertura de lojas, a faixa de preço em que o mercado concentra volume e o ranking no produto. A revelação anima a diferença entre o chute e o dado, por exemplo cobertura de 64,2%, mercado concentrado na faixa intermediária (50%) enquanto a indústria vende mais na faixa alta (55%), 3º de 5. Cada erro vira um insight escrito. Fecho: "Você acertou X de 3. O Acerta acerta todos."

5. **Explore o produto (drill-down vivo).** Painel interativo reduzido com o mapa de presença geográfica (9 de 27 estados no plano) e a lista de estados ordenável (dominância, maior oportunidade, tamanho de mercado, potencial de expansão). Clicar num estado desce para a categoria, a classificação e depois abre a gaveta do produto base (mercado, distribuição, faixas de preço, SKUs). Breadcrumbs e chips de recorte funcionam de verdade. Há também o estado "fora do plano" (Minas Gerais: "37 SKUs seus com giro"), um gancho comercial que vale mostrar.

6. **Radar de mercado.** "Posição nas lojas" (Top 1 versus Top 3) e "Como as lojas compram" (direto versus distribuidor) animam ao entrar na tela. A pessoa troca a categoria ou o estado (Santa Catarina · Argamassa Colante) e as barras se reordenam com FLIP. A Alvenita fica destacada como "sua marca".

7. **Análise de IA.** O bloco "Análise de IA" do produto se expande e se escreve ao vivo: 2 pontos de atenção, 2 avanços e 3 ações sugeridas. A pessoa troca o recorte e uma nova análise roteirizada é escrita. Cada afirmação aponta (hover) para o número do painel que a sustenta, o que torna a IA auditável. É um argumento de UX forte para esse público.

8. **O ciclo: Acerta + Acompanha.** Um simulador com um slider, "lojas da sua base usando o Acompanha", de 10% a 80%. À medida que sobe, o mapa ganha nitidez (pontos acendem), a faixa de confiança dos KPIs estreita e um contador mostra o que a loja ganha (tempo devolvido ao balcão, número já usado na LP do Acompanha). Modelo comercial atual: a indústria **recomenda** o Acompanha às suas lojas (divulgação), sem patrocínio nem desconto. Mensagem: recomendar o Acompanha melhora a operação das suas lojas e a sua visão do mercado. CTA "Conhecer o Acompanha" (link para a LP dele), com a transição de cor navy → verde.

9. **Privacidade e método.** Um bloco sóbrio, com afirmações firmes, que responde à objeção "vocês mostram meus dados aos concorrentes?". Pontos: fonte nas notas fiscais de compra das lojas, com consentimento da loja no Acompanha; anonimização da base (loja e preço individual nunca aparecem); dados exibidos sempre agregados; base legal e tratamento conforme a LGPD; tratamento de outliers e saneamento da base antes de qualquer indicador. Formato: quatro ou cinco cards curtos, cada um com uma microanimação que demonstra o princípio (por exemplo, nomes de lojas virando pontos indistintos; um outlier sendo filtrado de uma série). Números específicos (como o mínimo de lojas por recorte) só entram se o autor os fornecer.

10. **Monte seu recorte (no lugar de "Planos").** A contratação é por categoria × estado: a indústria escolhe as categorias que vende e os estados que quer analisar, e o orçamento depende dessa combinação. A seção vira um configurador: a pessoa seleciona categorias (chips) e estados (clicando no mapa ou por região) e vê, ao vivo, o escopo do recorte com dados fictícios, como market size coberto, lojas na amostra e concorrentes monitorados. Não há preço. O CTA "Receber proposta para este recorte" leva ao formulário com o recorte preenchido.

11. **Perguntas frequentes.** Acordeão.

12. **CTA final + formulário de demonstração.** Nome, empresa, cargo, e-mail corporativo e o recorte escolhido na seção 10 (editável). É uma página de portfólio, então nada é enviado, como no Acompanha.

13. **Rodapé.** "Acerta · proposta vX · Produto e design: lucas von" e o aviso de dados de exemplo.

**Camada "Notas de design".** O toggle na navegação sobrepõe anotações do autor a cada seção: decisão, referência e princípio. Exemplos: *Powers of Ten* (Eames) na descida; *overview first, zoom and filter, then details on demand* (Shneiderman, 1996) no drill-down; *small multiples* e densidade de dados (Tufte) no radar; FLIP (Paul Lewis) nas reordenações. É o que transforma a LP em case.

## 6. Motion: princípios

- Uma câmera, um espaço. Descida e subida acontecem no mesmo palco SVG/DOM, com transform de escala e posição. Não há troca de cena até o painel assentar.
- Scroll como timeline (ScrollTrigger com `scrub`) nas seções narrativas (1 a 3, 8). Gatilhos de entrada com easing `cubic-bezier(.22,1,.36,1)` nos componentes de produto (4 a 7).
- Os números sempre contam até o valor final e param no dado exato, sem arredondamento visual divergente.
- Microinterações de produto (hover em linha da tabela, chips, gaveta) fiéis ao protótipo, para o case mostrar o sistema e não só a página.
- Lenis para inércia, desligado com reduced motion.

## 7. O que fica com o implementador

- Fonte do SVG do mapa do Brasil por UF (pacote npm ou geojson simplificado de domínio público), verificando a licença.
- Geração dos pontos de loja: distribuição pseudoaleatória com semente fixa, ponderada pela densidade por estado.
- Divisão de arquivos JS por seção, nomes de classes e organização do CSS.
- Técnica das partículas da subida (SVG, Canvas 2D ou DOM), desde que mantenha 60 fps em notebook comum. Chamada do autor do documento: Canvas 2D para as partículas e SVG para o mapa.
- Textos finais de microcopy, dentro do tom definido.

## 8. Decisões do autor (respondidas em 2026-12-11)

1. **Ciclo:** por ora a indústria apenas recomenda o Acompanha às lojas. Patrocínio ou desconto estão em estudo e ficam fora da página.
2. **Privacidade e método:** a página pode afirmar com firmeza a anonimização da base, a agregação, a base legal (LGPD), o tratamento de dados e de outliers.
3. **Contratação:** não há planos nem módulos; o preço depende de categorias × estados (ou regiões). A seção de planos vira o configurador "Monte seu recorte".

**Chamadas feitas pelo autor do documento** (podem ser revistas): marca grafada em minúsculas ("acerta"), como na capa do Figma; apenas PT-BR; nome de loja e números de base fictícios; o "Assistente de IA" do produto entra como CTA secundário dentro da seção 7, não como seção própria; cargos da persona (comercial, trade, inteligência de mercado, BI) usados no campo "cargo" do formulário e no tom.
