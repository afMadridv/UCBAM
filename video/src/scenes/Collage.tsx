import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, FONT_TITULAR} from '../theme';
import {mancha, tramo, useFormato} from '../lib';
import {ListaCapas, FilaCapa} from '../components/AppUI';
import {Etiqueta, Titular, Toast} from '../components/UI';
import {Pieza} from './Recorte';

type Tono = 'playa' | 'ciudad' | 'bosque';

const PIEZAS: {tono: Tono; x: number; y: number; ancho: number; rot: number; desde: number; borde?: string; semilla: number}[] = [
  {tono: 'playa', x: 0.06, y: 0.08, ancho: 0.5, rot: -8, desde: 20, semilla: 0.2},
  {tono: 'ciudad', x: 0.48, y: 0.12, ancho: 0.44, rot: 7, desde: 45, borde: '#fff', semilla: 1.4},
  {tono: 'bosque', x: 0.22, y: 0.46, ancho: 0.46, rot: -3, desde: 70, borde: C.oro, semilla: 2.6},
];

const CAPAS: (FilaCapa & {desde: number})[] = [
  {nombre: 'Playa 01', tipo: 'recorte', color: '#3fa9c9', desde: 20},
  {nombre: 'Ciudad 02', tipo: 'recorte', color: '#1e6fa8', desde: 45},
  {nombre: 'Bosque 03', tipo: 'recorte', color: '#a072c4', desde: 70},
  {nombre: 'Dibujo 04', tipo: 'dibujo', color: C.oro, desde: 190},
  {nombre: 'Texto 05', tipo: 'texto', color: '#ffffff', desde: 250},
];

const TEXTO = 'VERANO 26';

/** El lienzo del collage armándose capa por capa. */
const Lienzo: React.FC<{lado: number}> = ({lado}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  /* trazo de pincel neón que se dibuja */
  const trazo = tramo(frame, 180, 240);
  const largo = 1400;

  const letras = Math.floor(interpolate(frame, [250, 300], [0, TEXTO.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));

  /* la última pieza se escala con los mangos */
  const escalaSel = tramo(frame, 330, 380, 1, 1.18);
  const sel = frame > 320 && frame < 420;

  return (
    <div
      style={{
        width: lado,
        height: lado,
        position: 'relative',
        background: `linear-gradient(150deg, #24384d, ${C.lienzo})`,
        borderRadius: 18,
        boxShadow: '0 50px 120px rgba(0,0,0,.55)',
        overflow: 'hidden',
      }}
    >
      {PIEZAS.map((p, i) => {
        const s = spring({frame: frame - p.desde, fps, config: {damping: 13, stiffness: 100}});
        const extra = i === 2 ? escalaSel : 1;
        return (
          <div
            key={p.tono}
            style={{
              position: 'absolute',
              left: p.x * lado,
              top: p.y * lado,
              transform: `translate(${(1 - s) * (i % 2 ? 600 : -600)}px, ${(1 - s) * 200}px) rotate(${p.rot + (1 - s) * 40}deg) scale(${extra})`,
              transformOrigin: 'center',
              opacity: s,
              filter: 'drop-shadow(0 18px 24px rgba(0,0,0,.45))',
              outline: sel && i === 2 ? `2px solid ${C.acentoCla}` : 'none',
              outlineOffset: 6,
            }}
          >
            <Pieza
              ancho={p.ancho * lado}
              tono={p.tono}
              borde={p.borde}
              id={`col-${i}`}
              forma={mancha(200, 320, 82, 96, p.semilla, 1.3)}
            />
          </div>
        );
      })}

      <svg width={lado} height={lado} viewBox="0 0 1000 1000" style={{position: 'absolute', inset: 0}}>
        <defs>
          <filter id="neon">
            <feGaussianBlur stdDeviation="9" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          d="M90 860 C 250 720, 380 940, 520 800 S 800 700, 920 840"
          fill="none"
          stroke={C.oro}
          strokeWidth={22}
          strokeLinecap="round"
          strokeDasharray={largo}
          strokeDashoffset={largo * (1 - trazo)}
          filter="url(#neon)"
        />
        <path
          d="M90 860 C 250 720, 380 940, 520 800 S 800 700, 920 840"
          fill="none"
          stroke="#fff"
          strokeWidth={7}
          strokeLinecap="round"
          strokeDasharray={largo}
          strokeDashoffset={largo * (1 - trazo)}
        />
      </svg>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: lado * 0.03,
          textAlign: 'center',
          fontFamily: FONT_TITULAR,
          fontSize: lado * 0.13,
          color: '#fff',
          letterSpacing: '.05em',
          WebkitTextStroke: `${lado * 0.004}px ${C.noche}`,
          textShadow: '0 10px 30px rgba(0,0,0,.5)',
        }}
      >
        {TEXTO.slice(0, letras)}
        {letras > 0 && letras < TEXTO.length && <span style={{opacity: frame % 20 < 10 ? 1 : 0}}>|</span>}
      </div>
    </div>
  );
};

/** Panel de capas flotante: filas que llegan y al final se reordenan. */
const PanelCapas: React.FC<{ancho: number}> = ({ancho}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const visibles = CAPAS.filter((c) => frame >= c.desde);

  /* reordenar: "Texto 05" baja dos lugares */
  const cambio = tramo(frame, 390, 420);
  const lista = [...visibles].reverse();
  const ordenada = cambio > 0.5 && lista.length === 5 ? [lista[1], lista[2], lista[0], lista[3], lista[4]] : lista;

  const p = spring({frame, fps, config: {damping: 200}});
  return (
    <div
      style={{
        width: ancho,
        padding: 22,
        borderRadius: 22,
        background: C.app,
        boxShadow: '0 40px 90px rgba(0,0,0,.5)',
        fontFamily: FONT,
        transform: `translateY(${(1 - p) * 80 + Math.sin(frame / 30) * 6}px) scale(1.3)`,
        transformOrigin: 'top left',
      }}
    >
      <div style={{fontSize: 11, letterSpacing: '.14em', color: C.suave, marginBottom: 10, display: 'flex'}}>
        CAPAS {visibles.length}
        <span style={{flex: 1}} />
        ARRASTRÁ PARA ORDENAR
      </div>
      <ListaCapas capas={[...ordenada, {nombre: 'Fondo', tipo: 'color', color: C.lienzo}]} seleccion={0} />
    </div>
  );
};

/** 35–50 s · Armado libre: recortes, pincel, texto y capas. */
export const Collage: React.FC = () => {
  const {vertical} = useFormato();

  const toasts = (
    <>
      <Toast desde={200} hasta={270} titulo="Trazo de pincel" texto="Punta neón · vectorial" icono="🖌" color={C.oro}
        style={vertical ? {top: 1040, right: 70} : {top: 70, right: 80}} />
      <Toast desde={300} hasta={385} titulo="Texto agregado" texto="Impact · 150 px · dorado" icono="T" color={C.acento}
        style={vertical ? {top: 1040, right: 70} : {top: 70, right: 80}} />
      <Toast desde={392} titulo="Capas reordenadas" texto="El z-index cambia al instante" icono="≡" color={C.violeta}
        style={vertical ? {top: 1040, right: 70} : {top: 70, right: 80}} />
    </>
  );

  if (vertical) {
    return (
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 110}}>
        <Etiqueta texto="03 · Collage" />
        <Titular lineas={['Armalo', 'a tu manera']} tamano={92} acento={1} style={{textAlign: 'center', marginTop: 12}} />
        <div style={{marginTop: 46}}>
          <Lienzo lado={880} />
        </div>
        <div style={{position: 'absolute', left: 100, top: 1330}}>
          <PanelCapas ancho={480} />
        </div>
        {toasts}
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{flexDirection: 'row', alignItems: 'center', padding: '0 110px', gap: 80}}>
      <Lienzo lado={860} />
      <div style={{flex: 1}}>
        <Etiqueta texto="03 · Collage" />
        <Titular lineas={['Armalo', 'a tu manera']} tamano={96} acento={1} style={{marginTop: 12}} />
        <div style={{marginTop: 40}}>
          <PanelCapas ancho={420} />
        </div>
      </div>
      {toasts}
    </AbsoluteFill>
  );
};
