/* ===========================================================
   UCBAM · app.js
   Arranque, menús, herramientas, atajos, modales y exportación.
   =========================================================== */

(function (TC) {
  'use strict';

  const $ = id => document.getElementById(id);

  /* =======================================================
     Menús del encabezado
     ======================================================= */

  const menus = $('menus');

  menus.addEventListener('click', function (e) {
    const boton = e.target.closest('.menu-boton');
    if (boton) {
      const menu = boton.parentElement;
      const abierto = menu.classList.contains('abierto');
      cerrarMenus();
      if (!abierto) { menu.classList.add('abierto'); boton.setAttribute('aria-expanded', 'true'); refrescarMenus(); }
      return;
    }
    const accion = e.target.closest('[data-accion]');
    if (accion) {
      cerrarMenus();
      ejecutar(accion.dataset.accion);
    }
  });

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.menu')) cerrarMenus();
  });

  function cerrarMenus () {
    menus.querySelectorAll('.menu').forEach(function (m) {
      m.classList.remove('abierto');
      m.firstElementChild.setAttribute('aria-expanded', 'false');
    });
  }

  function refrescarMenus () {
    const hayCapa = !!TC.capaActiva();
    const estados = {
      deshacer: TC.puedeDeshacer(),
      rehacer: TC.puedeRehacer(),
      duplicar: hayCapa, eliminar: hayCapa, frente: hayCapa, fondo: hayCapa
    };
    Object.keys(estados).forEach(function (k) {
      const b = menus.querySelector('[data-accion="' + k + '"]');
      if (b) b.disabled = !estados[k];
    });
  }

  function ejecutar (accion) {
    const sel = TC.estado.seleccion;
    switch (accion) {
      case 'nuevo': nuevoCollage(); break;
      case 'formato': abrirFormatos(); break;
      case 'subir': TC.panel.abrirSelector(); break;
      case 'png': descargar('png'); break;
      case 'jpg': descargar('jpg'); break;
      case 'copiar': copiarImagen(); break;
      case 'compartir': compartir(); break;
      case 'guardar': guardarProyecto(); break;
      case 'abrir': $('entrada-proyecto').click(); break;
      case 'deshacer': TC.deshacer(); break;
      case 'rehacer': TC.rehacer(); break;
      case 'duplicar': if (sel) TC.canvas.duplicarCapa(sel); break;
      case 'eliminar': borrarCapa(); break;
      case 'frente': if (sel) TC.canvas.moverEnZ(sel, 'frente'); break;
      case 'fondo': if (sel) TC.canvas.moverEnZ(sel, 'fondo'); break;
      case 'comoUsar': abrirAyuda('uso'); break;
      case 'atajos': abrirAyuda('atajos'); break;
    }
  }

  /* =======================================================
     Herramientas de la izquierda
     ======================================================= */

  const herramientas = $('herramientas');

  herramientas.addEventListener('click', function (e) {
    const b = e.target.closest('.herramienta');
    if (!b) return;
    const h = b.dataset.herramienta;

    if (h === 'borrar') {
      if (TC.recorte.activo()) return;
      if (TC.estado.seleccion) borrarCapa();
      else avisar('Elegí primero la capa que querés eliminar');
      return;
    }
    if (h === 'ajustar') { TC.canvas.ajustarVista(); return; }

    if (h === 'recorte') {
      TC.panel.recortarFotoActiva();
      return;
    }
    if (TC.recorte.activo()) TC.recorte.cerrar();
    TC.estado.herramienta = h;
    TC.emitir('herramienta');
  });

  function borrarCapa () {
    const capa = TC.capaActiva();
    if (!capa) return;
    if (capa.bloqueada) { avisar('La capa está bloqueada: tocá el candado para liberarla'); return; }
    TC.canvas.eliminarCapa(capa.id);
  }

  TC.on('herramienta', function () {
    herramientas.querySelectorAll('.herramienta').forEach(function (b) {
      const activa = b.dataset.herramienta === TC.estado.herramienta;
      b.classList.toggle('activa', activa);
      if (!/^(borrar|ajustar)$/.test(b.dataset.herramienta)) b.setAttribute('aria-pressed', activa);
    });
    $('barra-pincel').classList.toggle('oculto', TC.estado.herramienta !== 'pincel');
    refrescarEstado();
  });

  /* =======================================================
     Barra del pincel
     ======================================================= */

  const contenedorPuntas = $('puntas');

  TC.PUNTAS.forEach(function (p) {
    const b = document.createElement('button');
    b.className = 'punta' + (p.id === TC.dibujo.opciones.punta ? ' activa' : '');
    b.dataset.punta = p.id;
    b.textContent = p.nombre;
    contenedorPuntas.appendChild(b);
  });

  contenedorPuntas.addEventListener('click', function (e) {
    const b = e.target.closest('.punta');
    if (!b) return;
    TC.dibujo.opciones.punta = b.dataset.punta;
    contenedorPuntas.querySelectorAll('.punta').forEach(function (x) {
      x.classList.toggle('activa', x === b);
    });
  });

  function tintaPincel (color) {
    TC.dibujo.opciones.color = color;
    $('muestras-pincel').querySelectorAll('.muestra').forEach(function (m) {
      m.classList.toggle('activa', m.dataset.tinta === color);
    });
  }

  $('muestras-pincel').addEventListener('click', function (e) {
    const b = e.target.closest('.muestra[data-tinta]');
    if (b) tintaPincel(b.dataset.tinta);
  });
  $('pincel-color-libre').addEventListener('input', function () { tintaPincel(this.value); });
  $('pincel-grosor').addEventListener('input', function () {
    TC.dibujo.opciones.grosor = parseFloat(this.value);
    $('pincel-grosor-valor').textContent = this.value;
  });
  $('pincel-deshacer').addEventListener('click', () => TC.dibujo.borrarUltimoTrazo());
  $('pincel-listo').addEventListener('click', function () {
    TC.estado.herramienta = 'mover';
    TC.emitir('herramienta');
  });

  /* =======================================================
     Deshacer / rehacer / descargar
     ======================================================= */

  $('btn-deshacer').addEventListener('click', () => TC.deshacer());
  $('btn-rehacer').addEventListener('click', () => TC.rehacer());
  $('btn-descargar').addEventListener('click', () => descargar('png'));

  /* deja el collage listo para salir; false si no hay nada que exportar */
  function listoParaExportar () {
    if (TC.recorte.activo()) TC.recorte.cerrar();
    if (TC.estado.capas.length || TC.estado.fondo.tipo === 'imagen') return true;
    avisar('Todavía no hay nada en el collage: subí una foto para empezar');
    return false;
  }

  function descargar (tipo) {
    if (!listoParaExportar()) return;
    TC.canvas.crearImagen(tipo).then(function (blob) {
      const nombre = TC.canvas.nombreArchivo(tipo);
      TC.util.bajar(blob, nombre);
      TC.sinGuardar = false;
      avisar('Descargado: ' + nombre);
    }).catch(err => avisar(err.message));
  }

  function copiarImagen () {
    if (!listoParaExportar()) return;
    if (!navigator.clipboard || !window.ClipboardItem) {
      avisar('Este navegador no permite copiar imágenes: usá Descargar');
      return;
    }
    /* se pasa la promesa, no el resultado: Safari exige que sea en el mismo clic */
    navigator.clipboard.write([new ClipboardItem({ 'image/png': TC.canvas.crearImagen('png') })])
      .then(() => avisar('Collage copiado: pegalo donde quieras'))
      .catch(() => avisar('No se pudo copiar la imagen: usá Descargar'));
  }

  /* menú de compartir del teléfono (WhatsApp, Instagram…), donde exista */
  const puedeCompartir = !!(navigator.canShare &&
    navigator.canShare({ files: [new File([''], 'a.png', { type: 'image/png' })] }));
  menus.querySelector('[data-accion="compartir"]').classList.toggle('oculto', !puedeCompartir);

  function compartir () {
    if (!listoParaExportar()) return;
    TC.canvas.crearImagen('png').then(function (blob) {
      return navigator.share({ files: [new File([blob], TC.canvas.nombreArchivo('png'), { type: 'image/png' })] });
    }).catch(function (err) {
      if (err.name !== 'AbortError') avisar('No se pudo compartir: usá Descargar');
    });
  }

  function guardarProyecto () {
    if (!TC.estado.capas.length && !TC.estado.fotos.length) {
      avisar('Todavía no hay nada para guardar');
      return;
    }
    if (TC.recorte.activo()) TC.recorte.cerrar();
    try {
      const nombre = 'collage-' + new Date().toISOString().slice(0, 10) + '.ucbam';
      TC.util.bajar(TC.proyecto.crear(), nombre);
      TC.sinGuardar = false;
      avisar('Proyecto guardado: ' + nombre);
    } catch (e) {
      avisar('El proyecto es demasiado grande para guardarlo: quitá alguna foto');
    }
  }

  function abrirProyecto (archivo) {
    if (TC.sinGuardar && !confirm('Hay cambios sin guardar en este collage. ¿Abrir el otro igual?')) return;
    if (TC.recorte.activo()) TC.recorte.cerrar();
    TC.proyecto.abrir(archivo).then(function () {
      TC.panel.refrescar();
      TC.actualizar();
      TC.canvas.ajustarVista();
      cerrarModal(modalFormato);
      avisar('Proyecto abierto');
    }).catch(err => avisar('No se pudo abrir: ' + err.message));
  }
  $('entrada-proyecto').addEventListener('change', function () {
    if (this.files[0]) abrirProyecto(this.files[0]);
    this.value = '';
  });

  /* el collage vive solo en esta pestaña: avisar antes de perderlo */
  window.addEventListener('beforeunload', function (e) {
    if (TC.sinGuardar && TC.estado.capas.length) { e.preventDefault(); e.returnValue = ''; }
  });

  TC.on('historial', function () {
    const puede = TC.puedeDeshacer();
    $('btn-deshacer').disabled = !puede;
    $('btn-rehacer').disabled = !TC.puedeRehacer();
    const etiqueta = TC.etiquetaDeshacer();
    $('btn-deshacer').title = puede
      ? 'Deshacer: ' + etiqueta + ' (Ctrl+Z)'
      : 'No hay nada para deshacer';
  });

  /* =======================================================
     Barra de estado
     ======================================================= */

  /* aviso breve sobre el lienzo; lo leen también los lectores de pantalla */
  let relojAviso = null;
  function avisar (texto) {
    const caja = $('aviso');
    caja.textContent = texto;
    caja.classList.add('visible');
    clearTimeout(relojAviso);
    relojAviso = setTimeout(() => caja.classList.remove('visible'), 1800 + texto.length * 45);
  }
  TC.on('aviso', avisar);

  function refrescarEstado () {
    const izq = $('estado-izquierda');

    if (TC.recorte.activo()) {
      const info = TC.recorte.info();
      const poli = info.modo === 'puntos';
      $('recorte-zoom').textContent = Math.round(info.zoom * 100) + ' %';
      $('recorte-quitar-punto').classList.toggle('oculto', !poli || !info.puntos);
      $('recorte-cerrar-figura').classList.toggle('oculto', !poli || info.puntos < 3 || info.cerrado);

      if (poli) {
        izq.textContent = info.puntos === 0
          ? 'Un clic por vértice; volvé al primer punto para cerrar'
          : (info.cerrado ? 'Figura cerrada' : 'Figura abierta') + ' · ' + info.puntos +
            (info.puntos === 1 ? ' punto' : ' puntos');
      } else {
        izq.textContent = info.puntos && info.modo !== 'libre' ? 'Figura lista: tocá Recortar'
          : info.puntos
          ? (info.cerrado ? 'Trazo cerrado' : 'Trazo abierto') + ' · ' + info.puntos + ' puntos'
          : info.modo !== 'libre' ? 'Arrastrá para marcar la figura · Shift la hace regular'
          : info.sobreCapa ? 'Recortando la capa: dibujá lo que querés conservar'
          : 'Dibujá el contorno · pellizcá o rueda para acercar';
      }
      return;
    }
    if (TC.estado.herramienta === 'pincel') {
      izq.textContent = 'Pincel: dibujá sobre el collage';
      return;
    }
    if (TC.estado.herramienta === 'texto') {
      izq.textContent = 'Tocá el lienzo donde va el texto';
      return;
    }
    const capas = TC.estado.capas.length;
    const capa = TC.capaActiva();
    izq.textContent = capas === 0
      ? 'Sin capas'
      : capas + (capas === 1 ? ' capa' : ' capas') + (capa ? ' · ' + capa.nombre : '');
  }

  function refrescarVista () {
    $('estado-zoom').textContent = Math.round(TC.vista.escala * 100) + ' %';
    const l = TC.estado.lienzo;
    $('chip-formato').textContent = 'Lienzo ' + l.ancho + ' × ' + l.alto;
    $('chip-formato').title = l.nombre + ' · clic para cambiar el formato';
  }

  $('zoom-mas').addEventListener('click', () => TC.canvas.zoom(1.15));
  $('zoom-menos').addEventListener('click', () => TC.canvas.zoom(1 / 1.15));
  $('zoom-ajustar').addEventListener('click', () => TC.canvas.ajustarVista());
  $('chip-formato').addEventListener('click', abrirFormatos);

  TC.on('cambio', refrescarEstado);
  TC.on('seleccion', refrescarEstado);
  TC.on('recorte', refrescarEstado);
  TC.on('vista', refrescarVista);

  /* =======================================================
     Borde del recorte (barra flotante)
     ======================================================= */

  const muestrasBorde = $('muestras-borde');

  function fijarBordeRecorte (valor) {
    if (valor === 'ninguno') TC.recorte.borde.activo = false;
    else { TC.recorte.borde.activo = true; TC.recorte.borde.color = valor; }
    muestrasBorde.querySelectorAll('.muestra').forEach(function (m) {
      m.classList.toggle('activa', m.dataset.borde === valor);
    });
    TC.emitir('recorte');
  }

  muestrasBorde.addEventListener('click', function (e) {
    const b = e.target.closest('.muestra[data-borde]');
    if (b) fijarBordeRecorte(b.dataset.borde);
  });
  /* al reeditar una capa, la barra muestra el borde de esa capa */
  TC.on('borde-recorte', function () {
    const b = TC.recorte.borde;
    $('borde-grosor').value = b.grosor;
    $('borde-grosor-valor').textContent = Math.round(b.grosor);
    muestrasBorde.querySelectorAll('.muestra').forEach(function (m) {
      m.classList.toggle('activa', m.dataset.borde === (b.activo ? b.color : 'ninguno'));
    });
  });
  $('borde-color-libre').addEventListener('input', function () {
    fijarBordeRecorte(this.value);
  });
  const modosRecorte = $('modos-recorte');

  modosRecorte.addEventListener('click', function (e) {
    const b = e.target.closest('.punta[data-modo]');
    if (!b) return;
    TC.recorte.fijarModo(b.dataset.modo);
    modosRecorte.querySelectorAll('.punta').forEach(function (x) {
      x.classList.toggle('activa', x === b);
    });
  });

  $('recorte-quitar-punto').addEventListener('click', () => TC.recorte.quitarPunto());
  $('recorte-cerrar-figura').addEventListener('click', () => TC.recorte.cerrarFigura());

  $('recorte-mas').addEventListener('click', () => TC.recorte.zoom(1.25));
  $('recorte-menos').addEventListener('click', () => TC.recorte.zoom(1 / 1.25));
  $('recorte-ajustar').addEventListener('click', () => TC.recorte.ajustarVista());

  $('borde-grosor').addEventListener('input', function () {
    TC.recorte.borde.grosor = parseFloat(this.value);
    $('borde-grosor-valor').textContent = this.value;
    if (!TC.recorte.borde.activo) fijarBordeRecorte(TC.recorte.borde.color);
    TC.emitir('recorte');
  });

  /* =======================================================
     Arrastrar fotos a la ventana
     ======================================================= */

  const zona = $('lienzo-zona');
  let contadorArrastre = 0;

  ['dragenter', 'dragover'].forEach(function (evt) {
    document.addEventListener(evt, function (e) {
      if (!e.dataTransfer || Array.prototype.indexOf.call(e.dataTransfer.types, 'Files') < 0) return;
      e.preventDefault();
      if (evt === 'dragenter') contadorArrastre++;
      zona.classList.add('soltando');
    });
  });
  document.addEventListener('dragleave', function () {
    contadorArrastre = Math.max(0, contadorArrastre - 1);
    if (!contadorArrastre) zona.classList.remove('soltando');
  });
  document.addEventListener('drop', function (e) {
    if (!e.dataTransfer || !e.dataTransfer.files.length) return;
    e.preventDefault();
    contadorArrastre = 0;
    zona.classList.remove('soltando');
    const proyecto = Array.from(e.dataTransfer.files).find(a => /\.ucbam$/i.test(a.name));
    if (proyecto) { abrirProyecto(proyecto); return; }
    cerrarModal(modalFormato);
    TC.panel.agregarArchivos(e.dataTransfer.files);
  });

  /* pegar una captura o una imagen copiada */
  document.addEventListener('paste', function (e) {
    if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName) || e.target.isContentEditable) return;
    const fotos = Array.from(e.clipboardData ? e.clipboardData.files : []).filter(a => /^image\//.test(a.type));
    if (!fotos.length) return;
    e.preventDefault();
    cerrarModal(modalFormato);
    TC.panel.agregarArchivos(fotos);
  });

  /* =======================================================
     Modal de formatos
     ======================================================= */

  const modalFormato = $('modal-formato');
  const detras = document.querySelectorAll('.barra-superior, .area, .pie');
  let focoPrevio = null;

  function abrirModal (modal) {
    if (!hayModal()) focoPrevio = document.activeElement;
    modal.classList.remove('oculto');
    detras.forEach(el => { el.inert = true; });        // el foco no se escapa del modal
    (modal.querySelector('.tarjeta-formato.activa') || modal.querySelector('.cerrar')).focus();
  }
  function cerrarModal (modal) {
    if (modal.classList.contains('oculto')) return;
    modal.classList.add('oculto');
    if (hayModal()) return;
    detras.forEach(el => { el.inert = false; });
    if (focoPrevio) focoPrevio.focus();
  }
  function hayModal () { return !!document.querySelector('.modal:not(.oculto)'); }
  const listaFormatos = $('lista-formatos');
  let primeraVez = true;

  function tarjetaFormato (f) {
    const b = document.createElement('button');
    b.className = 'tarjeta-formato';
    const actual = TC.estado.lienzo;
    if (actual.ancho === f.ancho && actual.alto === f.alto) b.classList.add('activa');

    const marco = document.createElement('div');
    marco.className = 'previa-marco';
    const mini = document.createElement('div');
    mini.className = 'mini-lienzo';
    const k = 46 / Math.max(f.ancho, f.alto);
    mini.style.width = Math.max(6, Math.round(f.ancho * k)) + 'px';
    mini.style.height = Math.max(6, Math.round(f.alto * k)) + 'px';
    marco.appendChild(mini);

    const nombre = document.createElement('span');
    nombre.className = 'tarjeta-nombre';
    nombre.textContent = f.nombre;

    const px = document.createElement('span');
    px.className = 'tarjeta-px';
    px.textContent = f.ancho + ' × ' + f.alto + ' px';

    b.appendChild(marco);
    b.appendChild(nombre);
    b.appendChild(px);
    b.addEventListener('click', function () {
      TC.canvas.cambiarFormato(f.ancho, f.alto, f.nombre);
      cerrarFormatos();
    });
    return b;
  }

  function construirFormatos () {
    listaFormatos.innerHTML = '';
    TC.FORMATOS.forEach(function (grupo) {
      const cont = document.createElement('div');
      cont.className = 'grupo-formato';
      const t = document.createElement('h3');
      t.className = 'grupo-titulo';
      t.textContent = grupo.grupo;
      const rej = document.createElement('div');
      rej.className = 'rejilla-formatos';
      grupo.items.forEach(f => rej.appendChild(tarjetaFormato(f)));
      cont.appendChild(t);
      cont.appendChild(rej);
      listaFormatos.appendChild(cont);
    });
  }

  function abrirFormatos () {
    construirFormatos();
    $('fmt-ancho').value = TC.estado.lienzo.ancho;
    $('fmt-alto').value = TC.estado.lienzo.alto;
    $('modal-formato-titulo').textContent = primeraVez
      ? 'Elegí el formato del collage' : 'Cambiar el formato del lienzo';
    $('fmt-aviso').textContent = TC.estado.capas.length
      ? 'Las capas se reubican y reescalan solas al cambiar el tamaño.'
      : 'Podés cambiarlo cuando quieras desde la barra de abajo del lienzo.';
    abrirModal(modalFormato);
  }

  function cerrarFormatos () {
    primeraVez = false;
    cerrarModal(modalFormato);
  }

  $('cerrar-formato').addEventListener('click', cerrarFormatos);
  modalFormato.addEventListener('click', function (e) {
    if (e.target === modalFormato) cerrarFormatos();
  });

  $('fmt-usar').addEventListener('click', function () {
    const a = TC.util.limitar(parseInt($('fmt-ancho').value, 10) || 1080, 64, 8000);
    const b = TC.util.limitar(parseInt($('fmt-alto').value, 10) || 1080, 64, 8000);
    const conocido = TC.buscarFormato(a, b);
    TC.canvas.cambiarFormato(a, b, conocido ? conocido.nombre : 'Personalizado');
    cerrarFormatos();
  });

  /* =======================================================
     Modal de ayuda
     ======================================================= */

  const modalAyuda = $('modal-ayuda');

  const TEXTO_USO = `
    <p class="ayuda-lema"><b>U C B A M</b> · Your Collage By Andrés Madrid</p>
    <ol class="ayuda-lista">
      <li><b>Elegí el formato.</b> Publicación de Instagram, fondo de pantalla 4K, A4… el lienzo toma el tamaño exacto en píxeles.</li>
      <li><b>Subí fotos</b> con el botón del panel o arrastrándolas a la ventana. No hay límite de fotos ni de capas.</li>
      <li><b>Mandá una foto a la mesa de recorte</b> (abajo del panel) y tocá <b>Recortar esta foto</b>.</li>
      <li><b>Dibujá el contorno</b> con el mouse o el dedo y volvé al punto de inicio: el trazo se cierra solo y se recorta esa silueta.</li>
      <li><b>¿Preferís precisión?</b> Cambiá a <b>Por puntos</b>: cada clic pone un vértice y los une con líneas rectas. Volvé al primero (o <b>Enter</b>) para cerrar; <b>Retroceso</b> quita el último punto. También hay <b>Rectángulo</b> y <b>Óvalo</b>, o podés usar la foto <b>entera</b>.</li>
      <li><b>Antes de confirmar</b> podés elegir si el recorte lleva <b>borde de color</b> o queda tal cual lo cortaste.</li>
      <li><b>Acomodá la capa</b>: arrastrala, usá los mangos para escalar y el círculo de arriba para rotar. El recorte guarda su resolución original, así que se mantiene nítido. Las líneas rojas te ayudan a centrarla y alinearla; con <b>Alt</b> se mueve libre.</li>
      <li><b>Dale carácter</b> desde el panel: opacidad, sombra, voltear en espejo y borde. El <b>candado</b> fija una capa para no moverla sin querer.</li>
      <li><b>Dibujá encima</b> con el pincel (<b>B</b>): pincel, marcador, lápiz o neón, con color y grosor a elección. Cada sesión de dibujo entra como una capa más.</li>
      <li><b>Sumá textos</b> con la herramienta <b>T</b>: elegís fuente, tamaño, color, negrita, cursiva y alineación. Doble clic sobre un texto para editarlo.</li>
      <li><b>¿Te equivocaste?</b> Las flechas de arriba deshacen <b>solo el último movimiento</b>, paso a paso.</li>
      <li><b>Descargá</b> el collage en PNG o JPG, copialo o compartilo desde el menú Archivo.</li>
      <li><b>¿Lo seguís otro día?</b> <b>Archivo → Guardar proyecto</b> baja un archivo <b>.ucbam</b> con todo adentro; después lo abrís y seguís donde estabas.</li>
    </ol>
    <p class="modal-aviso">Todo pasa dentro del navegador: nada se sube a ningún servidor y nada queda guardado al cerrar la pestaña, salvo lo que descargues.</p>
  `;

  const TEXTO_ATAJOS = `
    <table class="tabla-atajos">
      <tr><td><kbd>V</kbd></td><td>Mover y transformar</td></tr>
      <tr><td><kbd>R</kbd></td><td>Recortar la foto de la mesa</td></tr>
      <tr><td><kbd>B</kbd></td><td>Pincel</td></tr>
      <tr><td><kbd>T</kbd></td><td>Texto</td></tr>
      <tr><td><kbd>E</kbd></td><td>Rotar arrastrando</td></tr>
      <tr><td><kbd>Ctrl</kbd> + <kbd>Z</kbd></td><td>Deshacer el último movimiento</td></tr>
      <tr><td><kbd>Ctrl</kbd> + <kbd>Y</kbd></td><td>Rehacer</td></tr>
      <tr><td><kbd>Ctrl</kbd> + <kbd>D</kbd></td><td>Duplicar la capa</td></tr>
      <tr><td><kbd>Supr</kbd></td><td>Eliminar la capa</td></tr>
      <tr><td><kbd>[</kbd> / <kbd>]</kbd></td><td>Enviar al fondo / traer al frente</td></tr>
      <tr><td><kbd>Flechas</kbd></td><td>Mover la capa (con <kbd>Shift</kbd>, de a 10 px)</td></tr>
      <tr><td><kbd>Shift</kbd> al escalar</td><td>Invierte el bloqueo de proporción</td></tr>
      <tr><td><kbd>Shift</kbd> al rotar</td><td>Ángulos de 15°</td></tr>
      <tr><td><kbd>Alt</kbd> al mover</td><td>Sin imanes de alineación</td></tr>
      <tr><td><kbd>Ctrl</kbd> + <kbd>V</kbd></td><td>Pegar una imagen copiada</td></tr>
      <tr><td><kbd>Ctrl</kbd> + <kbd>O</kbd></td><td>Abrir un proyecto</td></tr>
      <tr><td><kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>S</kbd></td><td>Guardar el proyecto</td></tr>
      <tr><td><kbd>Ctrl</kbd> + rueda</td><td>Zoom</td></tr>
      <tr><td><kbd>0</kbd></td><td>Ajustar la vista</td></tr>
      <tr><td><kbd>F</kbd></td><td>Formato del lienzo</td></tr>
      <tr><td><kbd>Esc</kbd></td><td>Cancelar el recorte o soltar la selección</td></tr>
      <tr><td><kbd>Ctrl</kbd> + <kbd>S</kbd></td><td>Descargar PNG</td></tr>
    </table>
  `;

  function abrirAyuda (cual) {
    $('ayuda-titulo').textContent = cual === 'atajos' ? 'Atajos de teclado' : 'Cómo usar UCBAM';
    $('ayuda-cuerpo').innerHTML = cual === 'atajos' ? TEXTO_ATAJOS : TEXTO_USO;
    abrirModal(modalAyuda);
  }
  $('cerrar-ayuda').addEventListener('click', () => cerrarModal(modalAyuda));
  modalAyuda.addEventListener('click', function (e) {
    if (e.target === modalAyuda) cerrarModal(modalAyuda);
  });

  /* =======================================================
     Nuevo collage
     ======================================================= */

  function nuevoCollage () {
    if (TC.estado.capas.length && !confirm('Se van a borrar todas las capas del collage. ¿Seguir?')) return;
    if (TC.recorte.activo()) TC.recorte.cerrar();
    TC.estado.capas = [];
    TC.estado.seleccion = null;
    TC.estado.fondo = { tipo: 'color', color: '#1d2b3a', imagen: null };
    TC.dibujo.cerrarSesion();
    TC.reiniciarHistorial();
    TC.panel.refrescar();
    TC.actualizar();
    abrirFormatos();
  }

  /* =======================================================
     Atajos de teclado
     ======================================================= */

  /* agrupa los empujones con flechas en un solo paso de historial */
  const nudge = { temporizador: null };
  function cerrarNudge () {
    if (!nudge.temporizador) return;
    clearTimeout(nudge.temporizador);
    nudge.temporizador = null;
    TC.registrar('mover capa');
  }
  TC.on('antes-de-deshacer', cerrarNudge);

  function elegirHerramienta (h) {
    if (TC.recorte.activo()) TC.recorte.cerrar();
    TC.estado.herramienta = h;
    TC.emitir('herramienta');
  }

  document.addEventListener('keydown', function (e) {
    const t = e.target;
    if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;

    const ctrl = e.ctrlKey || e.metaKey;
    const capa = TC.capaActiva();

    /* con un modal abierto el teclado es del modal */
    if (hayModal()) {
      if (e.key === 'Escape') { cerrarFormatos(); cerrarModal(modalAyuda); }
      return;
    }

    if (ctrl && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      /* recortando, deshacer actúa sobre el trazo y no sobre el collage */
      if (TC.recorte.activo()) {
        if (TC.recorte.modo === 'puntos') TC.recorte.quitarPunto(); else TC.recorte.rehacerTrazo();
        return;
      }
      e.shiftKey ? TC.rehacer() : TC.deshacer();
      return;
    }
    if (ctrl && e.key.toLowerCase() === 'y') { e.preventDefault(); if (!TC.recorte.activo()) TC.rehacer(); return; }
    if (ctrl && e.key.toLowerCase() === 's') { e.preventDefault(); e.shiftKey ? guardarProyecto() : descargar('png'); return; }
    if (ctrl && e.key.toLowerCase() === 'o') { e.preventDefault(); $('entrada-proyecto').click(); return; }
    if (ctrl && e.key.toLowerCase() === 'd') {
      e.preventDefault();
      if (capa && !TC.recorte.activo()) TC.canvas.duplicarCapa(capa.id);
      return;
    }
    if (ctrl || e.altKey) return;

    /* durante el recorte el teclado maneja el trazo, nunca las capas */
    if (TC.recorte.activo()) {
      const info = TC.recorte.info();
      if (e.key === 'Enter' && t.tagName !== 'BUTTON') {
        e.preventDefault();
        if (info.cerrado) TC.recorte.aplicar(); else TC.recorte.cerrarFigura();
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        if (info.modo === 'puntos') TC.recorte.quitarPunto(); else TC.recorte.rehacerTrazo();
      } else if (e.key === '+' || e.key === '=') TC.recorte.zoom(1.25);
      else if (e.key === '-') TC.recorte.zoom(1 / 1.25);
      else if (e.key === '0') TC.recorte.ajustarVista();
      else if (e.key === 'Escape') TC.recorte.cerrar();
      if (!/^[vebt]$/i.test(e.key)) return;
    }

    switch (e.key) {
      case 'Escape':
        if (menus.querySelector('.menu.abierto')) cerrarMenus();
        else if (TC.estado.herramienta !== 'mover') elegirHerramienta('mover');
        else if (TC.estado.seleccion) { TC.estado.seleccion = null; TC.emitir('seleccion'); TC.canvas.render(); }
        return;
      case 'Delete': case 'Backspace':
        if (capa) { e.preventDefault(); borrarCapa(); }
        return;
      case 'v': case 'V': elegirHerramienta('mover'); return;
      case 'e': case 'E': elegirHerramienta('rotar'); return;
      case 'b': case 'B': elegirHerramienta('pincel'); return;
      case 't': case 'T': e.preventDefault(); elegirHerramienta('texto'); return;
      case 'r': case 'R':
        TC.panel.recortarFotoActiva(); return;
      case 'f': case 'F':
        abrirFormatos(); return;
      case '0':
        TC.canvas.ajustarVista(); return;
      case '+': case '=':
        TC.canvas.zoom(1.15); return;
      case '-': case '_':
        TC.canvas.zoom(1 / 1.15); return;
      case '[':
        if (capa) TC.canvas.moverEnZ(capa.id, 'fondo'); return;
      case ']':
        if (capa) TC.canvas.moverEnZ(capa.id, 'frente'); return;
    }

    if (capa && /^Arrow/.test(e.key)) {
      e.preventDefault();
      if (capa.bloqueada) return;
      const paso = e.shiftKey ? 10 : 1;
      if (e.key === 'ArrowLeft') capa.x -= paso;
      if (e.key === 'ArrowRight') capa.x += paso;
      if (e.key === 'ArrowUp') capa.y -= paso;
      if (e.key === 'ArrowDown') capa.y += paso;
      TC.canvas.render();
      clearTimeout(nudge.temporizador);
      nudge.temporizador = setTimeout(cerrarNudge, 420);
    }
  });

  /* =======================================================
     Arranque
     ======================================================= */

  TC.on('historial', refrescarMenus);
  TC.on('seleccion', refrescarMenus);

  /* los botones que solo tienen ícono se anuncian con el texto de su ayuda */
  document.querySelectorAll('button[title]').forEach(function (b) {
    if (!b.textContent.trim() || b.classList.contains('cerrar') || b.classList.contains('zoom-boton')) {
      b.setAttribute('aria-label', b.title);
    }
  });
  menus.querySelectorAll('.menu-boton').forEach(b => b.setAttribute('aria-expanded', 'false'));

  TC.panel.refrescar();
  TC.canvas.ajustarVista();
  TC.reiniciarHistorial();
  refrescarEstado();
  refrescarVista();
  abrirFormatos();

})(window.TC);
