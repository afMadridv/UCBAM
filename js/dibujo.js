/* ===========================================================
   UCBAM · dibujo.js
   Pincel libre sobre el collage. Los trazos se guardan como
   vectores (puntos + color + grosor), no como píxeles: la capa
   se puede agrandar todo lo que quieras sin que se pixele.
   =========================================================== */

(function (TC) {
  'use strict';

  /* Puntas disponibles. Cada una es un preset de opacidad y remate. */
  TC.PUNTAS = [
    { id: 'pincel',   nombre: 'Pincel',   alfa: 1,   remate: 'round',  factor: 1 },
    { id: 'marcador', nombre: 'Marcador', alfa: 0.42, remate: 'round', factor: 2.1 },
    { id: 'lapiz',    nombre: 'Lápiz',    alfa: 0.9, remate: 'round',  factor: 0.45 },
    { id: 'neon',     nombre: 'Neón',     alfa: 1,   remate: 'round',  factor: 1, brillo: true }
  ];

  TC.dibujo = TC.dibujo || {};

  /* Opciones activas del pincel */
  TC.dibujo.opciones = { punta: 'pincel', color: '#e8c25b', grosor: 14 };

  let capaActual = null;    // capa de la sesión en curso
  let trazo = null;         // trazo que se está dibujando

  function puntaPorId (id) {
    return TC.PUNTAS.find(p => p.id === id) || TC.PUNTAS[0];
  }

  /* -------------------------------------------------------
     Pintado
     ------------------------------------------------------- */

  TC.dibujo.pintar = function (c, capa) {
    if (!capa.trazos || !capa.trazos.length) return;
    const ex = capa.ancho / capa.papelAncho;
    const ey = capa.alto / capa.papelAlto;

    c.save();
    TC.util.situar(c, capa);
    c.scale(ex, ey);
    c.translate(-capa.papelAncho / 2, -capa.papelAlto / 2);
    c.lineJoin = 'round';

    /* shadowBlur ignora la escala del contexto: se compensa a mano para que
       el neón se vea igual en pantalla que en el archivo exportado */
    const m = c.getTransform();
    const escala = Math.hypot(m.a, m.b);

    capa.trazos.forEach(function (t) {
      const punta = puntaPorId(t.punta);
      const path = new Path2D();
      if (t.puntos.length === 1) {
        const p = t.puntos[0];
        path.arc(p[0], p[1], Math.max(0.4, t.grosor / 2), 0, Math.PI * 2);
        c.fillStyle = t.color;
        c.globalAlpha = punta.alfa;
        c.fill(path);
        return;
      }
      TC.util.trazarSuave(path, t.puntos, false);
      c.globalAlpha = punta.alfa;
      c.strokeStyle = t.color;
      c.lineCap = punta.remate;
      if (punta.brillo) {
        c.shadowColor = t.color;
        c.shadowBlur = t.grosor * 1.4 * escala;
      } else {
        c.shadowBlur = 0;
      }
      c.lineWidth = t.grosor;
      c.stroke(path);
      if (punta.brillo) {
        c.shadowBlur = 0;
        c.globalAlpha = 1;
        c.lineWidth = Math.max(1, t.grosor * 0.35);
        c.strokeStyle = '#ffffff';
        c.stroke(path);
      }
    });

    c.globalAlpha = 1;
    c.shadowBlur = 0;
    c.restore();
  };

  /** ¿El punto (en coordenadas locales de la capa) toca algún trazo? */
  const lapiz = document.createElement('canvas').getContext('2d');
  TC.dibujo.toca = function (capa, x, y, holgura) {
    const ex = capa.ancho / capa.papelAncho, ey = capa.alto / capa.papelAlto;
    const px = x / ex + capa.papelAncho / 2, py = y / ey + capa.papelAlto / 2;
    lapiz.lineCap = lapiz.lineJoin = 'round';
    return capa.trazos.some(function (t) {
      const ancho = t.grosor + holgura * 2 / Math.min(ex, ey);
      if (t.puntos.length === 1) {
        return Math.hypot(px - t.puntos[0][0], py - t.puntos[0][1]) <= ancho / 2;
      }
      const path = new Path2D();
      TC.util.trazarSuave(path, t.puntos, false);
      lapiz.lineWidth = ancho;
      return lapiz.isPointInStroke(path, px, py);
    });
  };

  /* -------------------------------------------------------
     Sesión de dibujo
     ------------------------------------------------------- */

  TC.dibujo.dibujando = function () { return trazo !== null; };

  /** Corta la sesión: el próximo trazo abre una capa nueva. */
  TC.dibujo.cerrarSesion = function () {
    capaActual = null;
    trazo = null;
  };

  function nuevaCapa () {
    const est = TC.estado;
    const capa = {
      id: TC.nuevoId('capa'),
      nombre: 'Dibujo ' + String(est.capas.length + 1).padStart(2, '0'),
      tipo: 'dibujo',
      trazos: [],
      papelAncho: est.lienzo.ancho,
      papelAlto: est.lienzo.alto,
      x: est.lienzo.ancho / 2,
      y: est.lienzo.alto / 2,
      ancho: est.lienzo.ancho,
      alto: est.lienzo.alto,
      anchoNatural: est.lienzo.ancho,
      altoNatural: est.lienzo.alto,
      rot: 0,
      visible: true,
      opacidad: 1,
      borde: { activo: false, color: '#ffffff', grosor: 8 },
      miniatura: null
    };
    est.capas.push(capa);
    est.seleccion = capa.id;
    return capa;
  }

  /** Recalcula el rectángulo de la capa a partir de sus trazos. */
  function ajustarCaja (capa) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    capa.trazos.forEach(function (t) {
      const m = t.grosor / 2 + (puntaPorId(t.punta).brillo ? t.grosor : 2);
      t.puntos.forEach(function (p) {
        if (p[0] - m < minX) minX = p[0] - m;
        if (p[0] + m > maxX) maxX = p[0] + m;
        if (p[1] - m < minY) minY = p[1] - m;
        if (p[1] + m > maxY) maxY = p[1] + m;
      });
    });
    if (minX === Infinity) return;

    /* los puntos se reubican para que el origen del papel sea la caja */
    capa.trazos.forEach(function (t) {
      t.puntos = t.puntos.map(p => [p[0] - minX, p[1] - minY]);
    });

    /* la caja nueva respeta la escala y el giro que ya tenía la capa */
    const ex = capa.ancho / capa.papelAncho, ey = capa.alto / capa.papelAlto;
    const nuevoAncho = Math.max(1, maxX - minX), nuevoAlto = Math.max(1, maxY - minY);
    const d = TC.util.rotarPunto(
      (minX + nuevoAncho / 2 - capa.papelAncho / 2) * ex * (capa.volteoX ? -1 : 1),
      (minY + nuevoAlto / 2 - capa.papelAlto / 2) * ey * (capa.volteoY ? -1 : 1),
      capa.rot);
    capa.x += d.x;
    capa.y += d.y;
    capa.papelAncho = nuevoAncho;
    capa.papelAlto = nuevoAlto;
    capa.ancho = nuevoAncho * ex;
    capa.alto = nuevoAlto * ey;
    capa.anchoNatural = capa.ancho;
    capa.altoNatural = capa.alto;
  }

  /* lienzo -> papel de la capa, deshaciendo giro, volteo y escala */
  function aPapel (capa, p) {
    const l = TC.util.rotarPunto(p.x - capa.x, p.y - capa.y, -capa.rot);
    return [
      l.x * (capa.volteoX ? -1 : 1) * capa.papelAncho / capa.ancho + capa.papelAncho / 2,
      l.y * (capa.volteoY ? -1 : 1) * capa.papelAlto / capa.alto + capa.papelAlto / 2
    ];
  }

  TC.dibujo.abajo = function (p) {
    /* deshacer reemplaza los objetos de capa: se busca siempre la versión viva */
    capaActual = (capaActual && TC.capaPorId(capaActual.id)) || nuevaCapa();
    TC.estado.seleccion = capaActual.id;
    const o = TC.dibujo.opciones;
    const punta = puntaPorId(o.punta);
    trazo = {
      punta: o.punta,
      color: o.color,
      grosor: Math.max(0.5, o.grosor * punta.factor * capaActual.papelAncho / capaActual.ancho),
      puntos: [aPapel(capaActual, p)]
    };
    capaActual.trazos.push(trazo);
    TC.canvas.render();
  };

  /** Descarta el trazo a medias (por ejemplo al entrar el segundo dedo). */
  TC.dibujo.cancelarTrazo = function () {
    if (!trazo || !capaActual) return;
    const i = capaActual.trazos.indexOf(trazo);
    if (i >= 0) capaActual.trazos.splice(i, 1);
    trazo = null;
    if (!capaActual.trazos.length) {
      const j = TC.estado.capas.indexOf(capaActual);
      if (j >= 0) TC.estado.capas.splice(j, 1);
      capaActual = null;
    }
    TC.canvas.render();
  };

  TC.dibujo.mover = function (p) {
    if (!trazo) return;
    const q = aPapel(capaActual, p);
    const ultimo = trazo.puntos[trazo.puntos.length - 1];
    if (Math.hypot(q[0] - ultimo[0], q[1] - ultimo[1]) * (capaActual.ancho / capaActual.papelAncho) * TC.vista.escala < 2) return;
    trazo.puntos.push(q);
    TC.canvas.render();
  };

  TC.dibujo.arriba = function () {
    if (!trazo) return;
    trazo = null;
    ajustarCaja(capaActual);
    capaActual.miniatura = TC.canvas.miniaturaDeCapa(capaActual);
    TC.registrar('trazo de pincel');
    TC.actualizar();
  };

  /** Borra el último trazo de la capa seleccionada. */
  TC.dibujo.borrarUltimoTrazo = function () {
    const capa = TC.capaActiva();
    if (!capa || capa.tipo !== 'dibujo' || !capa.trazos.length) return;
    capa.trazos.pop();
    if (!capa.trazos.length) {
      TC.canvas.eliminarCapa(capa.id);
      capaActual = null;
      return;
    }
    ajustarCaja(capa);
    capa.miniatura = TC.canvas.miniaturaDeCapa(capa);
    TC.registrar('borrar trazo');
    TC.actualizar();
  };

  /** Grosor real de la punta elegida, en px de lienzo (para el cursor). */
  TC.dibujo.grosorReal = function () {
    return TC.dibujo.opciones.grosor * puntaPorId(TC.dibujo.opciones.punta).factor;
  };

  TC.on('herramienta', function () {
    if (TC.estado.herramienta !== 'pincel') TC.dibujo.cerrarSesion();
  });

})(window.TC);
