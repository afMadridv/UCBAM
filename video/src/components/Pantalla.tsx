import {OffthreadVideo, staticFile} from 'remotion';
import {GRABACIONES} from '../grabaciones';

/**
 * Contenido de la pantalla de un dispositivo: la grabación real si existe,
 * o el mockup animado por código como respaldo.
 */
export const Pantalla: React.FC<{
  grabacion: keyof typeof GRABACIONES;
  desde?: number;
  children: React.ReactNode;
}> = ({grabacion, desde = 0, children}) => {
  const src = GRABACIONES[grabacion];
  if (!src) return <>{children}</>;
  return (
    <OffthreadVideo
      src={staticFile(src)}
      startFrom={desde}
      muted
      style={{width: '100%', height: '100%', objectFit: 'cover'}}
    />
  );
};
