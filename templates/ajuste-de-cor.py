#!/usr/bin/env python3
"""Ajusta a cor do mostrador de uma imagem ja gerada, sem tocar no resto.

Uso:
    python3 ajuste-de-cor.py entrada.png saida.png [--hue 12] [--sat 0.80]

--hue  deslocamento de matiz em passos de 0-255 (12 = puxa o creme para o verde)
--sat  multiplicador de saturacao (0.80 = deixa o lume mais lavado, menos amarelo)

So entra na parte clara e pouco saturada da imagem (o lume). O vermelho do anel,
do bisel e dos ponteiros fica protegido por uma dilatacao da mascara de vermelho,
entao o ajuste nao lava o vermelho junto.

Depende so de numpy e Pillow.
"""
import argparse

import numpy as np
from PIL import Image, ImageFilter


def hsv(a):
    return np.asarray(Image.fromarray(a, 'RGB').convert('HSV')).astype(np.float32)


def rgb(h):
    return np.asarray(Image.fromarray(h.astype(np.uint8), 'HSV').convert('RGB')).astype(np.float32)


def mascara_lume(h):
    H, S, V = h[:, :, 0], h[:, :, 1], h[:, :, 2]
    vermelho = ((H < 26) | (H > 232)) & (S > 100)
    vermelho = np.asarray(
        Image.fromarray((vermelho * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))
    ) > 127
    m = (H > 22) & (H < 58) & (S > 18) & (S < 70) & (V > 165) & (~vermelho)
    m = np.asarray(
        Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3))
    ) > 127
    # fecha buracos pequenos: dilata e depois reduz
    m = np.asarray(
        Image.fromarray((m * 255).astype(np.uint8))
        .filter(ImageFilter.MaxFilter(5))
        .filter(ImageFilter.MinFilter(5))
    ) > 127
    suave = np.asarray(
        Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
    ).astype(np.float32) / 255.0
    return suave[:, :, None]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('entrada')
    ap.add_argument('saida')
    ap.add_argument('--hue', type=float, default=12.0)
    ap.add_argument('--sat', type=float, default=0.80)
    a = ap.parse_args()

    base = np.asarray(Image.open(a.entrada).convert('RGB')).astype(np.float32)
    h = hsv(np.clip(base, 0, 255).astype(np.uint8))
    m = mascara_lume(h)
    h2 = h.copy()
    h2[:, :, 0] = np.where(m[:, :, 0] > 0, np.clip(h2[:, :, 0] + a.hue, 0, 255), h2[:, :, 0])
    h2[:, :, 1] = np.where(m[:, :, 0] > 0, h2[:, :, 1] * a.sat, h2[:, :, 1])
    out = base * (1 - m) + rgb(h2) * m
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(a.saida)
    print(f'{a.saida}: {int((m > 0.5).sum())} pixels de lume ajustados')


if __name__ == '__main__':
    main()
