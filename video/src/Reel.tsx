import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useVideoConfig} from 'remotion';
import {TransitionSeries, linearTiming, springTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {wipe} from '@remotion/transitions/wipe';
import {Fondo} from './components/UI';
import {Frase, Subtitulos} from './components/Subtitulos';
import {Intro} from './scenes/Intro';
import {Recorte} from './scenes/Recorte';
import {Cifras} from './scenes/Cifras';
import {Collage} from './scenes/Collage';
import {Dispositivos} from './scenes/Dispositivos';
import {Cierre} from './scenes/Cierre';
import VOZ from './voz.json';

/* Duración de cada escena en cuadros (30 fps). Las transiciones se solapan
   con la escena siguiente, así que restan del total. */
export const ESCENAS = {
  intro: 240,
  recorte: 480,
  cifras: 360,
  collage: 480,
  dispositivos: 360,
  cierre: 280,
};
const TRANSICION = 20;
const NOMBRES = Object.keys(ESCENAS) as (keyof typeof ESCENAS)[];

export const DURACION_TOTAL =
  Object.values(ESCENAS).reduce((a, b) => a + b, 0) - (NOMBRES.length - 1) * TRANSICION; // 2100 = 70 s

/* Cuadro absoluto donde empieza cada escena */
const INICIO: Record<string, number> = {};
NOMBRES.reduce((acum, n) => {
  INICIO[n] = acum;
  return acum + ESCENAS[n] - TRANSICION;
}, 0);

/* Cuántos cuadros después del inicio de su escena entra cada frase */
const RETARDO_VOZ: Record<string, number> = {
  intro: 30,
  recorte: 25,
  cifras: 25,
  collage: 25,
  dispositivos: 30,
  cierre: 20,
};

const FRASES = VOZ as (Frase & {escena: string})[];
const PAUSA_ENTRE_FRASES = 6; // cuadros de silencio entre frases de una misma escena

/* Cuadro absoluto donde arranca cada frase: varias frases de una escena
   (por ejemplo el nombre en inglés y la frase en español) van encadenadas. */
const DESDE: Record<string, number> = {};
const cursor: Record<string, number> = {};
FRASES.forEach((f) => {
  const inicio = cursor[f.escena] ?? INICIO[f.escena] + RETARDO_VOZ[f.escena];
  DESDE[f.id] = inicio;
  cursor[f.escena] = inicio + Math.ceil(f.duracion * 30) + PAUSA_ENTRE_FRASES;
});

const suave = springTiming({config: {damping: 200}, durationInFrames: TRANSICION});
const lineal = linearTiming({durationInFrames: TRANSICION});

/** Música de ambiente: baja cuando habla la voz (ducking) y se nota poco. */
const Ambiente: React.FC = () => {
  const {fps} = useVideoConfig();
  const tramosVoz = FRASES.map((f) => {
    const desde = DESDE[f.id];
    return [desde, desde + Math.ceil(f.duracion * fps)];
  });
  const BASE = 0.45; // presente entre frases
  const BAJO = 0.2;  // de ambiente mientras habla la voz
  return (
    <Audio
      src={staticFile('voz/ambiente.wav')}
      volume={(f) => {
        /* distancia en cuadros al tramo de voz más cercano → rampa de 10 cuadros */
        let cerca = Infinity;
        for (const [a, b] of tramosVoz) {
          const d = f < a ? a - f : f > b ? f - b : 0;
          cerca = Math.min(cerca, d);
        }
        return interpolate(cerca, [0, 10], [BAJO, BASE], {extrapolateRight: 'clamp'});
      }}
    />
  );
};

export const Reel: React.FC = () => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill>
      {/* el fondo vive fuera de la serie: no "salta" entre escenas */}
      <Fondo />
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={ESCENAS.intro}>
          <Intro />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={lineal} />

        <TransitionSeries.Sequence durationInFrames={ESCENAS.recorte}>
          <Recorte />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={slide({direction: 'from-right'})} timing={suave} />

        <TransitionSeries.Sequence durationInFrames={ESCENAS.cifras}>
          <Cifras />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={wipe({direction: 'from-left'})} timing={suave} />

        <TransitionSeries.Sequence durationInFrames={ESCENAS.collage}>
          <Collage />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={slide({direction: 'from-bottom'})} timing={suave} />

        <TransitionSeries.Sequence durationInFrames={ESCENAS.dispositivos}>
          <Dispositivos />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={lineal} />

        <TransitionSeries.Sequence durationInFrames={ESCENAS.cierre}>
          <Cierre />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <Ambiente />

      {FRASES.map((f) => {
        const desde = DESDE[f.id];
        return (
          <Sequence key={f.id} from={desde} durationInFrames={Math.ceil((f.duracion + 0.8) * fps)} layout="none">
            <Audio src={staticFile(`voz/${f.id}.mp3`)} volume={1} />
          </Sequence>
        );
      })}

      {/* subtítulos: van arriba de todo, en coordenadas absolutas */}
      {FRASES.map((f) => (
        <Subtitulos key={f.id} frase={f} desde={DESDE[f.id]} />
      ))}
    </AbsoluteFill>
  );
};
