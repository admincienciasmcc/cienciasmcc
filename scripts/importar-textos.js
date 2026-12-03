'use strict';

/*
 * Cria como rascunho os textos de conteudo/*.md que ainda não estão no blog.
 *
 *   npm run textos            grava no banco configurado (DATABASE_URL ou o PGlite local)
 *   npm run textos -- --ver   só mostra o que faria
 *
 * --publicar-local publica de verdade, mas só é aceito sem DATABASE_URL, isto é,
 * no banco de teste desta máquina (serve para ver a página pronta antes da hora).
 */

const fs = require('node:fs');
const path = require('node:path');
const { q, init, encerrar, reindexPost } = require('../src/db');
const { renderMarkdown } = require('../src/markdown');
const intel = require('../src/intel');

const PASTA = path.join(__dirname, '..', 'conteudo');
const so_ver = process.argv.includes('--ver');
const publicarLocal = process.argv.includes('--publicar-local');

function ler(arquivo) {
  const bruto = fs.readFileSync(path.join(PASTA, arquivo), 'utf8');
  const m = /^---\n([\s\S]*?)\n---\n+([\s\S]*)$/.exec(bruto);
  if (!m) throw new Error(`${arquivo}: falta o cabeçalho entre ---`);
  const meta = {};
  for (const linha of m[1].split('\n')) {
    const i = linha.indexOf(':');
    if (i > 0) meta[linha.slice(0, i).trim()] = linha.slice(i + 1).trim().replace(/^"(.*)"$/, '$1');
  }
  return { meta, corpo: m[2].trim() + '\n' };
}

/** Resumo: as primeiras frases do primeiro parágrafo, como a autora escreveu, até ~240 caracteres. */
function resumo(corpo) {
  const primeiro = corpo.split(/\n\s*\n/)[0].trim();
  const frases = primeiro.match(/[^.!?]+[.!?]+/g) || [primeiro];
  let r = '';
  for (const f of frases) {
    if (r && (r + f).length > 240) break;
    r += f;
  }
  return r.trim();
}

async function main() {
  if (publicarLocal && process.env.DATABASE_URL) {
    throw new Error('--publicar-local só funciona no banco local (sem DATABASE_URL).');
  }
  await init();
  const arquivos = fs.readdirSync(PASTA).filter((f) => f.endsWith('.md') && f !== 'LEIA-ME.md');
  for (const arquivo of arquivos) {
    const { meta, corpo } = ler(arquivo);
    const existe = await q.get('SELECT id FROM posts WHERE slug = ?', meta.slug);
    if (existe) { console.log(`= já existe: ${meta.slug}`); continue; }
    const pessoa = meta.autora ? await q.get('SELECT id FROM people WHERE slug = ?', meta.autora) : null;
    const reservado = meta['lugar-reservado'] === 'sim';
    const publicar = publicarLocal && !reservado;
    const stats = intel.readingStats(corpo);
    console.log(`${so_ver ? '(ver) ' : ''}+ ${publicar ? 'publicado (local)' : 'rascunho'}: ${meta.titulo}`);
    if (so_ver) continue;
    const info = await q.run(
      `INSERT INTO posts (slug, title, excerpt, body_md, body_html, person_id, status,
         allow_comments, published_at, reading_time, word_count)
       VALUES (?,?,?,?,?,?,?,1,?,?,?)`,
      meta.slug, meta.titulo, reservado ? '' : resumo(corpo), corpo, renderMarkdown(corpo),
      pessoa ? pessoa.id : null, publicar ? 'published' : 'draft',
      publicar ? new Date().toISOString().slice(0, 19).replace('T', ' ') : null,
      stats.readingTime, stats.wordCount,
    );
    await reindexPost(Number(info.lastInsertRowid));
  }
}

main()
  .catch((e) => { console.error('Erro:', e.message); process.exitCode = 1; })
  .finally(() => encerrar());
