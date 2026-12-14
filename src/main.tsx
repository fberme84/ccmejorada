import { ViteReactSSG } from 'vite-react-ssg'
import type { RouteRecord } from 'vite-react-ssg'
import Layout from './components/Layout'
import {
  Inicio, Calendario, Carrera, Corredores, Corredor, EquipoTecnico, Resultados,
  Palmares, Historia, Patrocinadores, Contacto, AvisoLegal, NoEncontrada,
} from './pages/pages'
import { carreras, corredores } from './data'
import './styles.css'

const routes: RouteRecord[] = [
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, Component: Inicio },
      { path: 'calendario', Component: Calendario },
      { path: 'carreras/:slug', Component: Carrera, getStaticPaths: () => carreras.map((c) => `carreras/${c.slug}`) },
      { path: 'corredores', Component: Corredores },
      { path: 'corredores/:slug', Component: Corredor, getStaticPaths: () => corredores.map((c) => `corredores/${c.slug}`) },
      { path: 'equipo-tecnico', Component: EquipoTecnico },
      { path: 'resultados', Component: Resultados },
      { path: 'palmares', Component: Palmares },
      { path: 'historia', Component: Historia },
      { path: 'patrocinadores', Component: Patrocinadores },
      { path: 'contacto', Component: Contacto },
      { path: 'aviso-legal', Component: AvisoLegal },
      { path: '*', Component: NoEncontrada },
    ],
  },
]

export const createRoot = ViteReactSSG({ routes, basename: import.meta.env.BASE_URL })
