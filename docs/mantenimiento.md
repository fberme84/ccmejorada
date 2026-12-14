# Guía de mantenimiento

Todo el contenido vive en `data/` como JSON. El CI valida los datos y falla si algo es inconsistente (`npm run validate`).

## Estructura

```
data/
  club.json                       datos del club y redes
  equipo-tecnico.json
  patrocinadores.json             vacío = la sección no aparece en el menú
  corredores/<slug>.json
  temporadas/2026-2027/
    temporada.json
    carreras/<slug>.json
    resultados/<slug-carrera>.json
```

## Añadir una carrera

1. Abre la ficha en la web de la federación (el acceso automático está bloqueado: copia los datos desde el navegador).
2. Crea `data/temporadas/<temporada>/carreras/<slug>.json`:

```json
{
  "slug": "xco-ejemplo",
  "nombre": "Nombre oficial de la prueba",
  "disciplina": "xco",
  "fecha": "2027-02-08",
  "lugar": "Localidad",
  "comunidad": "Madrid",
  "federacionUrl": "https://fmciclismo.com/...",
  "inscripcionUrl": "https://fmciclismo.com/...",
  "estado": "programada",
  "categorias": ["promesa", "principiante", "alevin", "infantil", "cadete"],
  "inscritosClub": ["pablo-bermejo-sanchez"]
}
```

`disciplina`: `ciclocross` o `xco`. `estado`: `programada`, `disputada` o `suspendida`.

## Añadir resultados

Crea `data/temporadas/<temporada>/resultados/<slug-carrera>.json` con una lista:

```json
[
  { "carrera": "xco-ejemplo", "corredor": "pablo-bermejo-sanchez", "categoria": "principiante",
    "puesto": 3, "fuente": "https://fmciclismo.com/...", "fechaVerificacion": "2027-02-09" }
]
```

`puesto: null` = no clasificado o abandono. El palmarés y las fichas se actualizan solos.

## Añadir un corredor

`data/corredores/<slug>.json` (slug en minúsculas, sin tildes, con guiones). `publicable: false` lo oculta de toda la web. Para una nueva temporada, añade otra entrada en `temporadas`.

## Nueva temporada

Crea `data/temporadas/2026-2027/temporada.json` (octubre a septiembre). La web usa la más reciente como actual.

## Tareas pendientes

- Servicio externo para el formulario de contacto.
- Patrocinadores (con logo y texto alternativo).
- Historia del club.
- Sustituir el correo provisional `web@ccmejorada.es`.
- Calendario de ciclocross 2026-2027 (octubre–enero).
- Nombres oficiales, categorías y enlaces de las carreras XCO.
- Segundo apellido de Miguel Pericuesta y Nacho Torres.
