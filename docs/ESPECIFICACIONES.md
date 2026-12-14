# Web oficial CC Mejorada: Especificaciones v1.0

Estado: **cerradas, pendientes solo los puntos de la sección 9**. No se ha iniciado el desarrollo.
Regla de oro: **no se inventa información deportiva**. Todo dato procede de una fuente (federación, club) y queda referenciado.

## 1. Alcance

Web estática en español del Club Ciclista Mejorada (con foco en la escuela). Presenta club, equipo técnico, corredores, calendario, carreras, resultados, palmarés, noticias, historia, patrocinadores y contacto.

- Disciplinas: **ciclocross** (octubre–enero) y **MTB/XCO** (febrero–septiembre).
- El club **no organiza carreras**: solo participa. No hay inscripciones propias; la ficha de carrera enlaza al formulario de inscripción oficial de la federación.
- Un solo idioma: español.
- Se publican nombres y fotos, incluidos menores. Se cuenta con autorización (ver 8).

## 2. Stack y despliegue

- React + Vite + TypeScript, React Router, componentes reutilizables.
- GitHub Pages en `https://fberme.github.io/<repo>/`. Se configura `base: '/<repo>/'` en Vite.
- GitHub Actions: validar datos → lint/typecheck → build + prerenderizado → deploy.
- **Prerenderizado estático (SSG)** de todas las rutas para que cada URL tenga su HTML real, sus metadatos y su SEO. Incluye `404.html` de respaldo.
- Sin backend. Sin cookies de terceros.

## 3. Modelo de temporada

Una temporada deportiva va de **octubre a septiembre** (p. ej. `2026-2027`), para que el ciclocross de oct–ene y el XCO de feb–sep queden en la misma temporada. El identificador es `2026-2027`.

## 4. Estructura de datos (JSON validado con Zod)

```
data/
  club.json                  # datos del club, redes, contacto
  historia.json
  patrocinadores.json        # con temporadas en las que colaboran
  equipo-tecnico.json
  corredores/<slug>.json     # ficha + categoría por temporada
  temporadas/2026-2027/
    carreras/<slug>.json     # ficha de carrera (ver abajo)
    resultados/<slug>.json   # clasificación del club en esa carrera
  noticias/<fecha>-<slug>.md # frontmatter + markdown (opcional)
```

Carrera: `id`, `slug`, `nombre`, `disciplina` (ciclocross|xco), `fecha`, `lugar`, `comunidad`, `federacionUrl` (ficha oficial), `inscripcionUrl`, `estado` (programada|disputada|suspendida), `categorias[]`, `inscritosClub[]` (slugs de corredor).
Resultado: `carreraId`, `corredor`, `categoria`, `puesto`, `tiempo?`, `fuente` (URL), `fechaVerificacion`.

Validaciones del CI (el build falla si no se cumplen):
- Esquema válido y `slug` únicos.
- Referencias íntegras (resultado → corredor y carrera existentes).
- Todo resultado tiene `fuente`. Todas las imágenes tienen texto alternativo.
- **El palmarés no se escribe a mano**: se calcula a partir de los resultados (victorias, podios, por corredor y por club).

## 5. Fuentes de datos y actualización

- Calendario, inscritos, clasificaciones: webs de las **federaciones autonómicas**. Madrid: `https://fmciclismo.com/es/smartweb/seccion/seccion/madrid/Calendario`. Otras comunidades se añaden cuando el club compita fuera.
- Estrategia: **asistida y revisada, no automática a ciegas**. Un script de apoyo (por federación) propone el JSON a partir de la ficha de la carrera. Una persona lo revisa antes de hacer commit. Se comprobarán condiciones de uso y estructura de cada web antes de construir el script. Si una federación no se puede importar, se introduce a mano con el mismo esquema.
- Solo se publican los resultados de corredores del club.

## 6. Páginas y URLs

| Ruta | Contenido |
|---|---|
| `/` | Próxima carrera, últimos resultados, noticias, patrocinadores |
| `/calendario/` y `/calendario/<temporada>/` | Carreras filtrables por disciplina, mes y estado |
| `/carreras/<slug>/` | Ficha: datos, enlaces oficiales, inscritos del club, resultados |
| `/equipo-tecnico/` | Entrenadores y directivos |
| `/corredores/` y `/corredores/<slug>/` | Listado por categoría y temporada; ficha con resultados y palmarés |
| `/palmares/` | Calculado desde resultados, por temporada y por corredor |
| `/resultados/<temporada>/` | Resultados por carrera |
| `/noticias/` y `/noticias/<slug>/` | Opcional. Texto + enlace o embed del post de Instagram |
| `/historia/` | Contenido editorial |
| `/patrocinadores/` | Logos con enlace, por temporada |
| `/contacto/` | Datos del club y Instagram. **Formulario visible pero deshabilitado** |

## 7. Requisitos transversales

- **Diseño:** responsive mobile-first. Identidad a partir del logo del club (ver 9).
- **Accesibilidad:** WCAG 2.2 AA (teclado, contraste, foco visible, alt obligatorio). Auditoría con axe en CI.
- **SEO:** `title`/`description` por página, Open Graph, `sitemap.xml`, `robots.txt`, canonical, schema.org (`SportsOrganization`, `SportsEvent`, `Person`).
- **Imágenes:** conversión en build a AVIF/WebP, `srcset`, carga diferida, dimensiones declaradas.
- **Rendimiento:** Lighthouse ≥ 90 en las cuatro categorías.
- **Privacidad:** sin analítica con cookies. Página de aviso legal y privacidad. Instagram se enlaza o se embebe solo bajo clic (para evitar cookies de terceros).
- **Multi-temporada:** añadir una temporada = crear una carpeta; nada se reescribe en el código.

## 8. Privacidad y menores

El club declara tener autorización para publicar. Recomendación: guardar el registro de autorizaciones **fuera del repositorio** (el repo es público). Cada corredor tendrá un campo `publicable: true` que el CI exige para generar su ficha. Así se puede retirar a alguien rápidamente si lo pide.

## 9. Decisiones cerradas y pendientes

**Cerradas**
- Repositorio: `https://github.com/fberme84/ccmejorada` → URL `https://fberme84.github.io/ccmejorada/`, `base: '/ccmejorada/'`. (Corrige el `fberme.github.io` indicado antes, que no coincide con el repo.)
- Logo recibido (`assets/logo-original.png`, 676×676, PNG). Fondo amarillo, montaña y texto en negro. Se vectoriza o se recorta y reencuadra para cabecera, favicon y OG image. Paleta base: amarillo `#FFE900` aprox. y negro (a muestrear del archivo), con comprobación de contraste AA.
- Categorías: **Promesas, Principiantes, Alevín, Infantil y Cadete**. Los cuatro primeros son de escuela y el cadete no. La ficha de corredor y el filtro llevan `categoria` y un campo `escuela` (true/false).
- Titular: **Club Ciclista Mejorada**. Correo provisional de pruebas: `web@ccmejorada.es` (marcado en los datos como provisional).
- Corredores iniciales a añadir como cadetes: Hugo Sánchez Sánchez, Miguel Pericuesta y Nacho Torres.

- Datos semilla en `seed/corredores-inicial.json`: 10 corredores de escuela extraídos de la tabla de inscritos (club MEJORADA C.C.) y 3 cadetes aportados por el club. Equipo técnico: **Rubén Porras Pericuesta, director técnico** (único miembro).
- La federación separa categorías por rama (p. ej. "ALEVIN FEM."). El modelo incluye `rama` (masculina|femenina) además de `categoria`.

- **Sin histórico:** solo la temporada en curso (2026-2027). El modelo sigue admitiendo más temporadas, pero no se cargan.
- **Patrocinadores:** se aplaza. La sección existirá con el esquema listo y sin contenido (oculta en la navegación hasta que haya datos).
- **Calendario:** se carga de la federación, pero `fmciclismo.com` devuelve 403 también en la página de calendario. Se carga pegando el texto copiado desde el navegador.

**Pendientes (los de patrocinadores e histórico ya no cuentan)**
1. **Importación desde la federación:** `fmciclismo.com` responde **403** a accesos automáticos. No se evitará el bloqueo. La importación será **manual asistida**: se pega la tabla o el texto copiado desde el navegador y un script lo convierte a JSON. El apartado 5 se entiende con este cambio y se descarta el scraping directo.
2. **Lista de inscritos del club** (carrera XIII Ciclocross Ayto. Mejorada del Campo, Copa de Madrid Escuelas 2026): hay que pegar la tabla, filtrada o completa. Con ella se cargan los corredores de escuela, sin inventar nombres ni categorías.
3. **Apellidos de Miguel Pericuesta y Nacho Torres** (segundo apellido y nombre completo), si deben aparecer así.
4. **Patrocinadores** con logos, historia del club y equipo técnico (nombres y cargos).
5. **Formulario de contacto:** definir servicio externo (Formspree, Web3Forms…). Tarea pendiente registrada.
6. **Noticias desde Instagram:** opcional; se decide el formato en la fase de contenidos.
7. **Histórico:** desde qué temporada se carga.

## 10. Fases

1. Diseño: wireframes y sistema visual (cuando llegue el logo).
2. Base técnica: proyecto, CI/CD, esquemas, validación, SSG.
3. Módulos con datos reales de una temporada piloto.
4. Script de importación asistida (Madrid primero).
5. SEO, accesibilidad, rendimiento, documentación de mantenimiento (`README`, `docs/mantenimiento.md`, `docs/datos.md`).
6. Publicación y traspaso.

## 11. Fuera de alcance (v1)

Inscripciones propias, pagos, cuentas de usuario, multi-idioma, formulario funcional, CMS, automatización total del scraping.
