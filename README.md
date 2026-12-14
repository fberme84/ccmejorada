# Web oficial del Club Ciclista Mejorada

React + Vite + TypeScript, prerenderizada (SSG) y desplegada en GitHub Pages: <https://fberme84.github.io/ccmejorada/>

Especificaciones completas: [docs/ESPECIFICACIONES.md](docs/ESPECIFICACIONES.md). Mantenimiento: [docs/mantenimiento.md](docs/mantenimiento.md).

## Comandos

```bash
npm install
npm run dev        # desarrollo
npm run validate   # valida todos los JSON de data/
npm run build      # validar + typecheck + SSG + sitemap (salida en dist/)
```

## Principio

No se inventa información deportiva: todo dato procede de la federación o del club. Los resultados llevan `fuente`; el palmarés se calcula, no se escribe.

## Aviso de dependencias

`npm audit` marca vulnerabilidades en `react-router` 6.x (arrastrado por `vite-react-ssg`) sin arreglo disponible. El sitio es estático, sin servidor ni redirecciones basadas en entrada de usuario, por lo que el riesgo práctico es bajo. Revisar `npm audit` en cada actualización.
