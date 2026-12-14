import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { club, patrocinadores } from '../data'

const base = import.meta.env.BASE_URL

export default function Layout() {
  const [abierto, setAbierto] = useState(false)
  const { pathname } = useLocation()
  const portada = pathname === '/' || pathname === ''
  const nav: [string, string][] = [
    ['/calendario', 'Calendario'],
    ['/corredores', 'Corredores'],
    ['/equipo-tecnico', 'Equipo técnico'],
    ['/resultados', 'Resultados'],
    ['/palmares', 'Palmarés'],
    ['/historia', 'Historia'],
    ...(patrocinadores.length ? ([['/patrocinadores', 'Patrocinadores']] as [string, string][]) : []),
    ['/contacto', 'Contacto'],
  ]
  return (
    <>
      <a className="skip" href="#contenido">Saltar al contenido</a>
      <header className="cabecera">
        <div className="contenedor cabecera__fila">
          <Link to="/" className="marca" aria-label={`${club.nombre}, inicio`}>
            <img src={`${base}logo.png`} alt="" width="44" height="44" />
            <span>{club.nombreCorto}</span>
          </Link>
          <button className="burger" aria-expanded={abierto} aria-controls="menu-principal" onClick={() => setAbierto(!abierto)}>
            {abierto ? 'Cerrar' : 'Menú'}
          </button>
          <nav id="menu-principal" aria-label="Principal" className={abierto ? 'abierto' : ''} onClick={() => setAbierto(false)}>
            <ul className="menu">
              {nav.map(([to, txt]) => (
                <li key={to}><NavLink to={to}>{txt}</NavLink></li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <main id="contenido" tabIndex={-1} className={portada ? '' : 'contenedor pagina'}>
        <Outlet />
      </main>
      <footer className="pie">
        <div className="contenedor pie__fila">
          <p>© {new Date().getFullYear()} {club.nombre}</p>
          <p>
            {club.redes.map((r) => (
              <a key={r.url} href={r.url} target="_blank" rel="noopener noreferrer">{r.red}</a>
            ))}
            <Link to="/aviso-legal">Aviso legal</Link>
          </p>
        </div>
      </footer>
    </>
  )
}
