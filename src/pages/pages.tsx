import { Link, useParams } from 'react-router-dom'
import Seo from '../components/Seo'
import {
  club, equipoTecnico, corredores, carreras, resultados, temporadaActual,
  nombreCompleto, corredorPorSlug, fechasCarrera, palmares,
} from '../data'
import { CATEGORIAS, CATEGORIA_ETIQUETA } from '../schemas'

const DISCIPLINA = { ciclocross: 'Ciclocross', xco: 'MTB XCO' } as const
const vacio = (txt: string) => <p className="aviso">{txt}</p>

const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const iniciales = (c: { nombre: string; apellidos: string }) => (c.nombre[0] + c.apellidos[0]).toUpperCase()

function BloqueFecha({ fecha, fechaFin }: { fecha: string; fechaFin?: string }) {
  const d = new Date(fecha + 'T12:00:00')
  const f = fechaFin ? new Date(fechaFin + 'T12:00:00') : null
  const dias = f && f.getMonth() === d.getMonth() ? `${d.getDate()}-${f.getDate()}` : String(d.getDate())
  return <div className="fecha" aria-hidden="true"><b>{dias}</b><span>{MES[d.getMonth()]}</span></div>
}

type CarreraItem = (typeof carreras)[number]
function TarjetaCarrera({ c }: { c: CarreraItem }) {
  return (
    <li>
      <Link to={`/carreras/${c.slug}`} className="tarjeta carrera">
        <BloqueFecha fecha={c.fecha} fechaFin={c.fechaFin} />
        <div>
          <span className={`etiqueta ${c.disciplina === 'ciclocross' ? 'etiqueta--cx' : ''}`}>{DISCIPLINA[c.disciplina]}</span>
          <h3>{c.nombre}</h3>
          <span className="suave">{fechasCarrera(c)} · {c.lugar}</span>
        </div>
      </Link>
    </li>
  )
}

export function Inicio() {
  const hoy = new Date().toISOString().slice(0, 10)
  const proximas = carreras.filter((c) => (c.fechaFin ?? c.fecha) >= hoy && c.estado === 'programada').slice(0, 3)
  return (
    <>
      <Seo ruta="/" descripcion={club.descripcion} />
      <section className="hero">
        <div className="contenedor hero__fila">
          <div>
            <h1>{club.nombre}</h1>
            <p>{club.descripcion}</p>
            <div className="botones">
              <Link className="boton" to="/calendario">Ver calendario</Link>
              <Link className="boton boton--claro" to="/corredores">Conoce al equipo</Link>
            </div>
          </div>
          <img className="hero__logo" src={`${import.meta.env.BASE_URL}logo.png`} alt="Logotipo del CC Mejorada" width="300" height="300" />
        </div>
        <svg viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60V38l90-14 70 18 110-30 90 26 120-34 100 30 130-38 110 32 120-26 90 22 110-34 80 28V60z" /></svg>
      </section>
      <div className="contenedor">
        <section aria-labelledby="prox">
          <h2 id="prox">Próximas carreras</h2>
          {proximas.length ? (
            <ul className="lista-carreras">{proximas.map((c) => <TarjetaCarrera key={c.slug} c={c} />)}</ul>
          ) : vacio('El calendario de la próxima carrera se publicará en breve.')}
          <p><Link to="/calendario">Ver calendario completo →</Link></p>
        </section>
        <div className="contador">
          <div><b>{corredores.length}</b>corredores</div>
          <div><b>{carreras.length}</b>carreras en calendario</div>
          <div><b>{equipoTecnico.length}</b>director técnico</div>
        </div>
        <section aria-labelledby="redes">
          <h2 id="redes">Síguenos</h2>
          <p>Vídeos y novedades de la escuela en Instagram.</p>
          <p>{club.redes.map((r) => <a key={r.url} className="boton" href={r.url} target="_blank" rel="noopener noreferrer">{r.red}</a>)}</p>
        </section>
      </div>
    </>
  )
}

export function Calendario() {
  return (
    <>
      <Seo titulo="Calendario" ruta="/calendario" descripcion={`Calendario de carreras de ciclocross y MTB XCO, ${temporadaActual.nombre}.`} />
      <h1>Calendario {temporadaActual.id}</h1>
      <p className="lead">Pruebas de ciclocross (octubre–enero) y MTB XCO (febrero–septiembre).</p>
      {carreras.length === 0 ? vacio('Todavía no hay carreras cargadas.') : (
        <ul className="lista-carreras">{carreras.map((c) => <TarjetaCarrera key={c.slug} c={c} />)}</ul>
      )}
    </>
  )
}

export function Carrera() {
  const { slug } = useParams()
  const c = carreras.find((x) => x.slug === slug)
  if (!c) return <h1>Carrera no encontrada</h1>
  const rs = resultados.filter((r) => r.carrera === c.slug).sort((a, b) => (a.puesto ?? 999) - (b.puesto ?? 999))
  return (
    <>
      <Seo titulo={c.nombre} ruta={`/carreras/${c.slug}`} descripcion={`${c.nombre}, ${DISCIPLINA[c.disciplina]}, ${fechasCarrera(c)} en ${c.lugar}.`} />
      <h1>{c.nombre}</h1>
      <dl className="ficha">
        <dt>Disciplina</dt><dd>{DISCIPLINA[c.disciplina]}</dd>
        <dt>Fecha</dt><dd>{fechasCarrera(c)}</dd>
        <dt>Lugar</dt><dd>{c.lugar}{c.comunidad ? ` (${c.comunidad})` : ''}</dd>
      </dl>
      <p>
        {c.federacionUrl && <a href={c.federacionUrl} target="_blank" rel="noopener noreferrer">Ficha en la federación</a>}
        {c.inscripcionUrl && <> · <a href={c.inscripcionUrl} target="_blank" rel="noopener noreferrer">Inscripción</a></>}
      </p>
      <h2>Corredores del club</h2>
      {c.inscritosClub.length === 0 ? vacio('Sin inscritos del club registrados.') : (
        <ul className="lista">
          {c.inscritosClub.map((s) => {
            const k = corredorPorSlug(s)
            return k ? <li key={s}><Link to={`/corredores/${s}`}>{nombreCompleto(k)}</Link></li> : null
          })}
        </ul>
      )}
      <h2>Resultados</h2>
      {rs.length === 0 ? vacio('Resultados pendientes de publicar.') : (
        <table>
          <thead><tr><th>Puesto</th><th>Corredor</th><th>Categoría</th></tr></thead>
          <tbody>
            {rs.map((r) => {
              const k = corredorPorSlug(r.corredor)
              return <tr key={r.corredor}><td>{r.puesto ?? '—'}</td><td>{k ? nombreCompleto(k) : r.corredor}</td><td>{CATEGORIA_ETIQUETA[r.categoria]}</td></tr>
            })}
          </tbody>
        </table>
      )}
    </>
  )
}

export function Corredores() {
  return (
    <>
      <Seo titulo="Corredores" ruta="/corredores" descripcion="Corredores del Club Ciclista Mejorada por categoría." />
      <h1>Corredores</h1>
      {CATEGORIAS.map((cat) => {
        const lista = corredores.filter((c) => c.temporadas.some((t) => t.temporada === temporadaActual.id && t.categoria === cat))
        if (!lista.length) return null
        return (
          <section key={cat} aria-labelledby={cat}>
            <h2 id={cat}>{CATEGORIA_ETIQUETA[cat]}</h2>
            <ul className="rejilla">
              {lista.map((c) => (
                <li key={c.slug}>
                  <Link to={`/corredores/${c.slug}`} className="tarjeta corredor">
                    <span className="avatar" aria-hidden="true">{iniciales(c)}</span>
                    <span><strong>{nombreCompleto(c)}</strong>{c.rama === 'femenina' && <span className="suave"> · Fem.</span>}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </>
  )
}

export function Corredor() {
  const { slug } = useParams()
  const c = corredorPorSlug(slug ?? '')
  if (!c) return <h1>Corredor no encontrado</h1>
  const p = palmares((r) => r.corredor === c.slug)
  return (
    <>
      <Seo titulo={nombreCompleto(c)} ruta={`/corredores/${c.slug}`} descripcion={`Ficha de ${nombreCompleto(c)}, ${CATEGORIA_ETIQUETA[c.temporadas[0].categoria]} del Club Ciclista Mejorada.`} />
      <h1>{nombreCompleto(c)}</h1>
      <dl className="ficha">
        {c.temporadas.map((t) => (
          <div key={t.temporada}><dt>Temporada {t.temporada}</dt><dd>{CATEGORIA_ETIQUETA[t.categoria]}{c.escuela ? ' (escuela)' : ''}</dd></div>
        ))}
        <dt>Victorias</dt><dd>{p.victorias}</dd>
        <dt>Podios</dt><dd>{p.podios}</dd>
      </dl>
      {p.detalle.length === 0 && vacio('Aún no hay resultados registrados.')}
    </>
  )
}

export function EquipoTecnico() {
  return (
    <>
      <Seo titulo="Equipo técnico" ruta="/equipo-tecnico" descripcion="Equipo técnico del Club Ciclista Mejorada." />
      <h1>Equipo técnico</h1>
      <ul className="rejilla">
        {equipoTecnico.map((p) => (
          <li key={p.slug} className="tarjeta corredor">
            <span className="avatar" aria-hidden="true">{iniciales(p)}</span>
            <span><strong>{nombreCompleto(p)}</strong><br /><span className="suave">{p.cargo}</span></span>
          </li>
        ))}
      </ul>
    </>
  )
}

export function Resultados() {
  const disputadas = carreras.filter((c) => resultados.some((r) => r.carrera === c.slug))
  return (
    <>
      <Seo titulo="Resultados" ruta="/resultados" descripcion="Resultados de los corredores del Club Ciclista Mejorada." />
      <h1>Resultados {temporadaActual.id}</h1>
      {disputadas.length === 0 ? vacio('Todavía no hay resultados publicados.') : (
        <ul className="lista">{disputadas.map((c) => <li key={c.slug}><Link to={`/carreras/${c.slug}`}>{c.nombre}</Link></li>)}</ul>
      )}
    </>
  )
}

export function Palmares() {
  const p = palmares()
  return (
    <>
      <Seo titulo="Palmarés" ruta="/palmares" descripcion="Palmarés del Club Ciclista Mejorada: victorias y podios." />
      <h1>Palmarés</h1>
      <p>Victorias: <strong>{p.victorias}</strong> · Podios: <strong>{p.podios}</strong></p>
      {p.detalle.length === 0 && vacio('El palmarés se calcula automáticamente a partir de los resultados publicados.')}
    </>
  )
}

export function Historia() {
  return (
    <>
      <Seo titulo="Historia" ruta="/historia" descripcion="Historia del Club Ciclista Mejorada." />
      <h1>Historia</h1>
      {vacio('Contenido pendiente de aportar por el club.')}
    </>
  )
}

export function Patrocinadores() {
  return (
    <>
      <Seo titulo="Patrocinadores" ruta="/patrocinadores" descripcion="Patrocinadores del Club Ciclista Mejorada." />
      <h1>Patrocinadores</h1>
      {vacio('Próximamente.')}
    </>
  )
}

export function Contacto() {
  return (
    <>
      <Seo titulo="Contacto" ruta="/contacto" descripcion="Contacta con el Club Ciclista Mejorada." />
      <h1>Contacto</h1>
      <p>Correo: <a href={`mailto:${club.email}`}>{club.email}</a>{club.emailProvisional && ' (provisional)'}</p>
      <p>{club.redes.map((r) => <a key={r.url} href={r.url} target="_blank" rel="noopener noreferrer">{r.red}</a>)}</p>
      <form aria-describedby="form-aviso" onSubmit={(e) => e.preventDefault()}>
        <p id="form-aviso" className="aviso">El formulario todavía no está activo.</p>
        <label>Nombre<input name="nombre" disabled /></label>
        <label>Correo<input name="email" type="email" disabled /></label>
        <label>Mensaje<textarea name="mensaje" rows={4} disabled /></label>
        <button type="submit" disabled>Enviar</button>
      </form>
    </>
  )
}

export function AvisoLegal() {
  return (
    <>
      <Seo titulo="Aviso legal" ruta="/aviso-legal" descripcion="Aviso legal y privacidad." />
      <h1>Aviso legal</h1>
      <p>Titular de la web: {club.nombre}. Contacto: {club.email}.</p>
      <p>Los datos y fotografías de deportistas se publican con la autorización correspondiente. Esta web no utiliza cookies de seguimiento.</p>
    </>
  )
}

export const NoEncontrada = () => <><h1>Página no encontrada</h1><p><Link to="/">Volver al inicio</Link></p></>
