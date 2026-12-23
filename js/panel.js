/* ===========================================================
   UCBAM · panel.js
   Panel lateral: subir fotos, tira de fotos, lista de capas,
   propiedades de la capa seleccionada, fondo y mesa de recorte.
   =========================================================== */

(function (TC) {
  'use strict';

  const $ = id => document.getElementById(id);

  const entradaFotos = $('entrada-fotos');
  const entradaCamara = $('entrada-camara');
  const entradaFondo = $('entrada-fondo');
  const tira = $('tira-fotos');
  const listaCapas = $('lista-capas');
  const bloqueCapa = $('bloque-capa');
  const mesa = $('mesa');

  TC.panel = TC.panel || {};

  /* =======================================================
     Subir fotos
     ======================================================= */

  TC.panel.abrirSelector = function () { entradaFotos.click(); };

  TC.panel.agregarArchivos = function (archivos) {
    const lista = Array.prototype.slice.call(archivos)
      .filter(f => /^image\//.test(f.type));
    if (!lista.length) return Promise.resolve([]);

    return Promise.all(lista.map(function (f) {
      /* el nombre del archivo no se registra en consola: es dato del usuario */
      return TC.cargarArchivo(f).catch(function (err) {
        console.warn('UCBAM: no se pudo abrir una de las imágenes (' + err.message + ')');
        return null;
      });
    })).then(function (fotos) {
      const buenas = fotos.filter(Boolean);
      TC.estado.fotos = TC.estado.fotos.concat(buenas);
      if (buenas.length) TC.estado.fotoActiva = buenas[0].id;
      refrescarFotos();
      refrescarMesa();
      const malas = fotos.length - buenas.length;
      if (malas) {
        TC.emitir('aviso', (malas === 1 ? 'No se pudo abrir una imagen' : 'No se pudieron abrir ' + malas + ' imágenes') +
          '. Probá con JPG, PNG o WebP.');
      }
      /* con una sola foto lo que sigue es recortarla: se abre directo */
      if (buenas.length === 1 && !TC.recorte.activo()) TC.panel.recortarFotoActiva();
      else if (buenas.length > 1) TC.emitir('aviso', buenas.length + ' fotos listas para recortar');
      return buenas;
    });
  };

  $('btn-subir').addEventListener('click', TC.panel.abrirSelector);
  $('btn-vacio-subir').addEventListener('click', TC.panel.abrirSelector);
  $('btn-camara').addEventListener('click', () => entradaCamara.click());

  entradaFotos.addEventListener('change', function () {
    TC.panel.agregarArchivos(this.files);
    this.value = '';
  });
  entradaCamara.addEventListener('change', function () {
    TC.panel.agregarArchivos(this.files);
    this.value = '';
  });

  /* =======================================================
     Tira de fotos
     ======================================================= */

  function refrescarFotos () {
    const fotos = TC.estado.fotos;
    $('contador-fotos').textContent = fotos.length;
    tira.innerHTML = '';

    if (!fotos.length) {
      tira.innerHTML = '<p class="bloque-vacio">Todavía no subiste fotos.</p>';
      return;
    }

    fotos.forEach(function (foto) {
      const chip = document.createElement('div');
      chip.className = 'foto-chip' + (TC.estado.fotoActiva === foto.id ? ' activa' : '');

      const elegir = document.createElement('button');
      elegir.className = 'elegir';
      elegir.title = foto.nombre + ' · ' + foto.ancho + ' × ' + foto.alto + ' px\nDoble clic para recortarla';
      elegir.setAttribute('aria-label', 'Elegir la foto ' + foto.nombre);
      elegir.setAttribute('aria-pressed', TC.estado.fotoActiva === foto.id);
      const img = document.createElement('img');
      img.src = foto.miniatura;
      img.alt = '';
      elegir.appendChild(img);

      const quitar = document.createElement('button');
      quitar.className = 'quitar';
      quitar.textContent = '×';
      quitar.title = 'Quitar esta foto';
      quitar.setAttribute('aria-label', 'Quitar la foto ' + foto.nombre);
      quitar.addEventListener('click', function () {
        TC.estado.fotos = TC.estado.fotos.filter(f => f.id !== foto.id);
        if (TC.estado.fotoActiva === foto.id) {
          TC.estado.fotoActiva = TC.estado.fotos.length ? TC.estado.fotos[0].id : null;
          if (TC.recorte.activo()) TC.recorte.cerrar();
        }
        refrescarFotos();
        refrescarMesa();
      });

      /* no se rehace la tira al elegir: si no, el doble clic se pierde */
      elegir.addEventListener('click', function () {
        TC.estado.fotoActiva = foto.id;
        tira.querySelectorAll('.foto-chip').forEach(function (c) {
          c.classList.toggle('activa', c === chip);
          c.firstChild.setAttribute('aria-pressed', c === chip);
        });
        refrescarMesa();
      });
      elegir.addEventListener('dblclick', TC.panel.recortarFotoActiva);

      chip.appendChild(elegir);
      chip.appendChild(quitar);
      tira.appendChild(chip);
    });
  }

  /* =======================================================
     Mesa de recorte (el bloque que antes era el banner)
     ======================================================= */

  TC.panel.recortarFotoActiva = function () {
    const foto = TC.fotoPorId(TC.estado.fotoActiva);
    if (!foto) { TC.panel.abrirSelector(); return; }
    TC.estado.herramienta = 'recorte';
    TC.emitir('herramienta');
    TC.recorte.abrir(foto);
  };

  function refrescarMesa () {
    const foto = TC.fotoPorId(TC.estado.fotoActiva);
    mesa.innerHTML = '';

    if (!foto) {
      mesa.innerHTML = '<p class="bloque-vacio">Subí una foto y elegila arriba para recortarla a mano alzada.</p>';
      return;
    }

    const img = document.createElement('img');
    img.className = 'mesa-previa';
    img.src = foto.previa;
    img.alt = foto.nombre;

    const nombre = document.createElement('p');
    nombre.className = 'mesa-nombre';
    nombre.textContent = foto.nombre + ' · ' + foto.ancho + ' × ' + foto.alto + ' px';

    const boton = document.createElement('button');
    boton.className = 'boton primario';
    boton.textContent = TC.recorte.activo() ? 'Recortando…' : 'Recortar esta foto';
    boton.disabled = TC.recorte.activo();
    boton.addEventListener('click', TC.panel.recortarFotoActiva);

    mesa.appendChild(img);
    mesa.appendChild(nombre);
    mesa.appendChild(boton);

    const entera = document.createElement('button');
    entera.className = 'boton';
    entera.textContent = 'Usar entera, sin recortar';
    entera.disabled = TC.recorte.activo();
    entera.addEventListener('click', () => TC.recorte.entera(foto));
    mesa.appendChild(entera);
  }

  /* =======================================================
     Lista de capas
     ======================================================= */

  function icono (d) {
    return '<svg viewBox="0 0 24 24" class="ico">' + d + '</svg>';
  }
  const OJO_ABIERTO = icono('<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.6"/>');
  const OJO_CERRADO = icono('<path d="M4 5l16 14"/><path d="M2 12s3.6-6 10-6c1.6 0 3 .4 4.2 1M22 12s-3.6 6-10 6c-1.7 0-3.2-.4-4.4-1"/>');
  const FLECHA_ARRIBA = icono('<path d="M12 19V6m0 0-5 5m5-5 5 5"/>');
  const FLECHA_ABAJO = icono('<path d="M12 5v13m0 0 5-5m-5 5-5-5"/>');
  const CANDADO = icono('<rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>');
  const CRUZ = icono('<path d="M6 6l12 12M18 6 6 18"/>');

  function refrescarCapas () {
    const capas = TC.estado.capas;
    $('contador-capas').textContent = capas.length;
    listaCapas.innerHTML = '';

    /* de arriba hacia abajo, como se ven en el lienzo */
    for (let i = capas.length - 1; i >= 0; i--) {
      listaCapas.appendChild(filaCapa(capas[i]));
    }
    listaCapas.appendChild(filaFondo());
  }

  function filaCapa (capa) {
    const fila = document.createElement('div');
    fila.className = 'capa-fila' + (TC.estado.seleccion === capa.id ? ' activa' : '');
    fila.dataset.id = capa.id;

    const mango = document.createElement('span');
    mango.className = 'capa-mango';
    mango.textContent = '≡';
    mango.title = 'Arrastrá para reordenar';
    mango.addEventListener('pointerdown', e => iniciarArrastre(e, fila));

    const mini = document.createElement('span');
    mini.className = 'capa-mini';
    if (capa.miniatura) mini.style.backgroundImage = 'url(' + capa.miniatura + ')';

    const nombre = document.createElement('span');
    nombre.className = 'capa-nombre';
    nombre.textContent = capa.nombre;
    nombre.title = 'Doble clic para renombrar';
    nombre.addEventListener('dblclick', function () {
      nombre.contentEditable = 'true';
      nombre.focus();
      document.execCommand && document.execCommand('selectAll', false, null);
    });
    nombre.addEventListener('blur', function () {
      if (nombre.contentEditable !== 'true') return;
      nombre.contentEditable = 'false';
      const texto = nombre.textContent.trim().slice(0, 40) || capa.nombre;
      if (texto !== capa.nombre) { capa.nombre = texto; TC.registrar('renombrar capa'); }
      nombre.textContent = capa.nombre;
    });
    nombre.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); nombre.blur(); }
      if (e.key === 'Escape') { nombre.textContent = capa.nombre; nombre.blur(); }
      e.stopPropagation();
    });

    const tipo = document.createElement('span');
    tipo.className = 'capa-tipo';
    tipo.textContent = capa.tipo || 'recorte';

    const botones = document.createElement('span');
    botones.className = 'capa-botones';
    botones.appendChild(botonIcono(FLECHA_ARRIBA, 'Subir una posición', function (e) {
      e.stopPropagation(); TC.canvas.moverEnZ(capa.id, 'subir');
    }));
    botones.appendChild(botonIcono(FLECHA_ABAJO, 'Bajar una posición', function (e) {
      e.stopPropagation(); TC.canvas.moverEnZ(capa.id, 'bajar');
    }));
    botones.appendChild(botonIcono(CRUZ, 'Eliminar capa', function (e) {
      e.stopPropagation(); TC.canvas.eliminarCapa(capa.id);
    }));

    const ojo = botonIcono(capa.visible ? OJO_ABIERTO : OJO_CERRADO,
      capa.visible ? 'Ocultar capa' : 'Mostrar capa', function (e) {
        e.stopPropagation();
        capa.visible = !capa.visible;
        TC.registrar(capa.visible ? 'mostrar capa' : 'ocultar capa');
        TC.actualizar();
      });
    if (!capa.visible) ojo.classList.add('apagado');

    const candado = botonIcono(CANDADO, capa.bloqueada ? 'Desbloquear capa' : 'Bloquear capa', function (e) {
      e.stopPropagation();
      capa.bloqueada = !capa.bloqueada;
      TC.registrar(capa.bloqueada ? 'bloquear capa' : 'desbloquear capa');
      TC.actualizar();
    });
    if (capa.bloqueada) fila.classList.add('bloqueada');
    candado.classList.add('candado');
    candado.setAttribute('aria-pressed', !!capa.bloqueada);

    fila.appendChild(mango);
    fila.appendChild(mini);
    fila.appendChild(nombre);
    fila.appendChild(tipo);
    fila.appendChild(botones);
    fila.appendChild(candado);
    fila.appendChild(ojo);

    fila.tabIndex = 0;
    fila.addEventListener('keydown', function (e) {
      if (e.target === fila && e.key === 'Enter') fila.click();
    });
    fila.addEventListener('click', function () {
      if (nombre.contentEditable === 'true' || TC.estado.seleccion === capa.id) return;
      TC.estado.seleccion = capa.id;
      TC.emitir('seleccion');
      TC.canvas.render();
    });

    return fila;
  }

  function filaFondo () {
    const fila = document.createElement('div');
    fila.className = 'capa-fila capa-fondo';

    const mango = document.createElement('span');
    mango.className = 'capa-mango';
    mango.textContent = '≡';

    const mini = document.createElement('span');
    mini.className = 'capa-mini';
    const f = TC.estado.fondo;
    if (f.tipo === 'imagen' && f.imagenMini) {
      mini.style.backgroundImage = 'url(' + f.imagenMini + ')';
    } else if (f.tipo === 'transparente') {
      mini.classList.add('tablero');
    } else {
      mini.style.background = f.color;
    }

    const nombre = document.createElement('span');
    nombre.className = 'capa-nombre';
    nombre.textContent = 'Fondo';

    const tipo = document.createElement('span');
    tipo.className = 'capa-tipo';
    tipo.textContent = f.tipo === 'imagen' ? 'imagen' : f.tipo === 'transparente' ? 'sin fondo' : 'color';

    fila.appendChild(mango);
    fila.appendChild(mini);
    fila.appendChild(nombre);
    fila.appendChild(tipo);
    return fila;
  }

  function botonIcono (svg, titulo, fn) {
    const b = document.createElement('button');
    b.className = 'capa-icono';
    b.innerHTML = svg;
    b.title = titulo;
    b.setAttribute('aria-label', titulo);
    b.addEventListener('click', fn);
    return b;
  }

  /* ----------------- reordenar arrastrando ----------------- */

  let arrastre = null;

  function iniciarArrastre (e, fila) {
    e.preventDefault();
    e.stopPropagation();
    arrastre = { fila: fila, movio: false };
    fila.classList.add('arrastrando');
    fila.setPointerCapture && fila.setPointerCapture(e.pointerId);
    window.addEventListener('pointermove', moverArrastre);
    window.addEventListener('pointerup', soltarArrastre);
    window.addEventListener('pointercancel', soltarArrastre);
  }

  function moverArrastre (e) {
    if (!arrastre) return;
    const filas = Array.from(listaCapas.querySelectorAll('.capa-fila:not(.capa-fondo)'));
    for (const otra of filas) {
      if (otra === arrastre.fila) continue;
      const r = otra.getBoundingClientRect();
      if (e.clientY > r.top && e.clientY < r.bottom) {
        const medio = r.top + r.height / 2;
        listaCapas.insertBefore(arrastre.fila, e.clientY < medio ? otra : otra.nextSibling);
        arrastre.movio = true;
        break;
      }
    }
  }

  function soltarArrastre () {
    window.removeEventListener('pointermove', moverArrastre);
    window.removeEventListener('pointerup', soltarArrastre);
    window.removeEventListener('pointercancel', soltarArrastre);
    if (!arrastre) return;
    arrastre.fila.classList.remove('arrastrando');
    if (arrastre.movio) {
      const ids = Array.from(listaCapas.querySelectorAll('.capa-fila:not(.capa-fondo)'))
        .map(f => f.dataset.id).reverse();          // la lista se muestra al revés
      const nuevas = ids.map(id => TC.capaPorId(id)).filter(Boolean);
      if (nuevas.length === TC.estado.capas.length) {
        TC.estado.capas = nuevas;
        TC.registrar('reordenar capas');
        TC.actualizar();
      }
    }
    arrastre = null;
  }

  /* =======================================================
     Propiedades de la capa seleccionada
     ======================================================= */

  const capaAncho = $('capa-ancho');
  const capaAlto = $('capa-alto');
  const capaCadena = $('capa-cadena');
  const capaEscala = $('capa-escala');
  const capaRot = $('capa-rot');
  let proporcional = true;

  function refrescarCapaSeleccionada () {
    const capa = TC.capaActiva();
    bloqueCapa.classList.toggle('oculto', !capa);
    if (!capa) { $('bloque-texto').classList.add('oculto'); return; }

    /* no se pisa el campo donde se está escribiendo */
    if (document.activeElement !== capaAncho) capaAncho.value = Math.round(capa.ancho);
    if (document.activeElement !== capaAlto) capaAlto.value = Math.round(capa.alto);

    const opacidad = Math.round((capa.opacidad == null ? 1 : capa.opacidad) * 100);
    $('capa-opacidad').value = opacidad;
    $('capa-opacidad-valor').textContent = opacidad + ' %';
    [['capa-volteo-x', capa.volteoX], ['capa-volteo-y', capa.volteoY], ['capa-sombra', capa.sombra]]
      .forEach(function (b) {
        $(b[0]).classList.toggle('activa', !!b[1]);
        $(b[0]).setAttribute('aria-pressed', !!b[1]);
      });

    const pct = Math.round((capa.ancho / capa.anchoNatural) * 100);
    capaEscala.value = TC.util.limitar(pct, 5, 300);
    $('capa-escala-valor').textContent = pct + ' %';

    const grados = Math.round(capa.rot * 180 / Math.PI);
    capaRot.value = TC.util.limitar(((grados + 180) % 360 + 360) % 360 - 180, -180, 180);
    $('capa-rot-valor').textContent = grados + '°';

    /* controles que dependen del tipo de capa */
    const esRecorte = capa.tipo === 'recorte';
    const esTexto = capa.tipo === 'texto';
    $('capa-recortar').classList.toggle('oculto', !esRecorte);
    $('bloque-texto').classList.toggle('oculto', !esTexto);
    document.querySelector('.borde-capa').classList.toggle('oculto', capa.tipo === 'dibujo');
    if (esTexto) refrescarTexto(capa);

    const caja = $('capa-calidad');
    if (!esRecorte) {
      caja.className = 'calidad';
      caja.textContent = esTexto
        ? 'Texto vectorial: se agranda todo lo que quieras sin perder nitidez.'
        : 'Dibujo vectorial: los trazos se guardan como curvas, así que escalan sin pixelarse.';
      $('capa-borde-grosor').value = capa.borde.grosor;
      $('capa-borde-grosor-valor').textContent = Math.round(capa.borde.grosor);
      marcarMuestras($('muestras-borde-capa'), capa.borde.activo ? capa.borde.color : 'ninguno');
      return;
    }

    /* aviso de calidad: cuánto de la resolución original se está usando */
    const uso = Math.round((capa.ancho / capa.anchoFuente) * 100);
    if (uso > 100) {
      caja.className = 'calidad aviso';
      caja.textContent = 'Original ' + capa.anchoFuente + ' × ' + capa.altoFuente +
        ' px. La estás ampliando al ' + uso + ' %: puede verse blanda. Achicala un poco para conservar el detalle.';
    } else {
      caja.className = 'calidad';
      caja.textContent = 'Original ' + capa.anchoFuente + ' × ' + capa.altoFuente +
        ' px · usando el ' + uso + ' %. El recorte guarda su resolución completa, así que podés escalarlo sin perder calidad.';
    }

    $('capa-borde-grosor').value = capa.borde.grosor;
    $('capa-borde-grosor-valor').textContent = Math.round(capa.borde.grosor);
    marcarMuestras($('muestras-borde-capa'),
      capa.borde.activo ? capa.borde.color : 'ninguno');
  }

  function aplicarTamano (ancho, alto, quien) {
    const capa = TC.capaActiva();
    if (!capa) return;
    const razon = capa.anchoNatural / capa.altoNatural;
    if (proporcional) {
      if (quien === 'ancho') alto = ancho / razon;
      else ancho = alto * razon;
    }
    capa.ancho = Math.max(24, ancho);
    capa.alto = Math.max(24, alto);
    delete capa._path;
    TC.canvas.render();
    refrescarCapaSeleccionada();
  }

  capaAncho.addEventListener('input', function () {
    aplicarTamano(parseFloat(this.value) || 24, TC.capaActiva() ? TC.capaActiva().alto : 24, 'ancho');
  });
  capaAlto.addEventListener('input', function () {
    aplicarTamano(TC.capaActiva() ? TC.capaActiva().ancho : 24, parseFloat(this.value) || 24, 'alto');
  });
  capaAncho.addEventListener('change', () => TC.registrar('cambiar tamaño'));
  capaAlto.addEventListener('change', () => TC.registrar('cambiar tamaño'));

  capaCadena.addEventListener('click', function () {
    proporcional = !proporcional;
    capaCadena.classList.toggle('activa', proporcional);
    capaCadena.title = proporcional ? 'Mantener la proporción' : 'Ancho y alto libres';
  });

  capaEscala.addEventListener('input', function () {
    const capa = TC.capaActiva();
    if (!capa) return;
    const k = parseFloat(this.value) / 100;
    capa.ancho = Math.max(24, capa.anchoNatural * k);
    capa.alto = Math.max(24, capa.altoNatural * k);
    delete capa._path;
    TC.canvas.render();
    refrescarCapaSeleccionada();
  });
  capaEscala.addEventListener('change', () => TC.registrar('escalar capa'));

  capaRot.addEventListener('input', function () {
    const capa = TC.capaActiva();
    if (!capa) return;
    capa.rot = parseFloat(this.value) * Math.PI / 180;
    TC.canvas.render();
    $('capa-rot-valor').textContent = Math.round(parseFloat(this.value)) + '°';
  });
  capaRot.addEventListener('change', () => TC.registrar('rotar capa'));

  $('capa-opacidad').addEventListener('input', function () {
    const capa = TC.capaActiva();
    if (!capa) return;
    capa.opacidad = this.value / 100;
    $('capa-opacidad-valor').textContent = this.value + ' %';
    TC.canvas.render();
  });
  $('capa-opacidad').addEventListener('change', () => TC.registrar('cambiar opacidad'));

  function alternar (boton, campo, etiqueta) {
    $(boton).addEventListener('click', function () {
      const capa = TC.capaActiva();
      if (!capa) return;
      capa[campo] = !capa[campo];
      capa.miniatura = TC.canvas.miniaturaDeCapa(capa);
      TC.registrar(etiqueta);
      TC.actualizar();
    });
  }
  alternar('capa-volteo-x', 'volteoX', 'voltear capa');
  alternar('capa-volteo-y', 'volteoY', 'voltear capa');
  alternar('capa-sombra', 'sombra', 'sombra de la capa');

  $('capa-recortar').addEventListener('click', function () {
    const capa = TC.capaActiva();
    if (!capa) return;
    TC.estado.herramienta = 'recorte';
    TC.emitir('herramienta');
    TC.recorte.abrirCapa(capa);
  });
  $('capa-duplicar').addEventListener('click', () => TC.canvas.duplicarCapa(TC.estado.seleccion));
  $('capa-frente').addEventListener('click', () => TC.canvas.moverEnZ(TC.estado.seleccion, 'frente'));
  $('capa-atras').addEventListener('click', () => TC.canvas.moverEnZ(TC.estado.seleccion, 'fondo'));
  $('capa-eliminar').addEventListener('click', () => TC.canvas.eliminarCapa(TC.estado.seleccion));

  /* ----------------- borde de la capa ----------------- */

  function marcarMuestras (contenedor, valor) {
    contenedor.querySelectorAll('.muestra').forEach(function (m) {
      m.classList.toggle('activa',
        m.dataset.borde === valor || m.dataset.fondo === valor || m.dataset.tinta === valor);
    });
  }

  /* Los selectores de color avisan muchas veces mientras se arrastra: durante
     el arrastre solo se ve el cambio, y al soltar se guarda un único paso. */
  function selectorColor (id, aplicar) {
    $(id).addEventListener('input', function () { aplicar(this.value, false); });
    $(id).addEventListener('change', function () { aplicar(this.value, true); });
  }

  function bordeDeCapa (valor, registrar) {
    const capa = TC.capaActiva();
    if (!capa) return;
    if (valor === 'ninguno') capa.borde.activo = false;
    else { capa.borde.activo = true; capa.borde.color = valor; }
    if (registrar) {
      capa.miniatura = TC.canvas.miniaturaDeCapa(capa);
      TC.registrar('cambiar borde');
      TC.actualizar();
    } else TC.canvas.render();
  }

  $('muestras-borde-capa').addEventListener('click', function (e) {
    const b = e.target.closest('.muestra[data-borde]');
    if (b) bordeDeCapa(b.dataset.borde, true);
  });
  selectorColor('capa-borde-libre', bordeDeCapa);
  $('capa-borde-grosor').addEventListener('input', function () {
    const capa = TC.capaActiva();
    if (!capa) return;
    capa.borde.grosor = parseFloat(this.value);
    if (!capa.borde.activo) { capa.borde.activo = true; }
    $('capa-borde-grosor-valor').textContent = this.value;
    TC.canvas.render();
  });
  $('capa-borde-grosor').addEventListener('change', function () {
    const capa = TC.capaActiva();
    if (!capa) return;
    capa.miniatura = TC.canvas.miniaturaDeCapa(capa);
    TC.registrar('grosor del borde');
    TC.actualizar();
  });

  /* =======================================================
     Texto
     ======================================================= */

  const areaTexto = $('texto-contenido');
  const selFuente = $('texto-fuente');
  const inpTamano = $('texto-tamano');

  (function armarFuentes () {
    const grupos = {};
    TC.FUENTES.forEach(function (f) {
      const nombreGrupo = f.grupo || 'Fuentes';
      if (!grupos[nombreGrupo]) {
        grupos[nombreGrupo] = document.createElement('optgroup');
        grupos[nombreGrupo].label = nombreGrupo;
        selFuente.appendChild(grupos[nombreGrupo]);
      }
      const o = document.createElement('option');
      o.value = f.id;
      o.textContent = f.nombre;
      o.style.fontFamily = f.css;
      grupos[nombreGrupo].appendChild(o);
    });
  })();

  function refrescarTexto (capa) {
    if (document.activeElement !== areaTexto) areaTexto.value = capa.texto;
    selFuente.value = capa.familia;
    inpTamano.value = Math.round(capa.tamano);
    $('texto-negrita').classList.toggle('activa', !!capa.negrita);
    $('texto-cursiva').classList.toggle('activa', !!capa.cursiva);
    $('texto-alineacion').querySelectorAll('.tecla').forEach(function (b) {
      b.classList.toggle('activa', b.dataset.alinear === capa.alineacion);
    });
    marcarMuestras($('muestras-texto'), capa.color);
  }

  areaTexto.addEventListener('input', function () {
    TC.texto.cambiar({ texto: this.value });
  });
  areaTexto.addEventListener('change', () => TC.registrar('editar texto'));

  selFuente.addEventListener('change', function () {
    TC.texto.cambiar({ familia: this.value }, 'cambiar fuente');
  });
  inpTamano.addEventListener('input', function () {
    const v = TC.util.limitar(parseInt(this.value, 10) || 12, 8, 800);
    TC.texto.cambiar({ tamano: v });
  });
  inpTamano.addEventListener('change', () => TC.registrar('tamaño del texto'));

  $('texto-negrita').addEventListener('click', function () {
    const capa = TC.capaActiva();
    if (capa) TC.texto.cambiar({ negrita: !capa.negrita }, 'estilo del texto');
  });
  $('texto-cursiva').addEventListener('click', function () {
    const capa = TC.capaActiva();
    if (capa) TC.texto.cambiar({ cursiva: !capa.cursiva }, 'estilo del texto');
  });
  $('texto-alineacion').addEventListener('click', function (e) {
    const b = e.target.closest('.tecla[data-alinear]');
    if (b) TC.texto.cambiar({ alineacion: b.dataset.alinear }, 'alinear texto');
  });
  $('muestras-texto').addEventListener('click', function (e) {
    const b = e.target.closest('.muestra[data-tinta]');
    if (b) TC.texto.cambiar({ color: b.dataset.tinta }, 'color del texto');
  });
  selectorColor('texto-color-libre', (v, registrar) =>
    TC.texto.cambiar({ color: v }, registrar ? 'color del texto' : null));

  /* =======================================================
     Fondo
     ======================================================= */

  function aplicarFondo (valor, registrar) {
    const f = TC.estado.fondo;
    if (valor === 'transparente') f.tipo = 'transparente';
    else { f.tipo = 'color'; f.color = valor; }
    if (registrar) TC.registrar('cambiar fondo');
    TC.actualizar();
  }

  $('muestras-fondo').addEventListener('click', function (e) {
    const b = e.target.closest('.muestra[data-fondo]');
    if (b) aplicarFondo(b.dataset.fondo, true);
  });
  selectorColor('fondo-color-libre', aplicarFondo);

  $('btn-fondo-imagen').addEventListener('click', () => entradaFondo.click());
  entradaFondo.addEventListener('change', function () {
    const archivo = this.files && this.files[0];
    this.value = '';
    if (!archivo) return;
    TC.cargarArchivo(archivo).then(function (foto) {
      const f = TC.estado.fondo;
      f.tipo = 'imagen';
      f.imagen = foto.img;
      f.imagenMini = foto.miniatura;
      TC.registrar('fondo con imagen');
      TC.actualizar();
    }).catch(() => TC.emitir('aviso', 'No se pudo usar esa imagen de fondo. Probá con JPG, PNG o WebP.'));
  });

  $('btn-fondo-quitar').addEventListener('click', function () {
    const f = TC.estado.fondo;
    f.tipo = 'color';
    f.imagen = null;
    f.imagenMini = null;
    TC.registrar('quitar fondo');
    TC.actualizar();
  });

  /* =======================================================
     Refresco general
     ======================================================= */

  function refrescarFondo () {
    const f = TC.estado.fondo;
    marcarMuestras($('muestras-fondo'), f.tipo === 'color' ? f.color : f.tipo);
    $('btn-fondo-quitar').classList.toggle('oculto', f.tipo !== 'imagen');
  }

  TC.panel.refrescar = function () {
    refrescarFotos();
    refrescarCapas();
    refrescarCapaSeleccionada();
    refrescarMesa();
    refrescarFondo();
  };

  TC.on('cambio', function () {
    refrescarCapas();
    refrescarCapaSeleccionada();
    refrescarFondo();      // deshacer también puede cambiar el fondo
  });
  TC.on('seleccion', function () {
    refrescarCapas();
    refrescarCapaSeleccionada();
  });
  TC.on('capa-en-vivo', function () {
    const capa = TC.capaActiva();
    if (!capa) return;
    capaAncho.value = Math.round(capa.ancho);
    capaAlto.value = Math.round(capa.alto);
    const pct = Math.round((capa.ancho / capa.anchoNatural) * 100);
    $('capa-escala-valor').textContent = pct + ' %';
    capaEscala.value = TC.util.limitar(pct, 5, 300);
    const grados = Math.round(capa.rot * 180 / Math.PI);
    $('capa-rot-valor').textContent = grados + '°';
  });
  TC.on('recorte', refrescarMesa);

})(window.TC);
