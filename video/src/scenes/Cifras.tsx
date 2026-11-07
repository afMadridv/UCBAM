import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';
import {tramo, useFormato} from '../lib';
import {Etiqueta, Titular} from '../components/UI';

const DATOS = [
  {valor: 0, sufijo: '', texto: 'servidores · todo en el navegador', color: C.verde},
  {valor: 25, sufijo: '+', texto: 'fuentes del sistema', color: C.oro},
  {valor: 3840, sufijo: ' px', texto: 'export 4K al tamaño exacto', color: C.acentoCla},
  {valor: 80, sufijo: '', texto: 'pasos de deshacer', color: C.rojo},
];

const FORMATOS = [
  'IG Post', 'IG Historia', 'Facebook', 'X',
  'YouTube', 'Pinterest', 'Full HD', '2K QHD',
  '4K UHD', 'Móvil 2K', 'A4 · 300', 'Libre',
];

/** Contador que sube con easing y se frena al llegar. */
const Contador: React.FC<{valor: number; sufijo: string; desde: number; tamano: number; color: string}> = ({
  valor,
  sufijo,
  desde,
  tamano,
  color,
}) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [desde, desde + 55], [0, valor], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  return (
    <span style={{fontSize: tamano, fontWeight: 800, color, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}}>
      {Math.round(v).toLocaleString('es-AR')}
      {sufijo}
    </span>
  );
};

const Tarjeta: React.FC<{i: number; ancho: number}> = ({i, ancho}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const d = DATOS[i];
  const desde = 30 + i * 14;
  const p = spring({frame: frame - desde, fps, config: {damping: 15, stiffness: 120}});
  const flota = Math.sin((frame + i * 20) / 28) * 6;
  return (
    <div
      style={{
        width: ancho,
        padding: '28px 30px',
        borderRadius: 24,
        background: 'rgba(255,255,255,.06)',
        border: '1px solid rgba(255,255,255,.14)',
        backdropFilter: 'blur(8px)',
        fontFamily: FONT,
        opacity: p,
        transform: `translateY(${(1 - p) * 80 + flota}px)`,
      }}
    >
      <Contador valor={d.valor} sufijo={d.sufijo} desde={desde} tamano={ancho < 420 ? 66 : 78} color={d.color} />
      <div style={{fontSize: 24, color: '#d5e2ef', marginTop: 6}}>{d.texto}</div>
    </div>
  );
};

/** "Calendario" de formatos: celdas que se encienden en barrido. */
const Formatos: React.FC<{ancho: number}> = ({ancho}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const celda = (ancho - 3 * 12) / 4;
  const activa = Math.floor(interpolate(frame, [120, 300], [0, FORMATOS.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const p = spring({frame: frame - 90, fps, config: {damping: 200}});
  return (
    <div style={{width: ancho, opacity: p, transform: `translateY(${(1 - p) * 50}px)`, fontFamily: FONT}}>
      <div style={{fontSize: 22, letterSpacing: '.2em', color: C.acentoCla, marginBottom: 14}}>FORMATOS LISTOS</div>
      <div style={{display: 'grid', gridTemplateColumns: `repeat(4, ${celda}px)`, gap: 12}}>
        {FORMATOS.map((f, i) => {
          const on = i < activa;
          const actual = i === activa - 1;
          return (
            <div
              key={f}
              style={{
                height: celda * 0.62,
                borderRadius: 14,
                display: 'grid',
                placeItems: 'center',
                fontSize: 21,
                fontWeight: 600,
                color: on ? C.texto : 'rgba(255,255,255,.5)',
                background: on ? (actual ? C.oro : '#fff') : 'rgba(255,255,255,.06)',
                border: `1px solid ${on ? 'transparent' : 'rgba(255,255,255,.12)'}`,
                transform: `scale(${actual ? 1.06 : 1})`,
              }}
            >
              {f}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Línea de tiempo del historial: el cabezal retrocede un único paso. */
const Historial: React.FC<{ancho: number}> = ({ancho}) => {
  const frame = useCurrentFrame();
  const pasos = 8;
  const paso = ancho / (pasos - 1);
  const pos = tramo(frame, 250, 290, pasos - 1, pasos - 2);
  const o = tramo(frame, 220, 240);
  return (
    <div style={{width: ancho, opacity: o, fontFamily: FONT}}>
      <div style={{fontSize: 22, letterSpacing: '.2em', color: C.acentoCla, marginBottom: 22}}>
        DESHACER = SOLO EL ÚLTIMO PASO
      </div>
      <div style={{position: 'relative', height: 40}}>
        <div style={{position: 'absolute', top: 18, left: 0, right: 0, height: 4, background: 'rgba(255,255,255,.18)', borderRadius: 2}} />
        <div style={{position: 'absolute', top: 18, left: 0, width: pos * paso, height: 4, background: C.acentoCla, borderRadius: 2}} />
        {Array.from({length: pasos}, (_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: i * paso - 10,
              top: 10,
              width: 20,
              height: 20,
              borderRadius: '50%',
              background: i <= pos + 0.01 ? C.acentoCla : 'rgba(255,255,255,.25)',
            }}
          />
        ))}
        <div
          style={{
            position: 'absolute',
            left: pos * paso - 20,
            top: 0,
            width: 40,
            height: 40,
            borderRadius: '50%',
            border: `4px solid ${C.oro}`,
            boxShadow: `0 0 24px ${C.oro}`,
          }}
        />
      </div>
    </div>
  );
};

/** 23–35 s · Cifras: contadores, formatos y el historial. */
export const Cifras: React.FC = () => {
  const {vertical} = useFormato();

  if (vertical) {
    return (
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 130, gap: 0}}>
        <Etiqueta texto="02 · Por dentro" />
        <Titular lineas={['Todo pasa', 'en tu navegador']} tamano={92} acento={1} style={{textAlign: 'center', marginTop: 12}} />
        <div style={{display: 'grid', gridTemplateColumns: '440px 440px', gap: 24, marginTop: 60}}>
          {DATOS.map((_, i) => (
            <Tarjeta key={i} i={i} ancho={440} />
          ))}
        </div>
        <div style={{marginTop: 70}}>
          <Formatos ancho={904} />
        </div>
        <div style={{marginTop: 70}}>
          <Historial ancho={880} />
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{padding: '90px 110px', flexDirection: 'row', gap: 90}}>
      <div style={{width: 820}}>
        <Etiqueta texto="02 · Por dentro" />
        <Titular lineas={['Todo pasa en', 'tu navegador']} tamano={88} acento={1} style={{marginTop: 12}} />
        <div style={{display: 'grid', gridTemplateColumns: '390px 390px', gap: 24, marginTop: 48}}>
          {DATOS.map((_, i) => (
            <Tarjeta key={i} i={i} ancho={390} />
          ))}
        </div>
      </div>
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 80}}>
        <Formatos ancho={760} />
        <Historial ancho={740} />
      </div>
    </AbsoluteFill>
  );
};
