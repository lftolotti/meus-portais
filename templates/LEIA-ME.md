# Modelos de imagem dos relógios

Dois arquivos aqui são os modelos aprovados em 28/12/2026 para as imagens da Coleção:

- `relogio-card-master.jpg` — card, vista 3/4, 1254 x 1254
- `relogio-ficha-master.jpg` — ficha, vista frontal, 1254 x 1254

Não são publicados no site nem aparecem em nenhuma página: ficam no repositório só como referência de enquadramento e acabamento para as próximas peças.

## Como foram feitos

1. Conversa nova no ChatGPT, sem reaproveitar conversa antiga.
2. Anexar só fotos reais do relógio: uma 3/4 para o card, uma frontal para a ficha, mais uma foto de referência do lume (a cor que se quer).
3. Um pedido por imagem, texto curto e direto:

   Card (com a foto 3/4 e a referência de lume anexadas):
   > Photo 1 is my watch. Photo 2 is the same model with the dial colour I want. Make photo 1 look brand new, studio product photo: same watch, same angle, same strap, bright lume dial, clean steel, strong red on the ring, plain light background #f5f5f7, square image, whole watch with both strap ends visible, no text.

   Ficha (com a frontal anexada, na mesma conversa):
   > Now the same treatment for this one.

4. Se a pulseira vier reta, pedir de novo:
   > Keep the strap exactly like the photo: it curves back behind the case on the right side, same curve and thickness. Do not straighten the strap.

5. O lume volta creme. O verde é ajustado depois, por código, com `ajuste-de-cor.py` (roda com a imagem gerada como entrada). É a única etapa local.

## O que conferir antes de aprovar

- Não pode parecer velho: aço claro, impressão nítida, sem mancha no mostrador.
- Não pode parecer desenho: olhar o mostrador em 100%, ver se marcadores, texto e ponteiros estão limpos.
- Não pode estar achatado: proporção da caixa igual à da foto.
- Pulseira: painel de relevo de ponta a ponta, painel de cima invertido (HEUER em cima de TAG, de cabeça para baixo), painel de baixo na posição normal.
- Enquadramento: relógio inteiro no quadro e as duas pontas da pulseira dentro da imagem (ou saindo de propósito, como no card aprovado, que é mais fechado).
- Data 15, anel vermelho saturado, fundo liso `#f5f5f7`.

## Próximo relógio

Trocar só a cor. Partir destes modelos, gerar a imagem da peça nova pela receita acima e rodar `ajuste-de-cor.py` para acertar o tom do mostrador. Nada de refazer enquadramento nem redesenhar.
