# Análise do Rosedil — base para a Página Robusta

Fonte: myrosedil.com (link TSL e link DTC). Extraído em 16/12/2026.

> Observação: o link da TSL (mwebsignalhq.com) redireciona direto para a página de checkout
> (`/rdl-aff-buy-dtc/`), sem carta de vendas. O conteúdo de copy, ingredientes e avaliações veio da
> página `/home/` (link DTC). A TSL em texto longo/VSL não foi encontrada nesses links.

## 1. Produto
- **Rosedil – Hair Loss Support** (suplemento em cápsulas, 60 cáps/frasco, "Made in USA").
- Uso: 2 cápsulas/dia com 240 ml de água, junto de uma refeição. 30 porções por frasco.
- Promessas: fios mais cheios, apoio ao crescimento, nutrição do cabelo "de dentro pra fora".
- Selos: GMP, FDA Registered Facility, USA ingredients, GMO-free, 100% natural, 60 dias de garantia.

## 2. Ingredientes (rótulo real, por porção de 2 cápsulas)
| Ingrediente | Dose | %VD |
|---|---|---|
| Vitamina C (ácido ascórbico) | 157 mg | 174% |
| Vitamina B3 (niacina) | 30 mg | 188% |
| Vitamina B6 (cloridrato de piridoxina) | 1,6 mg | 94% |
| Biotina | 4.620 mcg | 15.400% |
| Vitamina B5 (pantotenato de cálcio) | 14 mg | 280% |
| Cálcio (fosfato dicálcico) | 11 mg | 1% |
| Zinco (óxido de zinco) | 12 mg | 109% |
| Cavalinha (Equisetum arvense) | 25 mg | — |

Outros: celulose microcristalina, gelatina (cápsula), dióxido de silício, estearato de magnésio, dióxido de titânio.

Atenção: a página de vendas descreve só 5 (C, B3, Biotina, B5, Zinco) e cita a cavalinha apenas no FAQ.
B6 e cálcio aparecem só no rótulo. Na página nova vale mostrar o rótulo completo (transparência = confiança).

Funções que a página atual atribui a cada ativo (reescrever com linguagem compatível):
- Vit. C: estresse oxidativo, colágeno do couro cabeludo.
- B3: microcirculação ao redor do folículo.
- Biotina: base da síntese de queratina.
- B5: hidratação/nutrição das células foliculares.
- Zinco: reparo do tecido capilar e equilíbrio do couro cabeludo.
- Cavalinha: fonte de silício, estrutura do fio.

## 3. Oferta
| Kit | Por frasco | Total | Frete | Bônus |
|---|---|---|---|---|
| 2 frascos (60 dias) | $79 | $158 (de $358) | +$9,99 | não |
| 3 frascos (90 dias) | $69 | $207 (de $537) | grátis | 5 bônus |
| 6 frascos (180 dias) | $49 | $294 (de $1.074) | grátis | 5 bônus |

- Garantia de 60 dias (pede ao menos 30 dias de uso). Pagamento único, sem assinatura.
- Bônus digitais: Varizes ($67), Estrias ($59), Rejuvenescimento facial ($67),
  Desafio 30 dias de cabelo saudável ($49), Guia de uso personalizado ($39). Total declarado: $281.
- Âncoras da página: contador de 29:56, "97% escolhem o kit de 6", "enquanto durar o estoque".

## 4. Avaliações (4, todas 5 estrelas "Verified Purchase")
1. **Jessica Martinez, Austin TX** — escondia o cabelo há 2 anos; em 6 semanas viu "baby hairs" na linha frontal; semana 10 usou o cabelo solto na formatura da filha.
2. **James Miller, Chicago IL** — executivo, linha recuando; minoxidil irritou o couro cabeludo; Rosedil "fácil, 2 cápsulas com o café"; 8 semanas: menos fio no ralo, crescimento mais grosso.
3. **Samantha Lee, Miami FL** — pós-gravidez, cabelo fino e quebradiço; 5 semanas: queda diminuiu; 12 semanas: mais grosso; "sem extensões".
4. **Robert Williams, Boston MA** — final dos 50; semana 7 sentiu mais volume; mês 3 o barbeiro comentou.

Padrão: 2 mulheres + 2 homens, 4 cidades, todas com linha do tempo (5 a 12 semanas) e um momento emocional.
Faltam fotos reais de cliente; a página usa imagens geradas por IA (arquivos "Gemini_Generated_Image") e um polaroid de depoimentos.

## 5. Imagens baixadas (`pagina-robusta/assets/`)
- Produto: kits de 2, 3 e 6 frascos, hero (frascos com alecrim/cavalinha), rótulo com Supplement Facts.
- Ingredientes (ilustrações): C, B3, B5, Biotina, Zinco.
- Pessoas/ambiente: antes/depois cabelo, mulher loira, médica segurando frasco, 3 pessoas rindo, homem, polaroids.
- Bônus: 4 capas de e-book + mockup.
- Selos: GMP, FDA facility, GMO-free, USA, 100% natural, 100% suporte.

## 6. Diagnóstico da página original (o que copiar e o que corrigir)
**Funciona:**
- Dor emocional clara (esconder o cabelo, evitar espelho/chapéu, foto de formatura).
- Kit de 6 com ancoragem de preço forte; garantia + frete grátis + bônus no mesmo bloco.
- Depoimentos com linha do tempo realista (semanas, não dias).
- Mecanismo simples de entender: nutrir o folículo "de dentro pra fora".

**Fraco / a melhorar:**
- Não tem história (TSL de verdade): abre direto na oferta. Falta ponte problema → causa → mecanismo → prova → oferta.
- Só 4 depoimentos, sem foto real, sem vídeo; sem números/estudos conectados a cada ingrediente.
- Ingredientes descritos pela metade (B6, cálcio, cavalinha omitidos).
- Bônus sem relação com cabelo (varizes, estrias) diluem a oferta.
- Seção "Scientific References" só com logos (Harvard, PubMed, NIH, Lancet) sem citações reais.

## 7. Riscos de compliance (resolver antes de subir qualquer tráfego)
- "Reverse hair thinning", "eliminate thinning", "restore hair growth", "100% natural treatment": são
  alegações de tratar doença. A página tem de usar linguagem de suporte nutricional ("supports", "nourishes").
- Depoimentos comparam com minoxidil (medicamento) e prometem resultado específico: manter o disclaimer
  "resultados individuais" e evitar comparar com remédio.
- Logos de Harvard/NIH/PubMed/Lancet com "não é afiliado" soa como endosso sugerido: usar só citações
  reais e verificáveis, ou remover.
- Imagem da "médica" e "clientes" geradas por IA, apresentadas como pessoas reais: trocar por imagem
  claramente ilustrativa ou material real do produtor.
- Contador "29:56" e "enquanto durar o estoque" precisam ser verdadeiros.
- Biotina em dose altíssima (15.400% VD) pode interferir em exames laboratoriais (ex.: tireoide, troponina):
  incluir aviso e recomendação de consultar o médico. Também vale o aviso do rótulo para gestantes e menores de 18.
- Meta/Google reprovam antes/depois e "você tem calvície": cuidado nos criativos.
- Confirmar com a TSL/o afiliado quais claims e imagens podem ser usados por afiliados.

## 8. Proposta de estrutura da Página Robusta (para aprovar antes de construir)
1. Barra de aviso + headline (dor + promessa em linguagem de suporte) + sub + CTA + selos.
2. Prova rápida: faixa com 4 depoimentos curtos/nota + "x semanas de uso".
3. O problema: por que o cabelo afina (estresse, pós-parto, idade, nutrição) — história de identificação.
4. A causa/mecanismo: nutrição do folículo, circulação, queratina.
5. Apresentação do Rosedil (hero + rótulo) e os 8 ativos, um por um, com dose e função.
6. Como usar (2 cápsulas/dia, linha do tempo 4–12 semanas, expectativa realista).
7. Depoimentos completos (4) em cards com cidade e prazo.
8. Comparativo (Rosedil vs. shampoo/tratamentos caros vs. nada).
9. Oferta: 3 kits, 6 frascos em destaque, bônus de cabelo (manter só os 2 relevantes), garantia 60 dias.
10. FAQ (8–10 perguntas, incluindo biotina e exames).
11. CTA final + rodapé com disclaimers FDA.

Decisões em aberto: idioma da página (inglês, mercado EUA?), cores (verde-floresta + dourado do rótulo),
e qual link de checkout usar nos botões (o seu link de afiliado).
