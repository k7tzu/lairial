import { defineConfig } from 'vite';
import { resolve, relative, dirname, sep } from 'node:path';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { renderProduct } from './scripts/templates.js';
import { formatPrice, minPrice } from './scripts/catalog.js';

const root = dirname(fileURLToPath(import.meta.url));
const partialsDir = resolve(root, 'src/partials');

// Pages du prototype (Vite multipage). Chaque dossier = une URL propre.
const pages = {
  accueil: 'index.html',
  volupte: 'creations/volupte/index.html',
  bulm: 'creations/bulm/index.html',
  atelier: 'atelier/index.html',
  bientot: 'bientot/index.html',
};

/**
 * Gabarits HTML sans dépendance :
 * - <!-- @include nom -->  insère src/partials/nom.html (en-tête, pied de page…)
 * - <!-- @product cle -->  génère la fiche produit depuis scripts/catalog.js
 * - {{base}}               chemin relatif vers la racine (le site marche sur n'importe quel sous-dossier)
 * - {{from:cle}}           prix « à partir de » du modèle, au format français
 * - data-nav="x"           reçoit aria-current="page" si <body data-page="x">
 */
function lairialHtml() {
  return {
    name: 'lairial-html',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const depth = relative(root, dirname(ctx.filename)).split(sep).filter(Boolean).length;
        const base = depth ? '../'.repeat(depth) : './';
        const page = html.match(/<body[^>]*\sdata-page="([^"]+)"/)?.[1] ?? '';
        let out = html;
        for (let i = 0; i < 4 && /<!--\s*@(include|product)\s/.test(out); i++) {
          out = out
            .replace(/<!--\s*@include\s+([\w-]+)\s*-->/g, (_, name) =>
              readFileSync(resolve(partialsDir, `${name}.html`), 'utf8'))
            .replace(/<!--\s*@product\s+([\w-]+)\s*-->/g, (_, key) => renderProduct(key));
        }
        out = out.replace(/data-nav="([^"]+)"/g, (m, key) =>
          key === page ? `${m} aria-current="page"` : m);
        out = out.replace(/\{\{from:([\w-]+)\}\}/g, (_, key) => formatPrice(minPrice(key)));
        return out.replaceAll('{{base}}', base);
      },
    },
    configureServer(server) {
      server.watcher.add(partialsDir);
    },
    handleHotUpdate({ file, server }) {
      if (file.startsWith(partialsDir)) {
        server.ws.send({ type: 'full-reload' });
        return [];
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [lairialHtml()],
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    // three.js forme un bloc d'environ 560 ko (140 ko compressé), chargé à la demande sur l'accueil et les fiches seulement.
    chunkSizeWarningLimit: 600,
    rolldownOptions: {
      input: Object.fromEntries(Object.entries(pages).map(([k, v]) => [k, resolve(root, v)])),
    },
  },
});
