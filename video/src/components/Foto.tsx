import {C} from '../theme';

export type Tono = 'playa' | 'ciudad' | 'bosque';

const PALETAS: Record<Tono, {cielo: [string, string]; sol: string; lejos: string; cerca: string}> = {
  playa: {cielo: ['#3fa9c9', '#f2d59b'], sol: '#fff2c4', lejos: '#5f8fa8', cerca: '#d9b072'},
  ciudad: {cielo: ['#1e6fa8', '#08131c'], sol: '#9fc6e6', lejos: '#16405f', cerca: '#06101a'},
  bosque: {cielo: ['#7b5ea7', '#e88fb0'], sol: '#ffe0ec', lejos: '#5a4a7d', cerca: '#2f2645'},
};

/**
 * "Foto" ilustrada en SVG (viewBox 0 0 400 500). El reel no carga imágenes:
 * todo se dibuja por código, así el render no depende de archivos externos.
 */
export const Foto: React.FC<{tono: Tono; id: string}> = ({tono, id}) => {
  const p = PALETAS[tono];
  return (
    <g>
      <defs>
        <linearGradient id={`cielo-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.cielo[0]} />
          <stop offset="1" stopColor={p.cielo[1]} />
        </linearGradient>
      </defs>
      <rect width="400" height="500" fill={`url(#cielo-${id})`} />
      <circle cx="280" cy="150" r="46" fill={p.sol} opacity={0.85} />
      {tono === 'ciudad' ? (
        <g fill={p.lejos}>
          {[30, 80, 125, 170, 230, 290, 340].map((x, i) => (
            <rect key={x} x={x} y={260 - (i % 3) * 40} width="38" height="260" />
          ))}
        </g>
      ) : (
        <path d="M0 330 L70 250 L140 300 L210 220 L300 290 L400 240 L400 500 L0 500 Z" fill={p.lejos} />
      )}
      <path d="M0 400 Q100 360 200 390 T400 380 L400 500 L0 500 Z" fill={p.cerca} />
      {/* figura protagonista: lo que se recorta */}
      <g fill={tono === 'ciudad' ? '#03080e' : C.noche} opacity={0.92}>
        <circle cx="200" cy="268" r="22" />
        <path d="M172 300 Q200 284 228 300 L240 392 L160 392 Z" />
      </g>
    </g>
  );
};
