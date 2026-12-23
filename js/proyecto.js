/* ===========================================================
   UCBAM · proyecto.js
   Guardar y abrir el collage como archivo .ucbam para seguir
   otro día. Es un JSON con las capas y sus imágenes adentro:
   se descarga al equipo, no pasa por ningún servidor.
   =========================================================== */

(function (TC) {
  'use strict';

  const VERSION = 1;
  const IMAGEN_VALIDA = /^data:image\/(png|jpeg|webp|gif|bmp|avif|svg\+xml)[;,]/;

  TC.proyecto = {};

  /* -------------------------------------------------------
     Guardar
     ------------------------------------------------------- */

  TC.proyecto.crear = function () {
    const est = TC.estado;
    const imagenes = [];
    const vistas = new Map();     // cada imagen se escribe una vez aunque la usen varias capas

    function indice (img, tipo) {
      if (!img) return null;
      if (!vistas.has(img)) {
        const original = img.src && img.src.startsWith('data:');
        imagenes.push(original ? img.src : img.toDataURL(tipo || 'image/png', 0.95));
        vistas.set(img, imagenes.length - 1);
      }
      return vistas.get(img);
    }

    const datos = {
      app: 'ucbam',
      version: VERSION,
      lienzo: est.lienzo,
      fondo: { tipo: est.fondo.tipo, color: est.fondo.color, imagen: indice(est.fondo.imagen, 'image/webp') },
      capas: est.capas.map(function (c) {
        const copia = Object.assign({}, c, { fuente: indice(c.fuente) });
        ['_cache', '_path', 'miniatura', 'id'].forEach(k => delete copia[k]);
        return copia;
      }),
      fotos: est.fotos.map(f => ({ nombre: f.nombre, imagen: indice(f.img, 'image/webp') })),
      imagenes: imagenes
    };
    return new Blob([JSON.stringify(datos)], { type: 'application/json' });
  };

  /* -------------------------------------------------------
     Abrir. El archivo puede venir de cualquier lado, así que
     nada se copia tal cual: cada campo se valida.
     ------------------------------------------------------- */

  const num = (v, def, min, max) => Number.isFinite(v) ? TC.util.limitar(v, min, max) : def;
  const color = (v, def) => /^#[0-9a-f]{6}$/i.test(v) ? v : def;
  const cadena = (v, def, largo) => typeof v === 'string' ? v.slice(0, largo) : def;
  const lista = v => Array.isArray(v) ? v : [];
  const pares = v => lista(v).filter(p => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]))
    .map(p => [p[0], p[1]]);

  function cargarImagen (src) {
    return new Promise(function (resolver, rechazar) {
      if (typeof src !== 'string' || !IMAGEN_VALIDA.test(src)) {
        rechazar(new Error('trae una imagen que no es válida')); return;
      }
      const img = new Image();
      img.onload = () => img.naturalWidth ? resolver(img) : rechazar(new Error('trae una imagen vacía'));
      img.onerror = () => rechazar(new Error('trae una imagen dañada'));
      img.src = src;
    });
  }

  function aLienzo (img) {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    c.getContext('2d').drawImage(img, 0, 0);
    return c;
  }

  function armarCapa (d, imagen) {
    const borde = d.borde || {};
    const capa = {
      id: TC.nuevoId('capa'),
      nombre: cadena(d.nombre, 'Capa', 40),
      tipo: d.tipo,
      x: num(d.x, 0, -1e5, 1e5), y: num(d.y, 0, -1e5, 1e5),
      ancho: num(d.ancho, 100, 1, 1e5), alto: num(d.alto, 100, 1, 1e5),
      rot: num(d.rot, 0, -1e4, 1e4),
      visible: d.visible !== false,
      bloqueada: !!d.bloqueada,
      opacidad: num(d.opacidad, 1, 0, 1),
      sombra: !!d.sombra, volteoX: !!d.volteoX, volteoY: !!d.volteoY,
      borde: { activo: !!borde.activo, color: color(borde.color, '#ffffff'), grosor: num(borde.grosor, 8, 0, 1000) }
    };
    capa.anchoNatural = num(d.anchoNatural, capa.ancho, 1, 1e5);
    capa.altoNatural = num(d.altoNatural, capa.alto, 1, 1e5);

    if (d.tipo === 'recorte') {
      const img = imagen(d.fuente);
      if (!img) return null;
      capa.fuente = aLienzo(img);
      capa.anchoFuente = capa.fuente.width;
      capa.altoFuente = capa.fuente.height;
      capa.contorno = pares(d.contorno);
      capa.contornoSuave = d.contornoSuave !== false;
    } else if (d.tipo === 'dibujo') {
      capa.papelAncho = num(d.papelAncho, capa.ancho, 1, 1e5);
      capa.papelAlto = num(d.papelAlto, capa.alto, 1, 1e5);
      capa.trazos = lista(d.trazos).filter(Boolean).map(t => ({
        punta: cadena(t.punta, 'pincel', 20),
        color: color(t.color, '#ffffff'),
        grosor: num(t.grosor, 10, 0.1, 1e4),
        puntos: pares(t.puntos)
      })).filter(t => t.puntos.length);
      if (!capa.trazos.length) return null;
    } else if (d.tipo === 'texto') {
      Object.assign(capa, {
        texto: cadena(d.texto, '', 5000),
        familia: cadena(d.familia, 'sans', 20),
        tamano: num(d.tamano, 92, 1, 5000),
        color: color(d.color, '#ffffff'),
        negrita: !!d.negrita, cursiva: !!d.cursiva,
        alineacion: ['izquierda', 'centro', 'derecha'].includes(d.alineacion) ? d.alineacion : 'centro',
        interlineado: num(d.interlineado, 1.22, 0.5, 4),
        anchoBase: num(d.anchoBase, capa.ancho, 1, 1e5),
        altoBase: num(d.altoBase, capa.alto, 1, 1e5)
      });
      /* si en este equipo falta la fuente, el texto mide distinto */
      TC.texto.remedir(capa);
    } else return null;
    return capa;
  }

  TC.proyecto.abrir = async function (archivo) {
    let d;
    try { d = JSON.parse(await archivo.text()); } catch (e) { d = null; }
    if (!d || d.app !== 'ucbam' || !d.lienzo) throw new Error('no es un proyecto de UCBAM');
    if (d.version > VERSION) throw new Error('se guardó con una versión más nueva de UCBAM');

    const imgs = await Promise.all(lista(d.imagenes).map(cargarImagen));
    const imagen = i => Number.isInteger(i) ? imgs[i] || null : null;
    const fondo = d.fondo || {};
    const imgFondo = imagen(fondo.imagen);

    const est = TC.estado;
    est.lienzo = {
      ancho: Math.round(num(d.lienzo.ancho, 1080, 64, 8000)),
      alto: Math.round(num(d.lienzo.alto, 1080, 64, 8000)),
      nombre: cadena(d.lienzo.nombre, 'Personalizado', 60)
    };
    est.fondo = {
      tipo: fondo.tipo === 'imagen' && imgFondo ? 'imagen' : fondo.tipo === 'transparente' ? 'transparente' : 'color',
      color: color(fondo.color, '#1d2b3a'),
      imagen: imgFondo,
      imagenMini: imgFondo ? TC.util.miniatura(imgFondo, 96) : null
    };
    est.capas = lista(d.capas).filter(Boolean).map(c => armarCapa(c, imagen)).filter(Boolean);
    est.capas.forEach(c => { c.miniatura = TC.canvas.miniaturaDeCapa(c); });
    est.fotos = lista(d.fotos).filter(Boolean).map(function (f) {
      const img = imagen(f.imagen);
      return img && {
        id: TC.nuevoId('foto'), nombre: cadena(f.nombre, 'Foto', 40), img: img,
        ancho: img.naturalWidth, alto: img.naturalHeight,
        miniatura: TC.util.miniatura(img, 96), previa: TC.util.miniatura(img, 480)
      };
    }).filter(Boolean);
    est.fotoActiva = est.fotos.length ? est.fotos[0].id : null;
    est.seleccion = null;
    TC.reiniciarHistorial();
  };

})(window.TC);
