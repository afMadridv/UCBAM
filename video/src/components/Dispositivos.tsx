import {C} from '../theme';

/* Marcos de dispositivo dibujados con CSS. La pantalla tiene un tamaño
   interno fijo y todo el aparato se escala con `escala`. */

export const PANTALLA_PC = {ancho: 1280, alto: 800};
export const PANTALLA_MOVIL = {ancho: 390, alto: 844};

export const Laptop: React.FC<{escala: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
  escala,
  children,
  style,
}) => {
  const marco = 22;
  const anchoTotal = PANTALLA_PC.ancho + marco * 2;
  const altoTotal = PANTALLA_PC.alto + marco * 2 + 34;
  return (
    <div style={{width: anchoTotal * escala, height: altoTotal * escala, ...style}}>
      <div style={{transform: `scale(${escala})`, transformOrigin: 'top left', width: anchoTotal}}>
        <div
          style={{
            background: '#11161d',
            borderRadius: 26,
            padding: marco,
            boxShadow: '0 50px 120px rgba(0,0,0,.55), inset 0 0 0 2px #2a313b',
          }}
        >
          <div
            style={{
              width: PANTALLA_PC.ancho,
              height: PANTALLA_PC.alto,
              borderRadius: 8,
              overflow: 'hidden',
              position: 'relative',
              background: C.app,
            }}
          >
            {children}
          </div>
        </div>
        {/* base */}
        <div
          style={{
            margin: '0 -70px',
            height: 34,
            borderRadius: '0 0 26px 26px',
            background: 'linear-gradient(#cfd5dd, #8e98a5)',
            boxShadow: '0 30px 60px rgba(0,0,0,.4)',
          }}
        />
      </div>
    </div>
  );
};

export const Movil: React.FC<{escala: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
  escala,
  children,
  style,
}) => {
  const marco = 16;
  const ancho = PANTALLA_MOVIL.ancho + marco * 2;
  const alto = PANTALLA_MOVIL.alto + marco * 2;
  return (
    <div style={{width: ancho * escala, height: alto * escala, ...style}}>
      <div
        style={{
          transform: `scale(${escala})`,
          transformOrigin: 'top left',
          width: ancho,
          height: alto,
          background: '#0c1016',
          borderRadius: 62,
          padding: marco,
          boxShadow: '0 50px 120px rgba(0,0,0,.6), inset 0 0 0 2px #2a313b',
        }}
      >
        <div
          style={{
            width: PANTALLA_MOVIL.ancho,
            height: PANTALLA_MOVIL.alto,
            borderRadius: 48,
            overflow: 'hidden',
            position: 'relative',
            background: C.app,
          }}
        >
          {children}
          {/* isla */}
          <div
            style={{
              position: 'absolute',
              top: 12,
              left: '50%',
              width: 118,
              height: 34,
              marginLeft: -59,
              borderRadius: 20,
              background: '#05080c',
            }}
          />
        </div>
      </div>
    </div>
  );
};
