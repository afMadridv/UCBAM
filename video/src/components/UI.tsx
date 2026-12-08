import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';

/** Fondo continuo de todo el reel: degradé noche, grilla que deriva y halo. */
export const Fondo: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const deriva = (frame * 0.4) % 60;
  const hx = width / 2 + Math.sin(frame / 90) * width * 0.25;
  const hy = height / 2 + Math.cos(frame / 120) * height * 0.2;
  return (
    <AbsoluteFill style={{background: `linear-gradient(160deg, ${C.lienzo}, ${C.noche} 70%)`}}>
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(rgba(123,163,201,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(123,163,201,.07) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          backgroundPosition: `${deriva}px ${deriva}px`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${hx}px ${hy}px, rgba(74,122,167,.35), transparent 45%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Notificación tipo toast que entra y sale con spring. */
export const Toast: React.FC<{
  desde: number;
  hasta?: number;
  titulo: string;
  texto?: string;
  icono?: string;
  color?: string;
  style?: React.CSSProperties;
}> = ({desde, hasta = 1e9, titulo, texto, icono = '✓', color = C.verde, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ent = spring({frame: frame - desde, fps, config: {damping: 14, stiffness: 140}});
  const sal = spring({frame: frame - hasta, fps, config: {damping: 200}});
  const p = Math.max(0, ent - sal);
  return (
    <div
      style={{
        position: 'absolute',
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        padding: '18px 26px 18px 18px',
        borderRadius: 20,
        background: 'rgba(255,255,255,.97)',
        boxShadow: '0 24px 60px rgba(0,0,0,.4)',
        fontFamily: FONT,
        opacity: p,
        transform: `translateY(${(1 - p) * -50}px) scale(${0.85 + 0.15 * p})`,
        ...style,
      }}
    >
      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: 14,
          background: color,
          color: '#fff',
          display: 'grid',
          placeItems: 'center',
          fontSize: 28,
          fontWeight: 700,
        }}
      >
        {icono}
      </div>
      <div>
        <div style={{fontSize: 26, fontWeight: 700, color: C.texto}}>{titulo}</div>
        {texto && <div style={{fontSize: 20, color: C.suave, marginTop: 2}}>{texto}</div>}
      </div>
    </div>
  );
};

/** Título de escena: palabras que suben una tras otra. */
export const Titular: React.FC<{
  lineas: string[];
  desde?: number;
  tamano: number;
  color?: string;
  acento?: number;
  style?: React.CSSProperties;
}> = ({lineas, desde = 0, tamano, color = '#fff', acento = -1, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{fontFamily: FONT, fontWeight: 800, lineHeight: 1.02, letterSpacing: '-.02em', ...style}}>
      {lineas.map((l, i) => {
        const p = spring({frame: frame - desde - i * 6, fps, config: {damping: 200}});
        return (
          <div key={l} style={{overflow: 'hidden', paddingBottom: tamano * 0.08}}>
            <div
              style={{
                fontSize: tamano,
                color: i === acento ? C.oro : color,
                transform: `translateY(${(1 - p) * 110}%)`,
              }}
            >
              {l}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Etiqueta chica en mayúsculas espaciadas, como las del panel de UCBAM. */
export const Etiqueta: React.FC<{texto: string; desde?: number; style?: React.CSSProperties}> = ({
  texto,
  desde = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [desde, desde + 15], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        fontFamily: FONT,
        fontSize: 22,
        letterSpacing: '.22em',
        textTransform: 'uppercase',
        color: C.acentoCla,
        opacity: o,
        ...style,
      }}
    >
      {texto}
    </div>
  );
};

/** Lo que significa la sigla: "Your Collage By Andrés Madrid", iniciales en dorado. */
export const Significado: React.FC<{desde: number; tamano: number; style?: React.CSSProperties}> = ({
  desde,
  tamano,
  style,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const palabras = ['Your', 'Collage', 'By', 'Andrés', 'Madrid'];
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: `0 ${tamano * 0.32}px`,
        fontFamily: FONT,
        fontSize: tamano,
        fontWeight: 600,
        letterSpacing: '.01em',
        color: '#d5e2ef',
        ...style,
      }}
    >
      {palabras.map((p, i) => {
        const e = spring({frame: frame - desde - i * 4, fps, config: {damping: 200}});
        return (
          <span key={p} style={{opacity: e, transform: `translateY(${(1 - e) * 16}px)`}}>
            <b style={{color: C.oro, fontWeight: 800}}>{p[0]}</b>
            {p.slice(1)}
          </span>
        );
      })}
    </div>
  );
};

/** Cursor de puntero (círculo con halo). */
export const Cursor: React.FC<{x: number; y: number; visible?: number; presionado?: boolean}> = ({
  x,
  y,
  visible = 1,
  presionado,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x - 18,
      top: y - 18,
      width: 36,
      height: 36,
      borderRadius: '50%',
      background: 'rgba(255,255,255,.9)',
      boxShadow: '0 0 0 8px rgba(255,255,255,.25), 0 6px 18px rgba(0,0,0,.4)',
      transform: `scale(${presionado ? 0.75 : 1})`,
      opacity: visible,
    }}
  />
);
