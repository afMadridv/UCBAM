import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';
import {aPath, mancha, tramo, useFormato} from '../lib';
import {Etiqueta, Significado} from '../components/UI';

/** 62–70 s · Firma: quién lo hizo y dónde ver más. */
export const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {vertical, ancho, alto} = useFormato();

  const nombre = ['Andrés', 'Madrid'];
  const tamano = vertical ? 170 : 190;

  const contorno = mancha(ancho / 2, alto / 2, vertical ? 500 : 760, 160, 2.2, vertical ? 0.95 : 0.5);
  const avance = tramo(frame, 50, 140);
  const visibles = contorno.slice(0, Math.max(2, Math.floor(avance * contorno.length)));

  const url = spring({frame: frame - 110, fps, config: {damping: 14, stiffness: 120}});

  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', fontFamily: FONT}}>
      <svg width={ancho} height={alto} style={{position: 'absolute', inset: 0}}>
        <path
          d={aPath(visibles, avance >= 1)}
          fill="none"
          stroke={C.oro}
          strokeWidth={5}
          strokeDasharray="22 16"
          strokeDashoffset={-frame * 1.5}
          strokeLinecap="round"
        />
      </svg>

      <Etiqueta texto="Desarrollado por" desde={6} />

      <div style={{display: 'flex', flexDirection: vertical ? 'column' : 'row', gap: vertical ? 0 : 40, alignItems: 'center', marginTop: 10}}>
        {nombre.map((n, i) => {
          const p = spring({frame: frame - 14 - i * 8, fps, config: {damping: 200}});
          return (
            <div key={n} style={{overflow: 'hidden'}}>
              <div
                style={{
                  fontSize: tamano,
                  fontWeight: 800,
                  letterSpacing: '-.03em',
                  lineHeight: 1.05,
                  color: i === 1 ? C.oro : '#fff',
                  transform: `translateY(${(1 - p) * 110}%)`,
                }}
              >
                {n}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 56,
          padding: '20px 40px',
          borderRadius: 999,
          background: '#fff',
          color: C.texto,
          fontSize: vertical ? 40 : 38,
          fontWeight: 600,
          boxShadow: '0 30px 70px rgba(0,0,0,.4)',
          opacity: url,
          transform: `scale(${0.7 + 0.3 * url})`,
        }}
      >
        andresmadrid.vercel.app ↗
      </div>

      <div
        style={{
          marginTop: 40,
          fontSize: 26,
          letterSpacing: '.2em',
          color: C.acentoCla,
          opacity: tramo(frame, 100, 125),
        }}
      >
        UCBAM =
      </div>
      <Significado desde={104} tamano={vertical ? 40 : 36} style={{marginTop: 10}} />
    </AbsoluteFill>
  );
};
