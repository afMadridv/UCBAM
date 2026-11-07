# UCBAM · Reel de presentación (60–90 s)

## 1. Análisis del producto

**Qué es.** Editor de collages en el navegador. Recortás fotos a mano alzada (o punto por punto),
cada recorte se vuelve una capa que movés, escalás y rotás, y exportás el collage en PNG/JPG al
tamaño exacto del formato elegido.

**Propuesta de valor (lo que el video tiene que vender):**

1. **Recorte a mano alzada** con Path2D + `clip()`, zoom dentro del recorte y modo *Por puntos*.
2. **Calidad**: el recorte guarda la resolución original; se escala sin pixelarse. Export hasta 4K.
3. **Libertad creativa**: pincel (pincel, marcador, lápiz, neón), textos con ~25 fuentes, bordes.
4. **Formatos listos**: Instagram, historias, YouTube, fondos de pantalla 4K, A4.
5. **Sin miedo a equivocarse**: deshacer revierte *solo el último paso*.
6. **Privacidad y cero instalación**: HTML/CSS/JS vanilla, sin servidor, sin red, export sin EXIF.
7. **Funciona en el celular**: pellizco para zoom, gestos táctiles.

**Interfaz.** Barra superior (UCBAM · Archivo · Editar · Ayuda · Deshacer · Descargar), herramientas
a la izquierda (lápiz, mover, pincel, texto, rotar, borrar, zoom), lienzo central sobre fondo
oscuro `#2c333c`, panel derecho claro (Subir fotos, Tus fotos, Capas, Capa seleccionada, Texto,
Fondo, Mesa de recorte), pie con crédito. Acento `#4a7aa7`, dorado `#e8c25b`.

**Concepto creativo: "Cortá. Armá. Exportá."** El hilo visual es el **trazo punteado blanco**
(el mismo de la herramienta de recorte): abre el video rodeando el logo, recorta la foto en el
walkthrough y cierra rodeando la firma.

## 2. Estructura y guion técnico

30 fps · 2030 cuadros · **67,7 s**. Transiciones de 20 cuadros solapadas.
MG = motion graphics por código · UI = grabación real (o mockup de respaldo).

| Tiempo | Escena | Contenido | 9:16 (1080×1920) | 16:9 (1920×1080) |
|---|---|---|---|---|
| **0,0–1,0** | Intro · gancho | Fondo noche con grilla. Etiqueta "PRESENTAMOS". | Centrado arriba del medio. | Centrado. |
| 1,0–2,5 | | Letras **U C B A M** caen con rebote alternando giro (spring 12/120). | 260 px, ocupa ~90 % del ancho. | 300 px. |
| 1,3–4,0 | | Trazo punteado blanco se dibuja alrededor del logo (MG). | Óvalo alto. | Óvalo apaisado. |
| 2,0–2,8 | | "Collages recortados **a mano alzada**". | 50 px, 2 líneas. | 46 px, 1 línea. |
| 3,7–5,0 | | Chips: HTML · CSS · JavaScript vanilla · 0 servidores. | Se envuelven en 2 filas. | 1 fila. |
| 6,3–8,0 | | Todo sube 40 px → **fade**. | | |
| **7,3–8,6** | 01 Recorte | Título "Recortá / *a mano alzada*". | Título arriba, dispositivo debajo. | Título columna izq. (560 px) + texto técnico. |
| 8,6–14,0 | | **UI**: dentro del dispositivo se traza el contorno de la figura; barra de estado cuenta "Trazo abierto · N puntos". | **Celular** 1,55×, centrado. Grabación 390×844. | **Laptop** 0,82× a la derecha. Grabación 1280×800. |
| 14,0–15,0 | | Trazo se cierra solo, máscara oscurece el resto. "Trazo cerrado · 128 puntos". | | |
| 14,9–18,3 | | **Toast** "Recorte agregado · resolución original". | Toast arriba del celular. | Toast arriba a la derecha. |
| 15,6–17,0 | | La pieza recortada **salta fuera** del dispositivo con borde blanco y sombra (MG). | Sale a la derecha, abajo. | Sale a la derecha. |
| 18,3–22,3 | | Tarjeta flotante **A mano / Por puntos**: vértices aparecen uno por clic, se cierra la figura. | Abajo a la izq. | Abajo a la der. |
| 22,3 | | **Slide** desde la derecha. | | |
| **21,7–33,7** | 02 Por dentro | Título "Todo pasa / *en tu navegador*". | Título → 2×2 tarjetas → formatos → historial (columna única). | Izq.: título + 2×2 tarjetas. Der.: formatos + historial. |
| 22,7–25,5 | | **Contadores**: 0 servidores · 25+ fuentes · 3840 px export 4K · 80 pasos de deshacer. Tarjetas glass flotando. | 440 px c/u. | 390 px c/u. |
| 24,7–31,7 | | **Grilla de formatos** (tipo calendario): IG Post, Historia, Facebook, X, YouTube, Pinterest, Full HD, 2K, **4K**, Móvil 2K, A4, Libre; se encienden en barrido, la actual en dorado. | 904 px de ancho. | 760 px. |
| 29,0–31,4 | | **Historial**: 8 pasos, el cabezal dorado retrocede **uno solo**. "DESHACER = SOLO EL ÚLTIMO PASO". | | |
| 33,0 | | **Wipe** desde la izquierda. | | |
| **33,0–48,0** | 03 Collage | Título "Armalo / *a tu manera*". | Lienzo 880 px arriba, panel de capas abajo. | Lienzo 860 px izq., título + panel der. |
| 33,7–35,4 | | 3 recortes (playa, ciudad, bosque) entran volando y rotando a su lugar. Panel de capas suma filas en sincronía. | | |
| 39,0–41,0 | | Trazo **neón** dorado se dibuja. Toast "Trazo de pincel · vectorial". | Toasts sobre el lienzo, a la der. | Toasts arriba a la der. |
| 41,3–43,0 | | Texto "VERANO 26" se escribe letra a letra con cursor. Toast "Texto agregado · Impact · 150 px". | | |
| 44,0–45,7 | | Selección con contorno azul; la pieza se agranda (escalado sin pérdida). | | |
| 46,0–47,0 | | Fila "Texto 05" se reordena en el panel. Toast "Capas reordenadas". | | |
| 47,3 | | **Slide** desde abajo. | | |
| **47,3–59,3** | 04 Donde quieras | Título "Del escritorio / *al celular*". | Laptop 0,62× arriba, celular 1,1× al frente abajo. | Laptop 0,72× izq., celular 0,98× der. superpuesto. |
| 47,5–48,5 | | Laptop sube, celular entra rotando y flota (bob). **UI**: collage terminado con panel de capas real. | | |
| 50,8–53,5 | | **Pellizco**: dos dedos se abren, el lienzo del celular hace zoom 100→170 %. Estado "Pellizco · N %". | | |
| 55,6 | | Toast "Exportado · ucbam-1080x1080.png · sin EXIF". | | |
| 58,7 | | **Fade**. | | |
| **58,7–67,7** | Cierre · CTA | "DESARROLLADO POR" · **Andrés** / ***Madrid*** (dorado). Trazo dorado lo rodea. | Nombre en 2 líneas, 170 px. | 1 línea, 190 px. |
| 62,4 | | Pastilla blanca **andresmadrid.vercel.app ↗** (CTA). | 40 px. | 38 px. |
| 63,7–67,7 | | "UCBAM · HTML · CSS · JAVASCRIPT". Fin. | | |

**Zonas seguras.** 9:16: nada importante en los 250 px inferiores ni 200 superiores (UI de Reels/
Shorts). 16:9: márgenes de 90 px laterales.

**Audio sugerido.** Pista electrónica 110–120 BPM. Golpes en: caída de letras (1,0 s), cierre del
trazo (14,0 s), salto de la pieza (15,6 s), cada contador (22,7 s+), toasts, CTA (62,4 s). Para
agregarla: `public/musica.mp3` + `<Audio src={staticFile('musica.mp3')} />` en `Reel.tsx`.

## 3. Implementación (Remotion)

```
video/
  src/Root.tsx           2 composiciones: ReelVertical 1080×1920, ReelHorizontal 1920×1080
  src/Reel.tsx           TransitionSeries con las 6 escenas + fondo continuo
  src/lib.ts             useFormato() (vertical/horizontal), tramo(), mancha() trazo determinista
  src/grabaciones.ts     qué escena usa grabación real y cuál el mockup
  src/components/        Dispositivos (Laptop/Movil), AppUI (réplica de la UI), Pantalla, UI (Toast, Titular…)
  src/scenes/            Intro, Recorte, Cifras, Collage, Dispositivos, Cierre
```

- **Un solo componente, dos formatos.** Cada escena llama a `useFormato()` y elige layout. No hay
  dos copias del guion: cambia la disposición, no el tiempo.
- **Híbrido MG + UI real.** `<Pantalla grabacion="...">` muestra el `.mp4` con `OffthreadVideo` si
  está cargado en `grabaciones.ts`; si no, el mockup animado. El video se renderiza siempre.
- Los marcos de dispositivo tienen pantalla interna de **1280×800** (laptop) y **390×844** (celular):
  las grabaciones entran exactas, sin recortes.

```bash
cd video
npm install
npm run studio          # vista previa con línea de tiempo
npm run render          # out/ucbam-reel-9x16.mp4 y out/ucbam-reel-16x9.mp4
```

## 4. Guía de grabación

**Preparación (una sola vez):**

- Chrome → `F12` → modo dispositivo (`Ctrl+Shift+M`).
  - Escritorio: *Responsive* **1280 × 800**, zoom 100 %.
  - Celular: *Responsive* **390 × 844** (o iPhone 12/13/14).
- Grabá **solo el área del viewport** (OBS con recorte, o ShareX región) a 30 fps, sin cursor del
  sistema en celular. Exportá H.264 `.mp4`.
- Usá fotos con sujeto claro y fondo distinto (persona, auto, mascota). 3 fotos: playa, ciudad,
  algo con color.
- Cerrá el modal de formato antes de grabar, salvo en la toma que lo muestra.

| # | Archivo | Formato | Duración | Acciones exactas | Escena |
|---|---|---|---|---|---|
| 1 | `01-recorte-escritorio.mp4` | 1280×800 | 7 s | Foto ya en la mesa → *Recortar esta foto* → trazar lento alrededor del sujeto y volver al inicio (se cierra solo) → elegir borde blanco → *Recortar*. | 01 Recorte · 16:9 |
| 2 | `02-recorte-movil.mp4` | 390×844 | 7 s | Mismo flujo con el dedo (en DevTools, arrastrando con mouse). Antes de trazar, pellizco/`+` a 200 %. | 01 Recorte · 9:16 |
| 3 | `03-collage-escritorio.mp4` | 1280×800 | 12 s | Lienzo con 3 recortes → mover uno → escalar desde esquina → rotar con el círculo → `B` pincel neón dorado, un trazo → `T` texto "VERANO 26", fuente Impact, dorado → arrastrar la fila de capas. | 04 · laptop (ambos formatos) |
| 4 | `04-pinza-movil.mp4` | 390×844 | 8 s | Collage terminado → zoom con `+` o Ctrl+rueda → *Descargar*. | 04 · celular (ambos formatos) |
| extra | `05-por-puntos.mp4` | 1280×800 | 6 s | Barra de recorte → *Por puntos* → 6 clics → clic en el primero. | Reemplazo opcional de la tarjeta "Por puntos". |
| extra | `06-formatos.mp4` | 1280×800 | 4 s | Archivo → Formato del lienzo → pasar el cursor por las tarjetas → elegir *Escritorio · 4K*. | Opcional en 02. |

**Para activarlas:** copiar a `video/public/grabaciones/` y completar `src/grabaciones.ts`:

```ts
export const GRABACIONES = {
  recorteEscritorio: 'grabaciones/01-recorte-escritorio.mp4',
  recorteMovil: 'grabaciones/02-recorte-movil.mp4',
  collageEscritorio: 'grabaciones/03-collage-escritorio.mp4',
  pinzaMovil: 'grabaciones/04-pinza-movil.mp4',
};
```

**Consejos de captura:** movimientos lentos y decididos (el video los acelera visualmente con el
contexto), pausa de 0,5 s antes y después de cada acción, nada de menús abiertos sobrantes, y el
mismo set de fotos en todas las tomas para continuidad.
