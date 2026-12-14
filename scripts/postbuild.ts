// Genera sitemap.xml, robots.txt y 404.html a partir de las rutas prerenderizadas en dist/.
import { readdirSync, statSync, existsSync, writeFileSync, copyFileSync } from 'node:fs'
import { join, relative } from 'node:path'

const SITE = 'https://fberme84.github.io/ccmejorada'
const dist = join(import.meta.dirname, '..', 'dist')

const rutas: string[] = []
const recorrer = (dir: string) => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f)
    if (statSync(p).isDirectory()) recorrer(p)
    else if (f === 'index.html') {
      const r = relative(dist, dir).split('\\').join('/')
      rutas.push(r ? `${r}/` : '')
    }
  }
}
recorrer(dist)

const hoy = new Date().toISOString().slice(0, 10)
const xml =
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  rutas.sort().map((r) => `  <url><loc>${SITE}/${r}</loc><lastmod>${hoy}</lastmod></url>`).join('\n') +
  `\n</urlset>\n`
writeFileSync(join(dist, 'sitemap.xml'), xml)
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`)
if (existsSync(join(dist, 'index.html'))) copyFileSync(join(dist, 'index.html'), join(dist, '404.html'))
console.log(`✔ sitemap.xml (${rutas.length} URLs), robots.txt y 404.html`)
