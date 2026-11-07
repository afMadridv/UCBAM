import {AbsoluteFill} from 'remotion';
import {TransitionSeries, linearTiming, springTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {wipe} from '@remotion/transitions/wipe';
import {Fondo} from './components/UI';
import {Intro} from './scenes/Intro';
import {Recorte} from './scenes/Recorte';
import {Cifras} from './scenes/Cifras';
import {Collage} from './scenes/Collage';
import {Dispositivos} from './scenes/Dispositivos';
import {Cierre} from './scenes/Cierre';

/* Duración de cada escena en cuadros (30 fps). Las transiciones se solapan
   con la escena siguiente, así que restan del total. */
export const ESCENAS = {
  intro: 240,
  recorte: 450,
  cifras: 360,
  collage: 450,
  dispositivos: 360,
  cierre: 270,
};
const TRANSICION = 20;
const CANT_TRANSICIONES = Object.keys(ESCENAS).length - 1;

export const DURACION_TOTAL =
  Object.values(ESCENAS).reduce((a, b) => a + b, 0) - CANT_TRANSICIONES * TRANSICION; // 2030 cuadros ≈ 67,7 s

const suave = springTiming({config: {damping: 200}, durationInFrames: TRANSICION});
const lineal = linearTiming({durationInFrames: TRANSICION});

export const Reel: React.FC = () => (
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
  </AbsoluteFill>
);
