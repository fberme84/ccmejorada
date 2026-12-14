import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'
import {
  ClubSchema, TemporadaSchema, PersonaTecnicaSchema, CorredorSchema,
  CarreraSchema, ResultadosCarreraSchema, PatrocinadorSchema,
} from '../src/schemas'

const root = join(import.meta.dirname, '..', 'data')
const errores: string[] = []
const leer = (p: string) => JSON.parse(readFileSync(p, 'utf8'))

function parse<T extends z.ZodType>(schema: T, file: string): z.infer<T> | undefined {
  const r = schema.safeParse(leer(file))
  if (!r.success) {
    errores.push(`${file}: ${r.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`)
    return undefined
  }
  return r.data
}
const jsons = (dir: string) =>
  existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => join(dir, f)) : []
const unicos = (items: string[], que: string) => {
  const vistos = new Set<string>()
  for (const i of items) { if (vistos.has(i)) errores.push(`${que} duplicado: ${i}`); vistos.add(i) }
  return vistos
}

parse(ClubSchema, join(root, 'club.json'))
const personas = parse(z.array(PersonaTecnicaSchema), join(root, 'equipo-tecnico.json')) ?? []
unicos(personas.map((p) => p.slug), 'slug equipo técnico')
parse(z.array(PatrocinadorSchema), join(root, 'patrocinadores.json'))

const corredores = jsons(join(root, 'corredores')).map((f) => parse(CorredorSchema, f)).filter(Boolean) as z.infer<typeof CorredorSchema>[]
const slugsCorredor = unicos(corredores.map((c) => c.slug), 'slug corredor')

const tempDir = join(root, 'temporadas')
for (const t of readdirSync(tempDir)) {
  const base = join(tempDir, t)
  const temp = parse(TemporadaSchema, join(base, 'temporada.json'))
  if (temp && temp.id !== t) errores.push(`${base}: id "${temp.id}" no coincide con la carpeta`)
  const carreras = jsons(join(base, 'carreras')).map((f) => parse(CarreraSchema, f)).filter(Boolean) as z.infer<typeof CarreraSchema>[]
  const slugsCarrera = unicos(carreras.map((c) => c.slug), `slug carrera (${t})`)
  for (const c of carreras) {
    for (const s of c.inscritosClub) if (!slugsCorredor.has(s)) errores.push(`carrera ${c.slug}: inscrito inexistente "${s}"`)
    if (c.fechaFin && c.fechaFin < c.fecha) errores.push(`carrera ${c.slug}: fechaFin anterior a fecha`)
    if (temp && (c.fecha < temp.inicio || (c.fechaFin ?? c.fecha) > temp.fin)) errores.push(`carrera ${c.slug}: fecha fuera de la temporada ${t}`)
  }
  for (const f of jsons(join(base, 'resultados'))) {
    const res = parse(ResultadosCarreraSchema, f)
    for (const r of res ?? []) {
      if (!slugsCarrera.has(r.carrera)) errores.push(`${f}: carrera inexistente "${r.carrera}"`)
      if (!slugsCorredor.has(r.corredor)) errores.push(`${f}: corredor inexistente "${r.corredor}"`)
    }
  }
}

if (errores.length) {
  console.error(`✖ ${errores.length} error(es) de validación:\n- ` + errores.join('\n- '))
  process.exit(1)
}
console.log(`✔ Datos válidos (${corredores.length} corredores)`)
