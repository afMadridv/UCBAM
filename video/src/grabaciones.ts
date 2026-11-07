/*
 * Grabaciones reales de UCBAM (UI walkthrough).
 * Copiá los .mp4 a video/public/grabaciones/ y poné acá el nombre.
 * Si una entrada queda en null, la escena usa el mockup animado por código.
 *
 * Tamaños de captura: escritorio 1280×800, celular 390×844 (ver GUION.md).
 */
export const GRABACIONES: Record<string, string | null> = {
  recorteEscritorio: null, // ej. 'grabaciones/01-recorte-escritorio.mp4'
  recorteMovil: null,      // ej. 'grabaciones/02-recorte-movil.mp4'
  collageEscritorio: null, // ej. 'grabaciones/03-collage-escritorio.mp4'
  pinzaMovil: null,        // ej. 'grabaciones/04-pinza-movil.mp4'
};
