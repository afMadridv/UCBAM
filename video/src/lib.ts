import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export type Punto = [number, number];

/** Formato actual: vertical (9:16) o horizontal (16:9). */
export const useFormato = () => {
  const {width, height} = useVideoConfig();
  return {vertical: height > width, ancho: width, alto: height};
};

/** Spring de entrada que arranca en `desde`. */
export const useEntrada = (desde: number, config: {damping?: number; stiffness?: number} = {damping: 200}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - desde, fps, config});
};

/** Interpolación con clamp y easing suave, para no repetir opciones. */
export const tramo = (frame: number, desde: number, hasta: number, de = 0, a = 1) =>
  interpolate(frame, [desde, hasta], [de, a], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

/**
 * Contorno tipo "trazo a mano alzada": un círculo deformado por senos.
 * Determinista (sin Math.random), así cada render da el mismo cuadro.
 */
export const mancha = (cx: number, cy: number, r: number, n = 128, semilla = 0, alargue = 1.15): Punto[] =>
  Array.from({length: n}, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (1 + 0.12 * Math.sin(a * 3 + semilla) + 0.07 * Math.cos(a * 5 + semilla * 2));
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * alargue];
  });

export const aPath = (pts: Punto[], cerrado = false) =>
  pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ') +
  (cerrado ? ' Z' : '');
