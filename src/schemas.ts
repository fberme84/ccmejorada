import { z } from 'zod'

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'slug inválido')
const fechaISO = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'fecha YYYY-MM-DD')
const temporadaId = z.string().regex(/^\d{4}-\d{4}$/, 'temporada YYYY-YYYY')

export const CATEGORIAS = ['promesa', 'principiante', 'alevin', 'infantil', 'cadete'] as const
export const CATEGORIA_ETIQUETA: Record<(typeof CATEGORIAS)[number], string> = {
  promesa: 'Promesas',
  principiante: 'Principiantes',
  alevin: 'Alevín',
  infantil: 'Infantil',
  cadete: 'Cadete',
}

export const ClubSchema = z.object({
  nombre: z.string(),
  nombreCorto: z.string(),
  descripcion: z.string(),
  email: z.email(),
  emailProvisional: z.boolean(),
  redes: z.array(z.object({ red: z.string(), url: z.url() })),
})

export const TemporadaSchema = z.object({
  id: temporadaId,
  nombre: z.string(),
  inicio: fechaISO,
  fin: fechaISO,
})

export const PersonaTecnicaSchema = z.object({
  slug,
  nombre: z.string(),
  apellidos: z.string(),
  cargo: z.string(),
  fuente: z.string(),
})

export const CorredorSchema = z.object({
  slug,
  nombre: z.string(),
  apellidos: z.string(),
  rama: z.enum(['masculina', 'femenina']),
  escuela: z.boolean(),
  publicable: z.boolean(),
  temporadas: z.array(z.object({ temporada: temporadaId, categoria: z.enum(CATEGORIAS) })).min(1),
  fuente: z.string(),
  pendiente: z.string().optional(),
})

export const CarreraSchema = z.object({
  slug,
  nombre: z.string(),
  disciplina: z.enum(['ciclocross', 'xco']),
  fecha: fechaISO,
  fechaFin: fechaISO.optional(), // pruebas de varios días
  lugar: z.string(),
  comunidad: z.string().optional(),
  pendiente: z.string().optional(), // datos por confirmar (no se muestra)
  federacionUrl: z.url().optional(),
  inscripcionUrl: z.url().optional(),
  estado: z.enum(['programada', 'disputada', 'suspendida']),
  categorias: z.array(z.enum(CATEGORIAS)).default([]),
  inscritosClub: z.array(slug).default([]),
})

export const ResultadoSchema = z.object({
  carrera: slug,
  corredor: slug,
  categoria: z.enum(CATEGORIAS),
  puesto: z.number().int().positive().nullable(), // null = no clasificado / abandono
  tiempo: z.string().optional(),
  fuente: z.url(),
  fechaVerificacion: fechaISO,
})
export const ResultadosCarreraSchema = z.array(ResultadoSchema)

export const PatrocinadorSchema = z.object({
  slug,
  nombre: z.string(),
  url: z.url().optional(),
  logo: z.string(),
  logoAlt: z.string().min(1),
  temporadas: z.array(temporadaId),
})

export type Club = z.infer<typeof ClubSchema>
export type Temporada = z.infer<typeof TemporadaSchema>
export type PersonaTecnica = z.infer<typeof PersonaTecnicaSchema>
export type Corredor = z.infer<typeof CorredorSchema>
export type Carrera = z.infer<typeof CarreraSchema>
export type Resultado = z.infer<typeof ResultadoSchema>
export type Patrocinador = z.infer<typeof PatrocinadorSchema>
