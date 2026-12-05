import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const SITE_URL = 'https://cadeirinhabebe.com.br';
const PAGES_DIR = new URL('./src/pages/', import.meta.url).pathname;

// lastmod real por página: usa `atualizado` (ou `data`) do frontmatter dos .md,
// a mesma data que vai no dateModified do schema. Antes todas as URLs saíam com
// a data do build, o que deixa o lastmod sem valor para o Google.
function datasDasPaginas(dir = PAGES_DIR, mapa = new Map()) {
  for (const nome of readdirSync(dir)) {
    const caminho = join(dir, nome);
    if (statSync(caminho).isDirectory()) {
      datasDasPaginas(caminho, mapa);
      continue;
    }
    if (!nome.endsWith('.md')) continue;
    const fm = readFileSync(caminho, 'utf8').match(/^---\n([\s\S]*?)\n---/);
    if (!fm) continue;
    const pega = (campo) => fm[1].match(new RegExp(`^${campo}:\\s*["']?(\\d{4}-\\d{2}-\\d{2})`, 'm'))?.[1];
    const data = pega('atualizado') ?? pega('data');
    if (!data) continue;
    let rota = '/' + relative(PAGES_DIR, caminho).replace(/\\/g, '/').replace(/\.md$/, '');
    rota = rota.replace(/\/index$/, '') + '/';
    mapa.set(SITE_URL + rota.replace(/\/+/g, '/'), data);
  }
  return mapa;
}

const LASTMOD = datasDasPaginas();

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404'),
      serialize(item) {
        const data = LASTMOD.get(item.url);
        if (data) item.lastmod = new Date(`${data}T12:00:00-03:00`).toISOString();
        return item;
      },
    }),
  ],
});
