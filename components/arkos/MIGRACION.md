# Arkos FC: cómo llevar esta demo a un proyecto propio

La demo vive dentro de `webi-website-content`, pero está armada para salir de ahí sin reescribirla.
Hoy los datos se guardan en el navegador (localStorage). En el sistema real se guardan en una base de datos.
La pantalla, las reglas y los textos no cambian.

## Qué se copia

| Carpeta / archivo | Qué es |
|---|---|
| `components/arkos/` | Toda la interfaz (sitio público + paneles de los 5 roles) |
| `lib/arkos/data.ts` | Jugadores, categorías y motor del torneo (funciones puras) |
| `lib/arkos/club.ts` | Entidades, estado y **reglas de negocio** (alertas, citación, altas) |
| `lib/arkos/config.ts` | Nombre del club, `DEMO`, rutas de imágenes, textos fijos |
| `app/demo/arkos/` | `page.tsx` (fuentes y metadatos) y `arkos.css` (todo bajo la clase `.ark`) |
| `public/demo/arkos/` | Logo e imágenes |

Dependencias: `next`, `react`, `tailwindcss` v4 y `lucide-react`. Nada más.

## Pasos para el proyecto nuevo (arkosfutbolclub.com.ar)

1. Crear un Next.js nuevo y copiar lo de la tabla, conservando las rutas (`@/lib/arkos/...`).
2. Mover `app/demo/arkos/page.tsx` a `app/page.tsx`. Lo mismo con `arkos.css`.
3. En `lib/arkos/config.ts` poner `DEMO: false` (desaparecen la franja "Demo" y "Reiniciar demo") y cambiar `ASSETS` a `/arkos`.
4. Borrar `robots: { index: false }` del `metadata`: la demo no se indexa, el sitio real sí.
5. Subir a Vercel, agregar el dominio y apuntar el DNS. Para un `.com.ar` el registro se hace en NIC Argentina, con la clave fiscal de ARCA, y después se delega el DNS a Vercel.

## Qué cambia de "demo" a "real"

La regla es una sola: **cada `set((s) => ...)` del store se convierte en una llamada a la API**. Las pantallas no se tocan.

| Hoy (demo) | En producción |
|---|---|
| `store.tsx` guarda `DemoState` en localStorage | Lee y escribe en la base vía rutas `app/api/*` |
| Elegir rol con un botón (`PLogin`) | Login real con usuario y contraseña; el rol sale de la cuenta |
| Jugadores sintéticos (`PLAYERS`, `ARCHIVO`, `INSCRIPTOS`) | Tablas reales; se carga la base de Arkos una vez |
| Subir planificación / foto de noticia guarda solo el nombre o una miniatura | Almacenamiento de archivos (por ejemplo Vercel Blob o S3) |
| Alertas (asistencia sin cargar, 3 faltas) solo dentro del panel | Las mismas reglas corren en el servidor y además mandan WhatsApp o mail |
| Encuesta y voto: una respuesta por navegador | Una respuesta por familia, validada contra la cuenta |
| Citación: el PNG se arma en el navegador | **Se queda igual**, no necesita servidor |

## Las reglas ya están separadas de la pantalla

Estas funciones están en `lib/arkos/club.ts`. No usan React y se pueden mover al servidor sin cambiar su lógica:

- `missingAtt`: entrenamientos pasados sin asistencia completa.
- `absStreaks`: jugadores con 3 o más faltas seguidas.
- `citacionIssues`: convocados que no están al día y todavía sin autorización de coordinación.
- `oweOf` y `paseOf`: deuda y condición del pase.
- `coachStatus`: indicadores de supervisión de cada entrenador.

## Tablas sugeridas (PostgreSQL)

```
usuarios        id, email, hash, rol (presidencia|admin|coord|coach|familia), nombre
jugadores       id, nombre, dni, categoria, estado (activo|inactivo|ex), numero, apto_vence, pase (propio|prestamo|libre|tramite), tutor_id
tutores         id, usuario_id, nombre, telefono
inscripciones   id, jugador_id, fecha, medio, comprobante_url, alta_fecha, recibo
cuotas          id, jugador_id, periodo, monto, pagada, medio, recibo
asistencias     id, categoria, fecha, jugador_id | invitado_nombre, marca (P|A|T), cargada_por
planificaciones id, categoria, semana, archivo_url, entrenador_id
partidos        id, categoria, competencia, rival, fecha, local, gf, gc
convocados      partido_id, jugador_id, autorizado_por
autorizaciones  id, jugador_id, partido_id, estado (pendiente|ok|no), resuelta_por
noticias        id, titulo, texto, etiqueta, imagen_url, fecha, autor_id
convenios       id, entidad, tipo (AFA|liga|club), estado, vence
pedidos         id, articulo, talle, jugador_id, estado, fecha
catalogo        id, nombre, precio, talles, disponible
evaluaciones    id, entrenador_id, puntaje, fecha
encuesta        id, familia_id, club, entrenadores, instalaciones, comentario
votos           familia_id, categoria, jugador_id
```

El torneo (`makeTournament`) ya genera fixture y tablas con funciones puras: solo hay que alimentarlo con los resultados guardados.

## Lo que queda "a futuro" en la demo

Calificación de jugadores por el entrenador, ranking de desafíos y evaluaciones visibles para la familia aparecen como "Próximamente". Entran en una segunda etapa sin tocar lo ya hecho.
