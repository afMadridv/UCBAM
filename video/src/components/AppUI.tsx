import {C, FONT} from '../theme';

/* Réplica simplificada de la interfaz real de UCBAM (index.html + style.css). */

const HERRAMIENTAS = ['✎', '✥', '🖌', 'T', '↻', '🗑'];

export type FilaCapa = {nombre: string; tipo: string; color: string};

const Herramientas: React.FC<{activa: number; horizontal?: boolean}> = ({activa, horizontal}) => (
  <div
    style={{
      display: 'flex',
      flexDirection: horizontal ? 'row' : 'column',
      gap: 10,
      alignItems: 'center',
      justifyContent: 'center',
      padding: horizontal ? 10 : '16px 0',
    }}
  >
    {HERRAMIENTAS.map((h, i) => (
      <div
        key={h}
        style={{
          width: 40,
          height: 40,
          borderRadius: 4,
          display: 'grid',
          placeItems: 'center',
          fontSize: 18,
          background: i === activa ? C.acento : C.sup,
          color: i === activa ? '#fff' : C.texto,
          border: `1px solid ${i === activa ? C.acento : C.borde}`,
        }}
      >
        {h}
      </div>
    ))}
  </div>
);

export const ListaCapas: React.FC<{capas: FilaCapa[]; seleccion?: number; style?: React.CSSProperties}> = ({
  capas,
  seleccion,
  style,
}) => (
  <div style={{display: 'flex', flexDirection: 'column', gap: 4, ...style}}>
    {capas.map((c, i) => (
      <div
        key={c.nombre}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '8px 10px',
          borderRadius: 4,
          background: i === seleccion ? '#e3ebf3' : C.sup,
          border: `1px solid ${i === seleccion ? C.acentoCla : 'transparent'}`,
          fontSize: 15,
        }}
      >
        <span style={{color: C.suave}}>≡</span>
        <span style={{width: 24, height: 24, borderRadius: 3, background: c.color}} />
        <span style={{flex: 1, color: C.texto}}>{c.nombre}</span>
        <span style={{fontSize: 10, letterSpacing: '.1em', textTransform: 'uppercase', color: C.suave}}>
          {c.tipo}
        </span>
      </div>
    ))}
  </div>
);

/** UI de escritorio: 1280 × 800. */
export const AppEscritorio: React.FC<{
  lienzo: React.ReactNode;
  capas?: FilaCapa[];
  seleccion?: number;
  estado?: string;
  herramienta?: number;
}> = ({lienzo, capas = [], seleccion, estado = '', herramienta = 1}) => (
  <div style={{width: '100%', height: '100%', display: 'flex', flexDirection: 'column', fontFamily: FONT}}>
    <div
      style={{
        height: 50,
        display: 'flex',
        alignItems: 'center',
        gap: 22,
        padding: '0 18px',
        borderBottom: `1px solid ${C.borde}`,
      }}
    >
      <b style={{letterSpacing: '.16em', fontSize: 17, color: C.texto}}>UCBAM</b>
      {['Archivo', 'Editar', 'Ayuda'].map((m) => (
        <span key={m} style={{fontSize: 11, letterSpacing: '.1em', textTransform: 'uppercase', color: C.suave}}>
          {m}
        </span>
      ))}
      <span style={{flex: 1}} />
      <span style={{padding: '8px 14px', border: `1px solid ${C.borde}`, borderRadius: 3, fontSize: 13}}>
        ↶ Deshacer
      </span>
      <span
        style={{padding: '8px 16px', background: C.acento, color: '#fff', borderRadius: 3, fontSize: 13, fontWeight: 600}}
      >
        Descargar
      </span>
    </div>
    <div style={{flex: 1, display: 'flex', minHeight: 0}}>
      <div style={{width: 62, borderRight: `1px solid ${C.borde}`}}>
        <Herramientas activa={herramienta} />
      </div>
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', padding: '14px 14px 0'}}>
        <div style={{flex: 1, background: C.mesa, position: 'relative', overflow: 'hidden'}}>{lienzo}</div>
        <div
          style={{
            height: 32,
            display: 'flex',
            alignItems: 'center',
            fontSize: 11,
            letterSpacing: '.09em',
            textTransform: 'uppercase',
            color: C.suave,
          }}
        >
          {estado}
          <span style={{flex: 1}} />
          Lienzo 1080 × 1080
        </div>
      </div>
      <div style={{width: 270, borderLeft: `1px solid ${C.borde}`, padding: 14}}>
        <div
          style={{
            background: C.acento,
            color: '#fff',
            borderRadius: 3,
            padding: '11px 0',
            textAlign: 'center',
            fontSize: 12,
            letterSpacing: '.1em',
            fontWeight: 600,
          }}
        >
          ⇪ SUBIR FOTOS
        </div>
        <div style={{fontSize: 10, letterSpacing: '.12em', color: C.suave, margin: '18px 0 8px'}}>
          CAPAS {capas.length}
        </div>
        <ListaCapas capas={capas} seleccion={seleccion} />
      </div>
    </div>
  </div>
);

/** UI de celular: 390 × 844. */
export const AppMovil: React.FC<{lienzo: React.ReactNode; estado?: string; herramienta?: number}> = ({
  lienzo,
  estado = '',
  herramienta = 1,
}) => (
  <div style={{width: '100%', height: '100%', display: 'flex', flexDirection: 'column', fontFamily: FONT}}>
    <div
      style={{
        height: 104,
        paddingTop: 54,
        display: 'flex',
        alignItems: 'center',
        padding: '54px 16px 0',
        gap: 8,
        borderBottom: `1px solid ${C.borde}`,
      }}
    >
      <b style={{letterSpacing: '.16em', fontSize: 16, color: C.texto}}>UCBAM</b>
      <span style={{flex: 1}} />
      <span style={{padding: '7px 12px', background: C.acento, color: '#fff', borderRadius: 3, fontSize: 12, fontWeight: 600}}>
        Descargar
      </span>
    </div>
    <div style={{borderBottom: `1px solid ${C.borde}`}}>
      <Herramientas activa={herramienta} horizontal />
    </div>
    <div style={{flex: 1, margin: 10, background: C.mesa, position: 'relative', overflow: 'hidden'}}>{lienzo}</div>
    <div
      style={{
        height: 46,
        display: 'flex',
        alignItems: 'center',
        padding: '0 14px',
        fontSize: 10,
        letterSpacing: '.09em',
        textTransform: 'uppercase',
        color: C.suave,
      }}
    >
      {estado}
    </div>
  </div>
);
