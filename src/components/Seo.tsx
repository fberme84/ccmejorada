import { Head } from 'vite-react-ssg'

const SITE = 'https://fberme84.github.io/ccmejorada'

export default function Seo({ titulo, descripcion, ruta }: { titulo?: string; descripcion: string; ruta: string }) {
  const title = titulo ? `${titulo} · CC Mejorada` : 'Club Ciclista Mejorada'
  const url = `${SITE}${ruta === '/' ? '/' : ruta + '/'}`
  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={descripcion} />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:locale" content="es_ES" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={descripcion} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={`${SITE}/logo.png`} />
    </Head>
  )
}
