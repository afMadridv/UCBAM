import {Composition} from 'remotion';
import {Reel, DURACION_TOTAL} from './Reel';
import {FPS} from './theme';

/* El mismo reel en dos formatos: cada escena lee width/height y se acomoda. */
export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="ReelVertical"
      component={Reel}
      durationInFrames={DURACION_TOTAL}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="ReelHorizontal"
      component={Reel}
      durationInFrames={DURACION_TOTAL}
      fps={FPS}
      width={1920}
      height={1080}
    />
  </>
);
