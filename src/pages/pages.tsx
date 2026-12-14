import { Link, useParams } from 'react-router-dom'
import Seo from '../components/Seo'
import {
  club, equipoTecnico, corredores, carreras, resultados, temporadaActual,
  nombreCompleto, corredorPorSlug, fechasCarrera, palmares,
} from '../data'
import { CATEGORIAS, CATEGORIA_ETIQUETA } from '../schemas'

const DISCIPLINA = { ciclocross: 'Ciclocross', xco: 'MTB XCO' } as const
const vacio = (txt: string) => <p className="aviso">{txt}</p>

export function Inicio() {
  const hoy = new Date().toISOString().slice(0, 10)
  const proxima = carreras.find((c) => (c.fechaFin ?? c.fecha) >= hoy && c.estado === 'programada')
  return (
    <>
      <Seo ruta="/" descripcion={club.descripcion} />
      <h1>{club.nombre}</h1>
      <p className="lead">{club.descripcion}</p>
      <section aria-labelledby="prox">
        <h2 id="prox">Próxima carrera</h2>
        {proxima ? (
          <p><Link to={`/carreras/${proxima.slug}`}>{proxima.nombre}</Link> · {fechasCarrera(proxima)} · {proxima.lugar}</p>
        ) : vacio('El calendario de la próxima carrera se publicará en breve.')}
      </section>
    </>
  )
}

export function Calendario() {
  return (
    <>
      <Seo titulo="Calendario" ruta="/calendario" descripcion={`Calendario de carreras de ciclocross y MTB XCO, ${temporadaActual.nombre}.`} />
      <h1>Calendario {temporadaActual.id}</h1>
      {carreras.length === 0 ? vacio('Todavía no hay carreras cargadas.') : (
        <ul className="lista">
          {carreras.map((c) => (
            <li key={c.slug}>
              <Link to={`/carreras/${c.slug}`}>{c.nombre}</Link>
              <span> · {DISCIPLINA[c.disciplina]} · {fechasCarrera(c)} · {c.lugar}</span>
            </li>
          ))}
        </ul>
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
            <ul className="lista">
              {lista.map((c) => (
                <li key={c.slug}><Link to={`/corredores/${c.slug}`}>{nombreCompleto(c)}</Link>{c.rama === 'femenina' && ' (fem.)'}</li>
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
      <ul className="lista">
        {equipoTecnico.map((p) => <li key={p.slug}><strong>{nombreCompleto(p)}</strong> · {p.cargo}</li>)}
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
