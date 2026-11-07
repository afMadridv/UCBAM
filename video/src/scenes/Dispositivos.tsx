import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from '../theme';
import {tramo, useFormato} from '../lib';
import {Foto} from '../components/Foto';
import {AppEscritorio, AppMovil} from '../components/AppUI';
import {Laptop, Movil} from '../components/Dispositivos';
import {Cursor, Etiqueta, Titular, Toast} from '../components/UI';
import {Pantalla} from '../components/Pantalla';

/** Collage terminado, reutilizado en las dos pantallas. */
const CollageListo: React.FC<{zoom?: number}> = ({zoom = 1}) => (
  <div style={{position: 'absolute', inset: 0, display: 'grid', placeItems: 'center'}}>
    <svg viewBox="0 0 400 400" style={{width: '86%', aspectRatio: '1', transform: `scale(${zoom})`}}>
      <rect width="400" height="400" fill={C.lienzo} />
      <g transform="translate(-30 -40) scale(.6)"><Foto tono="playa" id="d1" /></g>
      <g transform="translate(190 20) scale(.5)"><Foto tono="ciudad" id="d2" /></g>
      <g transform="translate(90 170) scale(.52)"><Foto tono="bosque" id="d3" /></g>
      <path d="M30 370 C 100 320, 160 390, 220 340 S 330 300, 380 350" stroke={C.oro} strokeWidth="9" fill="none" strokeLinecap="round" />
      <text x="200" y="64" textAnchor="middle" fontFamily="Impact, Arial Black" fontSize="52" fill="#fff" stroke={C.noche} strokeWidth="2">
        VERANO 26
      </text>
    </svg>
  </div>
);

/** 50–62 s · Escritorio y celular: pinza para acercar y exportar. */
export const Dispositivos: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {vertical} = useFormato();

  const pc = spring({frame: frame - 5, fps, config: {damping: 200}});
  const cel = spring({frame: frame - 25, fps, config: {damping: 14, stiffness: 100}});
  const bob = Math.sin(frame / 26) * 10;

  /* gesto de pinza en el celular */
  const apertura = tramo(frame, 120, 200, 40, 150);
  const zoom = tramo(frame, 120, 200, 1, 1.7);
  const dedos = tramo(frame, 105, 120) * (1 - tramo(frame, 215, 235));

  const pantallaMovil = (
    <Pantalla grabacion="pinzaMovil">
    <AppMovil
      lienzo={
        <>
          <CollageListo zoom={zoom} />
          <Cursor x={195 - apertura} y={330 + apertura * 0.5} visible={dedos} />
          <Cursor x={195 + apertura} y={330 - apertura * 0.5} visible={dedos} />
        </>
      }
      estado={frame > 120 && frame < 230 ? `Pellizco · ${Math.round(zoom * 100)} %` : '3 capas · listo'}
    />
    </Pantalla>
  );

  const pantallaPC = (
    <Pantalla grabacion="collageEscritorio">
    <AppEscritorio
      lienzo={<CollageListo />}
      estado="3 capas · Verano 26"
      capas={[
        {nombre: 'Texto 05', tipo: 'texto', color: '#fff'},
        {nombre: 'Dibujo 04', tipo: 'dibujo', color: C.oro},
        {nombre: 'Bosque 03', tipo: 'recorte', color: '#a072c4'},
        {nombre: 'Ciudad 02', tipo: 'recorte', color: '#1e6fa8'},
        {nombre: 'Playa 01', tipo: 'recorte', color: '#3fa9c9'},
      ]}
      seleccion={0}
    />
    </Pantalla>
  );

  const toast = (
    <Toast
      desde={250}
      titulo="Exportado"
      texto="ucbam-1080x1080.png · sin EXIF"
      icono="⇩"
      color={C.acento}
      style={vertical ? {left: 140, top: 560} : {right: 90, top: 80}}
    />
  );

  if (vertical) {
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 120}}>
          <Etiqueta texto="04 · Donde quieras" />
          <Titular lineas={['Del escritorio', 'al celular']} tamano={92} acento={1} style={{textAlign: 'center', marginTop: 12}} />
        </AbsoluteFill>
        <div style={{position: 'absolute', left: 40, top: 520, opacity: pc, transform: `translateY(${(1 - pc) * 80}px)`}}>
          <Laptop escala={0.62}>{pantallaPC}</Laptop>
        </div>
        <div
          style={{
            position: 'absolute',
            left: 330,
            top: 900,
            opacity: cel,
            transform: `translateY(${(1 - cel) * 400 + bob}px) rotate(${(1 - cel) * 12 - 3}deg)`,
          }}
        >
          <Movil escala={1.1}>{pantallaMovil}</Movil>
        </div>
        {toast}
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 90, top: 80}}>
        <Etiqueta texto="04 · Donde quieras" />
        <Titular lineas={['Del escritorio', 'al celular']} tamano={84} acento={1} style={{marginTop: 12}} />
      </div>
      <div style={{position: 'absolute', left: 160, top: 330, opacity: pc, transform: `translateY(${(1 - pc) * 80}px)`}}>
        <Laptop escala={0.72}>{pantallaPC}</Laptop>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 1300,
          top: 150,
          opacity: cel,
          transform: `translateY(${(1 - cel) * 400 + bob}px) rotate(${(1 - cel) * 12 + 4}deg)`,
        }}
      >
        <Movil escala={0.98}>{pantallaMovil}</Movil>
      </div>
      {toast}
    </AbsoluteFill>
  );
};
