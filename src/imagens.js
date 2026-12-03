'use strict';

/* =========================================================================
   Imagens responsivas.

   As fotos em public/uploads/ têm, ao lado do original, cópias leves em WebP
   com 360, 720 e 1400 px de largura (nome-360.webp, nome-720.webp…). O cartão no
   celular baixa a de 720 px em vez do JPEG de 400–700 KB.

   Para compartilhar, há também nome-og.jpg (1200 px, JPEG leve).

   Foto sem cópias (as que o painel manda ao Supabase, por exemplo) sai como
   sempre, só com o <img>. Para gerar as cópias de uma foto nova:
     npm run imagens
   ========================================================================= */

const fs = require('node:fs');
const path = require('node:path');

const PASTA = path.join(__dirname, '..', 'public', 'uploads');
const LARGURAS = [360, 720, 1400];

let existentes = null;
function copias() {
  if (!existentes) {
    try {
      existentes = new Set(fs.readdirSync(PASTA));
    } catch {
      existentes = new Set();
    }
  }
  return existentes;
}

function escapar(s) {
  return String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

/** Lista "url largura" das cópias WebP de uma foto local, ou '' se não houver. */
function srcsetWebp(url) {
  const m = /^\/uploads\/([^/?#]+)\.(jpe?g|png)$/i.exec(url || '');
  if (!m) return '';
  const tem = copias();
  const partes = LARGURAS
    .filter((w) => tem.has(`${m[1]}-${w}.webp`))
    .map((w) => `/uploads/${m[1]}-${w}.webp ${w}w`);
  return partes.join(', ');
}

/**
 * Devolve o HTML de uma imagem com cópias leves, quando existirem.
 *   imagem(url, { alt, sizes, prioridade, largura, altura, classe })
 * prioridade: true para a imagem principal da página (sem lazy, fetchpriority alta).
 */
function imagem(url, opcoes = {}) {
  const { alt = '', sizes = '100vw', prioridade = false, largura, altura, classe } = opcoes;
  const atributos = [
    `src="${escapar(url)}"`,
    `alt="${escapar(alt)}"`,
    largura ? `width="${largura}"` : '',
    altura ? `height="${altura}"` : '',
    classe ? `class="${escapar(classe)}"` : '',
    prioridade ? 'fetchpriority="high"' : 'loading="lazy"',
    'decoding="async"',
  ].filter(Boolean).join(' ');
  const img = `<img ${atributos}>`;
  const srcset = srcsetWebp(url);
  if (!srcset) return img;
  return `<picture><source type="image/webp" srcset="${srcset}" sizes="${escapar(sizes)}">${img}</picture>`;
}

/**
 * Imagem de compartilhamento (WhatsApp, Instagram, Facebook): JPEG de 1200 px,
 * abaixo de 300 KB, que o WhatsApp exige para mostrar a prévia.
 */
function imagemCompartilhar(url) {
  const m = /^\/uploads\/([^/?#]+)\.(jpe?g|png)$/i.exec(url || '');
  if (m && copias().has(`${m[1]}-og.jpg`)) return `/uploads/${m[1]}-og.jpg`;
  return url;
}

module.exports = { imagem, srcsetWebp, imagemCompartilhar };
