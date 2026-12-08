import {useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';

export type Palabra = {texto: string; inicio: number; fin: number};
export type Frase = {id: string; texto: string; duracion: number; palabras: Palabra[]};

/** Corta una frase en renglones cortos: máximo 5 palabras o en cada pausa. */
const enRenglones = (palabras: Palabra[]) => {
  const renglones: Palabra[][] = [];
  let actual: Palabra[] = [];
  palabras.forEach((p, i) => {
    const pausa = i > 0 && p.inicio - palabras[i - 1].fin > 0.3;
    if (actual.length && (actual.length >= 5 || pausa)) {
      renglones.push(actual);
      actual = [];
    }
    actual.push(p);
  });
  if (actual.length) renglones.push(actual);
  return renglones;
};

/**
 * Subtítulos palabra por palabra. `desde` es el cuadro absoluto donde
 * arranca el audio de la frase; la palabra que se está diciendo va en dorado.
 */
export const Subtitulos: React.FC<{frase: Frase; desde: number}> = ({frase, desde}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const vertical = height > width;
  const t = (frame - desde) / fps;

  const renglones = enRenglones(frase.palabras);
  const visible = renglones.find(
    (r, i) => t >= r[0].inicio - 0.05 && (i === renglones.length - 1 ? t <= r[r.length - 1].fin + 0.6 : t < renglones[i + 1][0].inicio - 0.05),
  );
  if (!visible) return null;

  /* entrada breve de cada renglón */
  const edad = t - visible[0].inicio;
  const entrada = Math.min(1, Math.max(0, edad / 0.18));

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        /* 9:16: por encima de la zona que tapa la UI de Reels/Shorts */
        bottom: vertical ? 300 : 56,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 100,
      }}
    >
      <div
        style={{
          maxWidth: vertical ? 900 : 1400,
          padding: vertical ? '16px 28px' : '12px 26px',
          borderRadius: 18,
          background: 'rgba(10,16,24,.9)',
          boxShadow: '0 0 0 1px oklch(1 0 0 / 0.08), 0 16px 40px rgba(0,0,0,.35)',
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: vertical ? 54 : 44,
          lineHeight: 1.2,
          textAlign: 'center',
          color: '#fff',
          opacity: entrada,
          transform: `translateY(${(1 - entrada) * 12}px)`,
        }}
      >
        {visible.map((p, i) => {
          const hablando = t >= p.inicio && t < p.fin + 0.05;
          const dicha = t >= p.fin;
          return (
            <span key={i} style={{color: hablando ? C.oro : dicha ? '#fff' : 'rgba(255,255,255,.55)'}}>
              {p.texto}
              {i < visible.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </div>
    </div>
  );
};
