/* AMIAC — comportamiento del sitio. Sin dependencias. Lee window.AMIAC_DATA (assets/js/data.js). */
(function () {
  "use strict";
  var D = window.AMIAC_DATA || {};
  var meta = D.meta || {};
  var pagina = document.body.getAttribute("data-page") || "";
  var MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

  function $(sel, raiz) { return (raiz || document).querySelector(sel); }
  function h(tag, attrs) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) {
      if (attrs[k] == null || attrs[k] === false) continue;
      if (k === "class") e.className = attrs[k];
      else if (k === "text") e.textContent = attrs[k];
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), attrs[k]);
      else e.setAttribute(k, attrs[k]);
    }
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null || c === false) continue;
      e.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    }
    return e;
  }
  function vaciar(e) { while (e && e.firstChild) e.removeChild(e.firstChild); return e; }
  /* Contenedor listo: quita los esqueletos del HTML estático y avisa que terminó de cargar. */
  function listo(caja) {
    if (!caja) return caja;
    var restos = caja.querySelectorAll("[data-esqueleto]");
    for (var i = 0; i < restos.length; i++) restos[i].parentNode.removeChild(restos[i]);
    caja.setAttribute("aria-busy", "false");
    return caja;
  }
  /* Red de seguridad al terminar la página: no queda ningún esqueleto ni aria-busy="true" fuera de botones. */
  function listosTodos() {
    var restos = document.querySelectorAll("[data-esqueleto]");
    for (var i = 0; i < restos.length; i++) if (restos[i].parentNode) restos[i].parentNode.removeChild(restos[i]);
    var ocupados = document.querySelectorAll('[aria-busy="true"]');
    for (var j = 0; j < ocupados.length; j++) if (ocupados[j].tagName !== "BUTTON") ocupados[j].setAttribute("aria-busy", "false");
  }
  function media(ruta) {
    if (!ruta) return "";
    if (/^https?:/i.test(ruta)) return ruta;
    if (meta.webp === true && /^img\//.test(ruta) && /\.(jpe?g|png)$/i.test(ruta)) ruta = ruta.replace(/\.(jpe?g|png)$/i, ".webp");
    return (meta.mediaBase || "") + ruta.split("/").map(encodeURIComponent).join("/");
  }
  function fecha(iso) {
    var p = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
    if (!p) return { dia: "", mes: "", largo: iso || "", anio: "" };
    var m = MESES[+p[2] - 1];
    return { dia: p[3], mes: m.slice(0, 3), largo: +p[3] + " de " + m + " de " + p[1], anio: p[1] };
  }
  function iniciales(nombre) {
    var w = String(nombre || "").replace(/\(.*?\)/g, "").trim().split(/\s+/);
    return ((w[0] || "").charAt(0) + (w[1] || "").charAt(0)).toUpperCase();
  }
  function normal(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  /* Imagen con respaldo: mientras carga, la caja brilla (clase "cargando"); al cargar entra con fundido;
     si falla, queda lo que ya había en la caja (iniciales o logo). */
  function conImagen(caja, ruta, alt) {
    if (!ruta) return caja;
    var img = new Image();
    img.alt = alt || "";
    img.decoding = "async";
    caja.classList.add("cargando");
    img.onload = function () { caja.classList.remove("cargando"); img.className = "entra"; vaciar(caja).appendChild(img); };
    img.onerror = function () { caja.classList.remove("cargando"); };
    img.src = media(ruta);
    return caja;
  }
  function avatar(nombre, foto, extra) {
    return conImagen(h("span", { class: "avatar " + (extra || ""), "aria-hidden": "true", text: iniciales(nombre) }), foto);
  }

  /* ---------- Encabezado, pie y aviso de vista previa ---------- */
  var NAV = [["index.html", "Inicio", "inicio"], ["academia.html", "La Academia", "academia"], ["comunidad.html", "Comunidad", "comunidad"], ["eventos.html", "Eventos", "eventos"], ["academia.html#publicaciones", "Publicaciones", ""]];
  function armazon() {
    if (meta.vistaPrevia) {
      document.body.insertBefore(h("div", { class: "aviso-previa" }, "Vista previa del rediseño. El sitio oficial vigente es ", h("a", { href: meta.sitioOficial || "https://amiac.org/", text: "amiac.org" }), "."), document.body.firstChild);
    }
    var nav = h("nav", { class: "nav", id: "nav", "aria-label": "Principal" });
    NAV.forEach(function (n) { nav.appendChild(h("a", { href: n[0], text: n[1], "aria-current": n[2] && n[2] === pagina ? "page" : null })); });
    nav.appendChild(h("a", { class: "btn btn-primario btn-chico", href: "index.html#contacto", text: "Contacto" }));
    var boton = h("button", { class: "menu-btn", type: "button", "aria-label": "Abrir menú", "aria-expanded": "false", "aria-controls": "nav" });
    boton.innerHTML = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path class="icono-abrir" d="M4 7h16M4 12h16M4 17h16"/><path class="icono-cerrar" d="M6 6l12 12M18 6L6 18"/></svg>';
    function menu(abrir) {
      nav.classList.toggle("abierto", abrir);
      boton.setAttribute("aria-expanded", String(abrir));
      boton.setAttribute("aria-label", abrir ? "Cerrar menú" : "Abrir menú");
    }
    boton.addEventListener("click", function () { menu(!nav.classList.contains("abierto")); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("abierto")) { menu(false); boton.focus(); }
    });
    var cab = h("header", { class: "cabecera" }, h("div", { class: "contenedor" },
      h("a", { class: "marca", href: "index.html" }, h("img", { src: "assets/img/logo-transparente.png", alt: "AMIAC, 50 años" }), h("span", { text: "Academia Mexicana de Informática, A.C." })),
      boton, nav));
    var main = $("main");
    document.body.insertBefore(cab, main);

    var redes = h("div", { class: "col" }, h("strong", { text: "Redes sociales" }));
    Object.keys(meta.redes || {}).forEach(function (r) { redes.appendChild(h("a", { href: meta.redes[r], rel: "noopener", text: r })); });
    function col(titulo, enlaces) {
      var c = h("div", { class: "col" }, h("strong", { text: titulo }));
      enlaces.forEach(function (x) { c.appendChild(h("a", { href: x[0], text: x[1] })); });
      return c;
    }
    document.body.appendChild(h("footer", { class: "pie" },
      h("div", { class: "contenedor columnas" },
        h("div", { class: "col", style: "max-width:300px" }, h("img", { src: "assets/img/logo-transparente.png", alt: "AMIAC", style: "height:64px;width:auto;margin-bottom:8px;align-self:flex-start" }), h("span", { class: "nota", text: "Academia Mexicana de Informática, A.C. Desde 1976." })),
        col("La Academia", [["academia.html#historia", "Historia"], ["academia.html#mision", "Misión y Visión"], ["academia.html#linea", "Línea de tiempo"], ["academia.html#estatutos", "Histórico Estatutos"], ["academia.html#publicaciones", "Publicaciones"]]),
        col("Comunidad", [["comunidad.html#directivo", "Consejo Directivo"], ["comunidad.html#asesor", "Consejo Asesor"], ["comunidad.html#directorio", "Académicos Miembros"], ["eventos.html", "Eventos"]]),
        redes),
      h("div", { class: "contenedor legal" }, h("span", { text: "© " + new Date().getFullYear() + " Academia Mexicana de Informática, A.C. Todos los derechos reservados." }), h("a", { href: "aviso-privacidad.html", text: "Aviso de Privacidad" }))));

    document.querySelectorAll("img[data-media]").forEach(function (img) {
      var marco = img.parentNode;
      img.decoding = "async";
      marco.classList.add("cargando");
      img.addEventListener("load", function () { marco.classList.remove("cargando"); img.classList.add("entra"); });
      img.addEventListener("error", function () { marco.classList.remove("cargando"); img.hidden = true; });
      img.src = media(img.getAttribute("data-media"));
    });
  }

  /* ---------- Diálogo compartido (evento o persona) ---------- */
  var dlg;
  function dialogo(contenido) {
    if (!dlg) {
      dlg = h("dialog", { "aria-label": "Detalle" });
      document.body.appendChild(dlg);
      dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
      dlg.addEventListener("close", function () { vaciar(dlg); });
    }
    vaciar(dlg).appendChild(h("div", { class: "dialogo" }, h("button", { class: "btn btn-borde btn-chico cerrar", type: "button", text: "Cerrar", onclick: function () { dlg.close(); } }), contenido));
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
  }
  function abrirEvento(ev) {
    var f = fecha(ev.fecha);
    var c = h("div", { class: "pila", style: "align-items:stretch" }, h("span", { class: "pildora", style: "align-self:flex-start", text: f.largo }), h("h2", { text: ev.titulo }));
    if (ev.youtube) c.appendChild(h("iframe", { src: "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(ev.youtube), title: "Video: " + ev.titulo, allow: "encrypted-media; picture-in-picture", allowfullscreen: "" }));
    else if (ev.video) c.appendChild(h("video", { controls: "", preload: "none", poster: media(ev.imagen) || null, src: media(ev.video) }));
    else if (ev.imagen) { var cartel = h("img", { class: "cartel cargando", alt: "Cartel del evento", decoding: "async" }); cartel.onload = function () { cartel.classList.remove("cargando"); cartel.classList.add("entra"); }; cartel.onerror = function () { cartel.hidden = true; }; cartel.src = media(ev.imagen); c.appendChild(cartel); }
    if (ev.resenia) c.appendChild(h("p", { class: "resenia", text: ev.resenia }));
    if ((ev.expositores || []).length) {
      c.appendChild(h("h3", { text: "Expositores" }));
      ev.expositores.forEach(function (x) {
        var nombre = [x.titulo, x.nombre].filter(Boolean).join(" ");
        c.appendChild(x.semblanza ? h("details", null, h("summary", { style: "font-weight:600;cursor:pointer;padding:8px 0", text: nombre }), h("p", { class: "resenia", style: "font-size:15px", text: x.semblanza })) : h("p", { style: "font-weight:600", text: nombre }));
      });
    }
    var fotos = (ev.fotos || []).filter(function (x) { return x !== ev.imagen; });
    if (fotos.length) {
      var g = h("div", { class: "galeria" });
      fotos.forEach(function (x) { var i = h("img", { class: "cargando", alt: "Fotografía del evento", loading: "lazy", decoding: "async" }); i.onload = function () { i.classList.remove("cargando"); i.classList.add("entra"); }; i.onerror = function () { i.hidden = true; }; i.src = media(x); g.appendChild(i); });
      c.appendChild(h("h3", { text: "Galería" })); c.appendChild(g);
    }
    dialogo(c);
  }
  function abrirPersona(p) {
    var caja = h("div", { class: "fila", style: "align-items:flex-start;flex-wrap:wrap" },
      avatar(p.nombre, p.foto, ""),
      h("div", { class: "pila", style: "flex:1 1 300px;gap:8px" }, h("span", { class: "pildora", text: p.cargo || "" }), h("h2", { text: p.nombre }), p.semblanza ? h("p", { class: "resenia", text: p.semblanza }) : null));
    $(".avatar", caja).style.cssText = "width:140px;height:140px;font-size:40px";
    dialogo(caja);
  }

  /* ---------- Piezas reutilizables ---------- */
  function tarjetaEvento(ev, etiqueta) {
    var imagen = conImagen(h("div", { class: "imagen" }), ev.imagen, "");
    return h("button", { class: "tarjeta evento-tarjeta", type: "button", onclick: function () { abrirEvento(ev); } }, imagen,
      h("div", { class: "cuerpo" }, h("span", { class: "pildora", text: etiqueta || (ev.video || ev.youtube ? "Con video" : "Evento") }), h("h3", { text: ev.titulo }), h("span", { class: "tenue", text: fecha(ev.fecha).largo })));
  }
  function grupoDocs(g) {
    var p = h("div", { class: "panel", style: "padding:28px" }, h("h3", { text: g.grupo, style: "margin-bottom:10px" }));
    (g.items || []).forEach(function (d) {
      p.appendChild(h("div", { class: "documento" }, h("span", { text: d.titulo }), h("a", { class: "enlace", href: media(d.url), target: "_blank", rel: "noopener", text: "Consultar", "aria-label": "Consultar " + d.titulo })));
    });
    return p;
  }
  function proximo() {
    var p = D.proximoEvento || {};
    document.querySelectorAll("[data-proximo-titulo]").forEach(function (e) { e.textContent = p.titulo || "Sesión mensual AMIAC"; });
    document.querySelectorAll("[data-proximo-fecha]").forEach(function (e) { e.textContent = p.fecha || "Próximamente"; });
  }
  var TEMAS = {
    ia: ["Inteligencia artificial", /inteligencia|\bia\b|machine learning|redes neuronales|agentes/],
    ciberseguridad: ["Ciberseguridad", /ciberseguridad|criptografia/],
    telecom: ["Telecomunicaciones", /telecom|5g|internet de las cosas/],
    talento: ["Talento y educación", /ocupacional|fuerza laboral|capital humano|educacion|ensenanza|dirigir/],
    politica: ["Política y derecho", /politica|gobernanza|autoria|lavado/],
    institucional: ["Asambleas y foros", /asamblea|foro|8m|50 anos/]
  };

  /* ---------- Inicio ---------- */
  function inicio() {
    proximo();
    var ev = D.eventos || [], mi = D.miembros || [];
    var maxNum = mi.reduce(function (a, m) { return Math.max(a, m.num || 0); }, 0);
    var cifras = [["1976", "Año de fundación"], [String(new Date().getFullYear() - 1976), "Años de trayectoria"], [String(maxNum), "Números de académico otorgados"], [String((D.presidencias || []).length), "Presidencias desde su fundación"]];
    var cc = listo(vaciar($("#cifras")));
    cifras.forEach(function (c) { cc.appendChild(h("div", { class: "cifra" }, h("strong", { text: c[0] }), h("span", { text: c[1] }))); });

    var er = listo(vaciar($("#eventos-recientes")));
    ev.slice(0, 4).forEach(function (e, i) { er.appendChild(tarjetaEvento(e, i === 0 ? "Más reciente" : null)); });

    var tm = listo(vaciar($("#temas")));
    Object.keys(TEMAS).forEach(function (k) {
      var n = ev.filter(function (e) { return TEMAS[k][1].test(normal(e.titulo)); }).length;
      tm.appendChild(h("a", { class: "tema", href: "eventos.html?tema=" + k }, h("strong", { text: TEMAS[k][0] }), h("span", { text: n + (n === 1 ? " sesión" : " sesiones") })));
    });

    var mr = listo(vaciar($("#miembros-recientes")));
    mi.slice(0, 6).forEach(function (m) {
      mr.appendChild(h("a", { class: "tarjeta persona", href: "comunidad.html?m=" + m.num + "#directorio" }, avatar(m.nombre, m.foto), h("strong", { text: m.nombre }), h("span", { class: "dato", text: "Núm. " + m.num })));
    });

    var pubs = listo(vaciar($("#pubs")));
    ((D.documentos || {}).publicaciones || []).forEach(function (g) {
      var d = (g.items || [])[0]; if (!d) return;
      pubs.appendChild(h("div", { class: "documento" }, h("span", null, h("span", { style: "display:block" }, h("small", { class: "tenue", style: "display:block;font-weight:600", text: g.grupo }), d.titulo)), h("a", { class: "enlace", href: media(d.url), target: "_blank", rel: "noopener", text: "Consultar", "aria-label": "Consultar " + d.titulo })));
    });

    var conVideo = ev.filter(function (e) { return e.video || e.youtube; })[0];
    var vd = listo(vaciar($("#video-destacado")));
    if (!conVideo && vd) vd.appendChild(h("p", { class: "vacio", text: "Aún no hay grabaciones disponibles." }));
    if (conVideo && vd) {
      vd.appendChild(h("button", { class: "tarjeta evento-tarjeta", type: "button", style: "width:100%", onclick: function () { abrirEvento(conVideo); } },
        conImagen(h("div", { class: "imagen", style: "height:230px" }), conVideo.imagen, ""),
        h("div", { class: "cuerpo" }, h("span", { class: "pildora pildora-acento", text: "Ver grabación" }), h("h3", { text: conVideo.titulo }), h("span", { class: "tenue", text: "Sesión del " + fecha(conVideo.fecha).largo }))));
    }
    contacto();
  }
  function contacto() {
    var correo = (meta.contacto || {}).email;
    var c = $("#contacto-correo");
    if (c && correo) { c.textContent = correo; c.href = "mailto:" + correo; }
    var r = $("#redes");
    if (r) { vaciar(r); Object.keys(meta.redes || {}).forEach(function (k) { r.appendChild(h("a", { class: "btn btn-borde btn-chico", href: meta.redes[k], rel: "noopener", text: k })); }); listo(r); }
    var f = $("#boletin");
    if (!f) return;
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var msg = $("#boletin-msg"), boton = $('button[type="submit"]', f);
      if (!f.checkValidity()) { f.reportValidity(); return; }
      var datos = [];
      new FormData(f).forEach(function (valor, clave) { datos.push(encodeURIComponent(clave) + "=" + encodeURIComponent(valor)); });
      msg.className = "nota";
      msg.textContent = "";
      boton.setAttribute("aria-busy", "true");
      boton.disabled = true;
      function restaurar() { boton.removeAttribute("aria-busy"); boton.disabled = false; }
      function fallo() {
        msg.className = "nota nota-error";
        msg.textContent = correo ? "No pudimos registrar tu correo. Escríbenos a " + correo + "." : "No pudimos registrar tu correo. Intenta de nuevo más tarde.";
      }
      var xhr = new XMLHttpRequest();
      xhr.open("POST", "/");
      xhr.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
      xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status < 300) {
          msg.className = "nota nota-exito";
          msg.textContent = "Listo: te enviaremos la invitación a la próxima sesión.";
          f.reset();
        } else fallo();
        restaurar();
      };
      xhr.onerror = function () { fallo(); restaurar(); };
      xhr.send(datos.join("&"));
    });
  }

  /* ---------- La Academia ---------- */
  function academia() {
    var l = listo(vaciar($("#linea-lista"))), pres = D.presidencias || [];
    pres.forEach(function (p, i) { l.appendChild(h("li", { class: i === pres.length - 1 ? "actual" : null }, h("strong", { text: p.periodo }), p.nombre)); });
    var docs = D.documentos || {};
    var e = listo(vaciar($("#estatutos-docs"))); (docs.estatutos || []).forEach(function (g) { e.appendChild(grupoDocs(g)); });
    var p = listo(vaciar($("#publicaciones-docs"))); (docs.publicaciones || []).forEach(function (g) { p.appendChild(grupoDocs(g)); });
  }

  /* ---------- Comunidad ---------- */
  function comunidad() {
    var consejos = D.consejos || {}, directivo = consejos.directivo || [];
    var tabs = listo(vaciar($("#periodos"))), lista = listo(vaciar($("#directivo-lista")));
    function verPeriodo(i) {
      [].forEach.call(tabs.children, function (b, j) { b.setAttribute("aria-pressed", String(i === j)); });
      vaciar(lista);
      (directivo[i].integrantes || []).forEach(function (p) {
        lista.appendChild(h("button", { class: "tarjeta persona-fila", type: "button", onclick: function () { abrirPersona(p); } }, avatar(p.nombre, p.foto, "avatar-chico"), h("span", null, h("strong", { text: p.nombre }), h("span", { class: "cargo", text: p.cargo }))));
      });
    }
    directivo.forEach(function (c, i) { tabs.appendChild(h("button", { class: "btn btn-borde btn-chico", type: "button", text: c.periodo, onclick: function () { verPeriodo(i); } })); });
    if (directivo.length) verPeriodo(0);

    var as = listo(vaciar($("#asesor-lista")));
    (consejos.asesor || []).forEach(function (p) {
      as.appendChild(h("button", { class: "asesor", type: "button", onclick: function () { abrirPersona(p); } }, avatar(p.nombre, p.foto, "avatar-chico"), h("span", null, h("span", { class: "cargo", text: p.cargo }), h("strong", { text: p.nombre }))));
    });

    var todos = D.miembros || [], estado = { q: "", orden: "reciente", n: 24, sel: null };
    var rej = listo(vaciar($("#miembros"))), mas = $("#mas"), cuenta = listo(vaciar($("#cuenta-m"))), ficha = listo(vaciar($("#ficha")));
    function verFicha(m) {
      estado.sel = m.num;
      vaciar(ficha);
      ficha.appendChild(conImagen(h("div", { class: "foto", "aria-hidden": "true", text: iniciales(m.nombre) }), m.foto));
      ficha.appendChild(h("span", { class: "pildora", text: "Académico núm. " + m.num }));
      ficha.appendChild(h("h3", { text: m.nombre }));
      if (m.semblanza) ficha.appendChild(h("p", { class: "semblanza", tabindex: "0", text: m.semblanza }));
      pintar();
    }
    function filtrados() {
      var q = normal(estado.q);
      var r = todos.filter(function (m) { return !q || normal(m.nombre).indexOf(q) > -1 || String(m.num) === q.replace(/\D/g, "") && /\d/.test(q); });
      if (estado.orden === "nombre") r.sort(function (a, b) { return a.nombre.localeCompare(b.nombre, "es"); });
      else if (estado.orden === "numero") r.sort(function (a, b) { return a.num - b.num; });
      else r.sort(function (a, b) { return b.num - a.num; });
      return r;
    }
    function pintar() {
      var r = filtrados();
      vaciar(rej);
      r.slice(0, estado.n).forEach(function (m) {
        rej.appendChild(h("button", { class: "tarjeta persona", type: "button", "aria-pressed": String(estado.sel === m.num), onclick: function () { verFicha(m); if (window.matchMedia("(max-width: 960px)").matches) ficha.scrollIntoView({ block: "start" }); } }, avatar(m.nombre, m.foto), h("strong", { text: m.nombre }), h("span", { class: "dato", text: "Núm. " + m.num })));
      });
      if (!r.length) rej.appendChild(h("p", { class: "vacio", style: "grid-column:1/-1", text: "No hay académicos que coincidan con la búsqueda." }));
      mas.hidden = r.length <= estado.n;
      cuenta.textContent = r.length + (r.length === 1 ? " académico" : " académicos");
    }
    $("#buscar-m").addEventListener("input", function (e) { estado.q = e.target.value; estado.n = 24; pintar(); });
    $("#orden-m").addEventListener("change", function (e) { estado.orden = e.target.value; pintar(); });
    mas.addEventListener("click", function () { estado.n += 24; pintar(); });
    var pedido = +new URLSearchParams(location.search).get("m");
    var inicial = todos.filter(function (m) { return m.num === pedido; })[0] || todos[0];
    if (inicial) verFicha(inicial); else pintar();
  }

  /* ---------- Eventos ---------- */
  function eventos() {
    proximo();
    var ev = D.eventos || [], ult = ev[0];
    var uImg = listo(vaciar($("#ultimo-imagen"))), uTit = listo(vaciar($("#ultimo-titulo"))), uFec = listo(vaciar($("#ultimo-fecha")));
    if (ult) {
      uTit.textContent = ult.titulo;
      uFec.textContent = fecha(ult.fecha).largo;
      conImagen(uImg, ult.imagen, "Cartel de " + ult.titulo);
      $("#ultimo-btn").addEventListener("click", function () { abrirEvento(ult); });
    } else {
      uTit.textContent = "Aún no hay eventos registrados.";
      $("#ultimo-btn").hidden = true;
    }
    var params = new URLSearchParams(location.search);
    var estado = { anio: "", tema: TEMAS[params.get("tema")] ? params.get("tema") : "", video: false, q: params.get("q") || "" };
    var anios = ev.map(function (e) { return fecha(e.fecha).anio; }).filter(function (a, i, x) { return a && x.indexOf(a) === i; });
    var fa = listo(vaciar($("#filtro-anios"))), ft = listo(vaciar($("#filtro-temas"))), lista = listo(vaciar($("#eventos-lista"))), cuenta = listo(vaciar($("#cuenta-ev"))), buscar = $("#buscar-ev");
    buscar.value = estado.q;
    function chip(texto, activo, alPulsar) { return h("button", { class: "btn btn-borde btn-chico", type: "button", "aria-pressed": String(activo), text: texto, onclick: alPulsar }); }
    function pintar() {
      vaciar(fa).appendChild(chip("Todos los años", !estado.anio, function () { estado.anio = ""; pintar(); }));
      anios.forEach(function (a) { fa.appendChild(chip(a, estado.anio === a, function () { estado.anio = a; pintar(); })); });
      fa.appendChild(chip("Con video", estado.video, function () { estado.video = !estado.video; pintar(); }));
      vaciar(ft);
      Object.keys(TEMAS).forEach(function (k) { ft.appendChild(chip(TEMAS[k][0], estado.tema === k, function () { estado.tema = estado.tema === k ? "" : k; pintar(); })); });
      var q = normal(estado.q);
      var r = ev.filter(function (e) {
        var t = normal(e.titulo);
        return (!estado.anio || fecha(e.fecha).anio === estado.anio) && (!estado.video || e.video || e.youtube) && (!estado.tema || TEMAS[estado.tema][1].test(t)) && (!q || t.indexOf(q) > -1 || fecha(e.fecha).largo.indexOf(q) > -1);
      });
      vaciar(lista);
      r.forEach(function (e) {
        var f = fecha(e.fecha);
        lista.appendChild(h("button", { class: "tarjeta evento-fila", type: "button", onclick: function () { abrirEvento(e); } },
          h("span", { class: "fecha-bloque" }, h("strong", { text: f.dia }), h("span", { text: f.mes })),
          h("span", { class: "titulo" }, h("strong", { text: e.titulo }), h("span", { text: f.anio + (e.video || e.youtube ? " · Con video" : "") })),
          h("span", { class: "btn btn-borde btn-chico", "aria-hidden": "true", text: "Abrir" })));
      });
      if (!r.length) lista.appendChild(h("p", { class: "vacio", text: "No hay eventos que coincidan con los filtros." }));
      cuenta.textContent = r.length + (r.length === 1 ? " evento" : " eventos");
    }
    buscar.addEventListener("input", function (e) { estado.q = e.target.value; pintar(); });
    pintar();
  }

  function aviso() {
    var t = D.avisoPrivacidad || [], caja = listo(vaciar($("#aviso-texto")));
    if (!caja) return;
    if (t.length) { t.forEach(function (p) { caja.appendChild(h("p", { text: p })); }); return; }
    caja.appendChild(h("p", { text: "El Aviso de Privacidad vigente de la Academia Mexicana de Informática, A.C. puede consultarse en el sitio oficial." }));
    caja.appendChild(h("p", null, h("a", { class: "btn btn-primario", href: "https://amiac.org/aviso-privacidad.html", rel: "noopener", text: "Consultar el Aviso de Privacidad" })));
  }

  armazon();
  ({ inicio: inicio, academia: academia, comunidad: comunidad, eventos: eventos, aviso: aviso }[pagina] || function () {})();
  listosTodos();
})();
