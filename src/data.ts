import { z } from 'zod'
import {
  ClubSchema, TemporadaSchema, PersonaTecnicaSchema, CorredorSchema,
  CarreraSchema, ResultadosCarreraSchema, PatrocinadorSchema,
  type Resultado,
} from './schemas'

// Los JSON se validan en CI (scripts/validate-data.ts); aquí se vuelven a parsear para tener tipos.
const modulos = import.meta.glob('/data/**/*.json', { eager: true, import: 'default' }) as Record<string, unknown>
const en = (re: RegExp) => Object.entries(modulos).filter(([p]) => re.test(p))

export const club = ClubSchema.parse(modulos['/data/club.json'])
export const equipoTecnico = z.array(PersonaTecnicaSchema).parse(modulos['/data/equipo-tecnico.json'])
export const patrocinadores = z.array(PatrocinadorSchema).parse(modulos['/data/patrocinadores.json'])

export const corredores = en(/^\/data\/corredores\/[^/]+\.json$/)
  .map(([, v]) => CorredorSchema.parse(v))
  .filter((c) => c.publicable)
  .sort((a, b) => a.apellidos.localeCompare(b.apellidos, 'es') || a.nombre.localeCompare(b.nombre, 'es'))

export const temporadas = en(/^\/data\/temporadas\/[^/]+\/temporada\.json$/)
  .map(([, v]) => TemporadaSchema.parse(v))
  .sort((a, b) => b.id.localeCompare(a.id))
export const temporadaActual = temporadas[0]

export const carreras = en(/^\/data\/temporadas\/([^/]+)\/carreras\/[^/]+\.json$/)
  .map(([p, v]) => ({ ...CarreraSchema.parse(v), temporada: p.split('/')[3] }))
  .sort((a, b) => a.fecha.localeCompare(b.fecha))

export const resultados: Resultado[] = en(/^\/data\/temporadas\/[^/]+\/resultados\/[^/]+\.json$/)
  .flatMap(([, v]) => ResultadosCarreraSchema.parse(v))

export const nombreCompleto = (c: { nombre: string; apellidos: string }) => `${c.nombre} ${c.apellidos}`
export const corredorPorSlug = (s: string) => corredores.find((c) => c.slug === s)
export const fechaLarga = (iso: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

/** Palmarés calculado a partir de los resultados; nunca se escribe a mano. */
export function palmares(filtro?: (r: Resultado) => boolean) {
  const rs = resultados.filter((r) => r.puesto !== null && r.puesto <= 3 && (filtro ? filtro(r) : true))
  return {
    victorias: rs.filter((r) => r.puesto === 1).length,
    podios: rs.length,
    detalle: rs,
  }
}

/** "sábado 6 de marzo de 2027" o "sábado 6 y domingo 7 de marzo de 2027". */
export function fechasCarrera(c: { fecha: string; fechaFin?: string }) {
  if (!c.fechaFin || c.fechaFin === c.fecha) return fechaLarga(c.fecha)
  const a = new Date(c.fecha + 'T12:00:00'), b = new Date(c.fechaFin + 'T12:00:00')
  const dia = (d: Date) => d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric' })
  if (a.getMonth() === b.getMonth()) {
    return `${dia(a)} y ${dia(b)} de ${b.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}`
  }
  return `${fechaLarga(c.fecha)} – ${fechaLarga(c.fechaFin)}`
}
