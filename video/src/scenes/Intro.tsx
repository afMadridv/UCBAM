import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, FONT_TITULAR} from '../theme';
import {aPath, mancha, tramo, useFormato} from '../lib';
import {Etiqueta, Significado} from '../components/UI';

/** 0–8 s · Branding: UCBAM gigante, letras que caen y un trazo que lo rodea. */
export const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {vertical, ancho, alto} = useFormato();

  const tamano = vertical ? 260 : 300;
  const letras = 'UCBAM'.split('');

  /* trazo a mano alzada alrededor de la palabra */
  const cx = ancho / 2;
  const cy = alto / 2 - 20;
  const contorno = mancha(cx, cy, vertical ? 470 : 560, 160, 1.3, vertical ? 0.55 : 0.45);
  const avance = tramo(frame, 40, 120);
  const visibles = contorno.slice(0, Math.max(2, Math.floor(avance * contorno.length)));

  const subir = interpolate(frame, [190, 240], [0, -40], {extrapolateLeft: 'clamp'});

  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: `translateY(${subir}px)`}}>
      <svg width={ancho} height={alto} style={{position: 'absolute', inset: 0}}>
        <path
          d={aPath(visibles, avance >= 1)}
          fill="none"
          stroke="#fff"
          strokeWidth={5}
          strokeDasharray="22 16"
          strokeDashoffset={-frame * 1.5}
          strokeLinecap="round"
          opacity={0.9}
        />
      </svg>

      <Etiqueta texto="Presentamos" desde={4} style={{marginBottom: 18}} />

      <div style={{display: 'flex', fontFamily: FONT_TITULAR, fontSize: tamano, lineHeight: 1, color: '#fff'}}>
        {letras.map((l, i) => {
          const p = spring({frame: frame - 8 - i * 5, fps, config: {damping: 12, stiffness: 120}});
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                transform: `translateY(${(1 - p) * -220}px) rotate(${(1 - p) * (i % 2 ? 18 : -18)}deg)`,
                opacity: p,
                letterSpacing: '.04em',
                textShadow: '0 20px 60px rgba(0,0,0,.45)',
              }}
            >
              {l}
            </span>
          );
        })}
      </div>

      {/* mientras la voz deletrea U-C-B-A-M en inglés */}
      <Significado desde={34} tamano={vertical ? 46 : 44} style={{marginTop: 22, maxWidth: vertical ? 900 : 1400}} />

      <div
        style={{
          fontFamily: FONT,
          fontSize: vertical ? 50 : 46,
          color: C.acentoCla,
          marginTop: 22,
          textAlign: 'center',
          opacity: tramo(frame, 112, 135),
          transform: `translateY(${tramo(frame, 112, 135, 30, 0)}px)`,
          maxWidth: vertical ? 860 : 1400,
        }}
      >
        Collages recortados <b style={{color: '#fff'}}>a mano alzada</b>
      </div>

      <div style={{display: 'flex', gap: 16, marginTop: 50, flexWrap: 'wrap', justifyContent: 'center'}}>
        {['HTML', 'CSS', 'JavaScript vanilla', '0 servidores'].map((t, i) => {
          const p = spring({frame: frame - 150 - i * 6, fps, config: {damping: 200}});
          return (
            <span
              key={t}
              style={{
                fontFamily: FONT,
                fontSize: 28,
                color: '#fff',
                padding: '12px 24px',
                borderRadius: 999,
                border: '1px solid rgba(255,255,255,.25)',
                background: 'rgba(255,255,255,.07)',
                opacity: p,
                transform: `scale(${0.7 + 0.3 * p})`,
              }}
            >
              {t}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
