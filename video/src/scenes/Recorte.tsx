import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';
import {aPath, mancha, Punto, tramo, useFormato} from '../lib';
import {Foto} from '../components/Foto';
import {AppEscritorio, AppMovil} from '../components/AppUI';
import {Laptop, Movil} from '../components/Dispositivos';
import {Etiqueta, Titular, Toast} from '../components/UI';
import {Pantalla} from '../components/Pantalla';

const PUNTOS = 128;
const contorno = mancha(200, 320, 82, PUNTOS, 0.6, 1.35);
const contornoBase = contorno;

/**
 * Lo que se ve dentro del lienzo de la app: la foto, el trazo que se va
 * dibujando punto por punto y, al cerrarse, la máscara que oscurece el resto.
 */
const ModoRecorte: React.FC<{avance: number; mascara: number}> = ({avance, mascara}) => {
  const frame = useCurrentFrame();
  const n = Math.max(2, Math.floor(avance * PUNTOS));
  const visibles = contorno.slice(0, n);
  const cerrado = avance >= 1;
  const punta = visibles[visibles.length - 1];
  return (
    <svg viewBox="0 0 400 500" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      <rect x="-200" y="-200" width="800" height="900" fill="rgba(14,22,32,.82)" />
      <Foto tono="ciudad" id="rec" />
      {cerrado && (
        <path
          d={'M-200 -200 H600 V700 H-200 Z ' + aPath(contorno, true)}
          fill="rgba(14,22,32,.66)"
          fillRule="evenodd"
          opacity={mascara}
        />
      )}
      <path
        d={aPath(visibles, cerrado)}
        fill="none"
        stroke="#fff"
        strokeWidth={2.6}
        strokeDasharray="9 7"
        strokeDashoffset={-frame * 0.6}
        strokeLinejoin="round"
      />
      <circle cx={contorno[0][0]} cy={contorno[0][1]} r={6} fill="#fff" stroke={C.acento} strokeWidth={2} />
      {!cerrado && <circle cx={punta[0]} cy={punta[1]} r={9} fill="rgba(255,255,255,.85)" />}
    </svg>
  );
};

/** Pieza recortada que "salta" fuera del dispositivo. */
export const Pieza: React.FC<{
  ancho: number;
  borde?: string;
  tono?: 'ciudad' | 'playa' | 'bosque';
  id: string;
  forma?: Punto[];
}> = ({ancho, borde, tono = 'ciudad', id, forma}) => {
  const contorno = forma || contornoBase;
  const xs = contorno.map((p) => p[0]);
  const ys = contorno.map((p) => p[1]);
  const x0 = Math.min(...xs) - 6;
  const y0 = Math.min(...ys) - 6;
  const w = Math.max(...xs) - x0 + 6;
  const h = Math.max(...ys) - y0 + 6;
  return (
    <svg viewBox={`${x0} ${y0} ${w} ${h}`} width={ancho} height={(ancho * h) / w} style={{overflow: 'visible'}}>
      <defs>
        <clipPath id={`clip-${id}`}>
          <path d={aPath(contorno, true)} />
        </clipPath>
      </defs>
      <g clipPath={`url(#clip-${id})`}>
        <Foto tono={tono} id={`p-${id}`} />
      </g>
      {borde && <path d={aPath(contorno, true)} fill="none" stroke={borde} strokeWidth={5} strokeLinejoin="round" />}
    </svg>
  );
};

/** Demo del modo "por puntos": vértices que aparecen con cada clic. */
const PorPuntos: React.FC<{desde: number; tamano: number}> = ({desde, tamano}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const vertices: Punto[] = [
    [40, 150], [90, 40], [190, 30], [250, 110], [210, 210], [100, 230],
  ];
  const k = tamano / 290;
  const cuantos = Math.min(vertices.length, Math.floor((frame - desde) / 12) + 1);
  const cerrado = frame - desde > vertices.length * 12 + 6;
  const p = spring({frame: frame - desde + 10, fps, config: {damping: 200}});
  if (frame < desde - 10) return null;
  const pts = vertices.slice(0, Math.max(0, cuantos)).map(([x, y]) => [x * k, y * k] as Punto);
  return (
    <div
      style={{
        background: 'rgba(255,255,255,.96)',
        borderRadius: 24,
        padding: 26,
        boxShadow: '0 30px 70px rgba(0,0,0,.45)',
        opacity: p,
        transform: `translateY(${(1 - p) * 60}px)`,
        fontFamily: FONT,
      }}
    >
      <div style={{display: 'flex', gap: 10, marginBottom: 16}}>
        <span style={{padding: '8px 16px', borderRadius: 6, border: `1px solid ${C.borde}`, fontSize: 22}}>A mano</span>
        <span style={{padding: '8px 16px', borderRadius: 6, background: C.acento, color: '#fff', fontSize: 22}}>
          Por puntos
        </span>
      </div>
      <svg width={tamano} height={tamano * 0.85} style={{background: C.lienzo, borderRadius: 12}}>
        {pts.length > 1 && (
          <path d={aPath(pts, cerrado)} fill={cerrado ? 'rgba(232,194,91,.25)' : 'none'} stroke="#fff" strokeWidth={3} />
        )}
        {pts.map(([x, y], i) => (
          <rect key={i} x={x - 7} y={y - 7} width={14} height={14} fill={i === 0 ? C.oro : '#fff'} stroke={C.lienzo} strokeWidth={2} />
        ))}
      </svg>
      <div style={{fontSize: 20, color: C.suave, marginTop: 12, letterSpacing: '.06em'}}>
        {cerrado ? 'FIGURA CERRADA · ' + pts.length + ' PUNTOS' : 'UN CLIC POR VÉRTICE'}
      </div>
    </div>
  );
};

/** 8–23 s · La herramienta estrella: recorte a pulso dentro de la app. */
export const Recorte: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {vertical} = useFormato();

  const avance = tramo(frame, 40, 200);
  const mascara = tramo(frame, 200, 225);
  const n = Math.floor(avance * PUNTOS);
  const estado =
    frame < 40 ? 'Dibujá el contorno' : (avance >= 1 ? 'Trazo cerrado' : 'Trazo abierto') + ` · ${n} puntos`;

  const salto = spring({frame: frame - 250, fps, config: {damping: 12, stiffness: 90}});
  const lienzo = <ModoRecorte avance={avance} mascara={mascara} />;

  const dispositivo = vertical ? (
    <Movil escala={1.55}>
      <Pantalla grabacion="recorteMovil">
        <AppMovil lienzo={lienzo} estado={estado} herramienta={0} />
      </Pantalla>
    </Movil>
  ) : (
    <Laptop escala={0.82}>
      <Pantalla grabacion="recorteEscritorio">
      <AppEscritorio
        lienzo={lienzo}
        estado={estado}
        herramienta={0}
        capas={frame > 235 ? [{nombre: 'Ciudad 01', tipo: 'recorte', color: '#1e6fa8'}] : []}
        seleccion={0}
      />
      </Pantalla>
    </Laptop>
  );

  return (
    <AbsoluteFill>
      {vertical ? (
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 120}}>
          <Etiqueta texto="01 · Recorte" desde={0} />
          <Titular lineas={['Recortá', 'a mano alzada']} tamano={96} acento={1} style={{textAlign: 'center', marginTop: 12}} />
          <div style={{marginTop: 40}}>{dispositivo}</div>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{flexDirection: 'row', alignItems: 'center', padding: '0 90px', gap: 70}}>
          <div style={{width: 560}}>
            <Etiqueta texto="01 · Recorte" desde={0} />
            <Titular lineas={['Recortá', 'a mano', 'alzada']} tamano={112} acento={2} style={{marginTop: 14}} />
            <div style={{fontFamily: FONT, fontSize: 30, color: C.acentoCla, marginTop: 26, lineHeight: 1.4}}>
              Path2D + clip() sobre la foto original. El trazo se cierra solo al volver al inicio.
            </div>
          </div>
          {dispositivo}
        </AbsoluteFill>
      )}

      {/* la pieza recortada sale del dispositivo */}
      <div
        style={{
          position: 'absolute',
          left: vertical ? 560 : 1300,
          top: vertical ? 1180 : 360,
          opacity: salto,
          transform: `translate(${(1 - salto) * -120}px, ${(1 - salto) * 80}px) scale(${0.4 + 0.6 * salto}) rotate(${salto * 8}deg)`,
          filter: 'drop-shadow(0 30px 40px rgba(0,0,0,.55))',
        }}
      >
        <Pieza ancho={vertical ? 300 : 300} borde="#fff" id="salto" />
      </div>

      <Toast
        desde={228}
        hasta={330}
        titulo="Recorte agregado"
        texto="Nueva capa · resolución original"
        style={vertical ? {top: 470, left: 140} : {top: 90, right: 90}}
      />

      <div
        style={{
          position: 'absolute',
          ...(vertical ? {left: 120, bottom: 90} : {right: 120, bottom: 70}),
        }}
      >
        <PorPuntos desde={330} tamano={vertical ? 360 : 300} />
      </div>
    </AbsoluteFill>
  );
};
