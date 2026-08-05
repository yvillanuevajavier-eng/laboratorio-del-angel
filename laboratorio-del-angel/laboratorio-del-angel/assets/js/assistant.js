/* ==========================================================================
   Ángel IA — asistente virtual basado en Base de Conocimiento (KB)
   No usa modelos generativos: solo responde con datos de esta KB.
   Nunca muestra precios, nunca inventa estudios, indicaciones u horarios.
   ========================================================================== */
(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     Base de Conocimiento (KB) — única fuente de verdad para Ángel IA.
     Reglas de arquitectura (no romper al agregar datos nuevos):
       1. No se inventa información: si un dato no está aquí, el asistente
          debe responder con FALLBACK_RESPONSE, nunca fabricarlo.
       2. `preparacionIds` empieza vacío en cada estudio a propósito. Las
          indicaciones generales NO se asocian automáticamente a ningún
          estudio — solo se listan cuando se preguntan de forma genérica,
          o cuando en el futuro alguien agregue ids a `preparacionIds`.
       3. `precio` existe como campo reservado para el futuro, pero el
          asistente jamás lo lee para responder: el precio siempre
          contesta con PRICE_RESPONSE, sin importar si el campo tiene
          datos o no.
       4. Para crecer, solo se agregan entradas nuevas a los arreglos de
          abajo (categorias[].estudios, preparaciones, sucursales, faqs) —
          no hace falta tocar buscarRespuesta() ni el resto del archivo.
     ------------------------------------------------------------------------ */

  function estudio(nombre) {
    return { nombre, precio: null, preparacionIds: [] };
  }

  const RAW_CATEGORIAS = [
    {
      id: "quimica-sanguinea",
      nombre: "Química sanguínea",
      estudios: ["Glucosa", "Urea", "BUN", "Creatinina", "Ácido úrico", "Colesterol total", "Triglicéridos", "Colesterol HDL", "Colesterol LDL", "Proteínas totales", "Albúmina", "Bilirrubinas", "Fosfatasa alcalina", "Deshidrogenasa láctica", "ASAT (TGO)", "ALAT (TGP)", "GGT", "Amilasa", "Lipasa", "Calcio", "Fósforo", "Glucosa postprandial", "Hemoglobina glicosilada (HbA1c)"]
    },
    {
      id: "hematologia",
      nombre: "Hematología",
      estudios: ["Biometría Hemática Completa", "Fórmula Roja", "Fórmula Blanca", "Plaquetas"]
    },
    {
      id: "coagulacion",
      nombre: "Coagulación",
      estudios: ["Tiempo de Protrombina (TP)", "Tiempo de Tromboplastina Parcial (TPT)", "Tiempo de Trombina (TT)", "Tiempo de Sangrado y Coagulación", "Fibrinógeno", "VSG", "Grupo Sanguíneo y Rh", "Coombs Directo", "Coombs Indirecto", "Dímero D"]
    },
    {
      id: "parasitologia",
      nombre: "Parasitología",
      estudios: ["CPS 1 muestra", "CPS 3 muestras", "Amiba en fresco", "Citología en moco fecal", "Sangre oculta en heces", "Coprológico funcional"]
    },
    {
      id: "microbiologia",
      nombre: "Microbiología",
      estudios: ["Urocultivo", "Coprocultivo", "Exudado faríngeo", "Cultivo de exudado vaginal", "Espermocultivo", "Cultivo de exudado uretral"]
    },
    {
      id: "inmunologia",
      nombre: "Inmunología",
      estudios: ["Antiestreptolisinas", "Factor Reumatoide", "Proteína C Reactiva", "VIH 1 + 2 Presuntiva", "VDRL", "Reacciones Febriles", "Células LE", "Anticuerpos Antinucleares", "Inmunoglobulinas G, E, A y M", "Fracción β-HCG", "P.I.E. en orina", "P.I.E. en sangre", "PSA Total"]
    },
    {
      id: "perfiles",
      nombre: "Perfiles",
      estudios: ["QS3", "QS4", "QS6", "QS12", "QS24", "QS27", "QS33", "QS45", "Preoperatorio", "Prenatal", "Lípidos", "Hepático", "Reumático", "Tiroideo", "Toxicológico I", "Toxicológico II", "TORCH IgG / IgM", "Prostático", "Tamiz Metabólico Neonatal", "Marcadores Tumorales", "Ginecológico Completo", "Hormonal Femenino", "Hormonal Masculino"]
    },
    {
      id: "uroanalisis",
      nombre: "Uroanálisis",
      estudios: ["Examen General de Orina", "Depuración de Creatinina 24 h", "Microalbúmina"]
    },
    {
      id: "otros",
      nombre: "Otros estudios",
      estudios: ["Eosinófilos en moco nasal", "Espermatobioscopía", "Pruebas Prenupciales", "Papanicolaou"]
    }
  ];

  const KB = {
    categorias: RAW_CATEGORIAS.map((cat) => ({
      id: cat.id,
      nombre: cat.nombre,
      estudios: cat.estudios.map(estudio)
    })),

    // Catálogo de indicaciones generales. NO se asignan a estudios por
    // defecto (ver `preparacionIds: []` arriba): solo se muestran cuando
    // se preguntan de forma genérica, o cuando explícitamente se agregue
    // su id al arreglo `preparacionIds` del estudio correspondiente.
    preparaciones: [
      { id: "p1", texto: "Ayuno cuando el estudio lo requiera." },
      { id: "p2", texto: "Sin aseo bucal cuando corresponda." },
      { id: "p3", texto: "Recolectar chorro medio de la primera muestra de orina de la mañana." },
      { id: "p4", texto: "Recolectar 1 o 3 muestras de heces fecales del tamaño aproximado de una canica." },
      { id: "p5", texto: "No ingerir antibióticos durante los 3 días previos cuando sea necesario." },
      { id: "p6", texto: "Evitar el uso de pomadas, óvulos o cremas." },
      { id: "p7", texto: "Abstinencia sexual mínima de 3 días." },
      { id: "p8", texto: "Acudir con baño del día." },
      { id: "p9", texto: "No acudir durante el periodo menstrual cuando aplique." }
    ],

    sucursales: [
      { id: "temoaya", nombre: "Temoaya", direccion: "Belisario Domínguez No. 104, Temoaya, Estado de México, C.P. 50850 (Entre Manzanas y Gómez Farías)", horario: "Los 365 días del año, las 24 horas. Urgencias y toma de muestra a domicilio.", mapaUrl: "https://maps.app.goo.gl/7G1XeruVuyC9e9zs6" },
      { id: "metepec", nombre: "Metepec", direccion: "H. Redención 5, La Providencia, San Francisco Coaxusco, Metepec (Atrás del SAT)", horario: "Lunes a sábado. Toma de muestra a domicilio.", mapaUrl: "https://maps.app.goo.gl/4xQdDYLfUWqXNxC56?g_st=ic" }
    ],

    contacto: {
      telefonoFijo: "712 445 0850",
      whatsapp1: "56 3216 4909",
      whatsapp2: "72 0710 1798",
      correoGeneral: "labdelangeltecuida@gmail.com",
      correoEmpresas: "atenciónaclientes@laboratoriodelangel.com"
    },

    // Preguntas frecuentes. Vacío por ahora — se llena agregando objetos
    // { id, pregunta, respuesta, palabrasClave: [] } sin tocar el resto
    // del archivo.
    faqs: []
  };

  const PRICE_RESPONSE = "Para conocer el costo de este estudio, comunícate con Laboratorio del Ángel o agenda una cita para recibir información.";
  const FALLBACK_RESPONSE = "No cuento con esa información en este momento. Te recomiendo comunicarte directamente con Laboratorio del Ángel.";
  const GREETING = "¡Hola! Soy Ángel IA, el asistente virtual de Laboratorio del Ángel. Puedo darte información sobre nuestro catálogo de estudios, categorías, indicaciones de preparación, horarios, sucursales y contacto. ¿En qué puedo ayudarte?";

  const SUGGESTIONS = ["Categorías de estudios", "Horarios", "Sucursales", "Toma de muestra a domicilio"];

  function normalize(str) {
    return String(str)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  const PRICE_WORDS = ["precio", "precios", "costo", "costos", "cuesta", "cuestan", "vale", "valen", "cotizacion", "cotizar", "tarifa", "tarifas", "cuanto cuesta", "cuanto vale", "cuanto es"];
  const GREETING_WORDS = ["hola", "buenas", "buenos dias", "buenas tardes", "buenas noches", "hey", "que tal"];
  const THANKS_WORDS = ["gracias", "muchas gracias", "te agradezco"];
  const BYE_WORDS = ["adios", "hasta luego", "bye", "nos vemos"];

  function matchesAny(q, words) {
    return words.some((w) => q === w || q.includes(w));
  }

  function respuestaCategoria(cat) {
    const nombres = cat.estudios.map((e) => `• ${e.nombre}`);
    return `Estudios en la categoría "${cat.nombre}":\n${nombres.join("\n")}`;
  }

  // Lista solo las categorías (no los ~96 estudios) y pide al usuario que
  // elija una, para preguntas generales tipo "¿qué estudios realizan?".
  function respuestaCategoriasDisponibles() {
    const nombres = KB.categorias.map((c) => `• ${c.nombre}`);
    return `Contamos con estudios organizados en las siguientes categorías:\n${nombres.join("\n")}\n\n¿Sobre cuál categoría te gustaría conocer los estudios disponibles?`;
  }

  // Texto exacto de indicaciones generales — se usa cuando un estudio no
  // tiene preparacionIds propios, y también ante preguntas genéricas sobre
  // preparación. Nunca se presenta como requisito obligatorio del estudio.
  function bloqueIndicacionesGenerales() {
    const bullets = KB.preparaciones.map((p) => `• ${p.texto}`).join("\n");
    return (
      "## Indicaciones generales del laboratorio\n\n" +
      "Las siguientes indicaciones son generales y pueden aplicar dependiendo del estudio solicitado:\n\n" +
      bullets +
      "\n\nSi deseas confirmar las indicaciones específicas para este estudio, te recomendamos comunicarte directamente con Laboratorio del Ángel."
    );
  }

  // ---- Formateo ligero y seguro de mensajes del bot ----
  // Todo el texto que pasa por aquí proviene únicamente de la KB (nunca
  // de lo que escribe el usuario), así que es seguro convertirlo a HTML
  // tras escapar caracteres especiales.
  function escapeHtml(str) {
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function formatBotText(text) {
    const lines = String(text).split("\n");
    let html = "";
    let inList = false;
    const closeList = () => { if (inList) { html += "</ul>"; inList = false; } };
    lines.forEach((raw) => {
      const line = raw.trim();
      if (line.startsWith("## ")) {
        closeList();
        html += `<strong class="angel-msg-heading">${escapeHtml(line.slice(3))}</strong>`;
      } else if (line.startsWith("• ")) {
        if (!inList) { html += "<ul>"; inList = true; }
        html += `<li>${escapeHtml(line.slice(2))}</li>`;
      } else if (line === "") {
        closeList();
      } else {
        closeList();
        html += `<p>${escapeHtml(line)}</p>`;
      }
    });
    closeList();
    return html;
  }

  // Busca un estudio por nombre exacto o parcial en toda la KB.
  function buscarEstudio(q) {
    for (const cat of KB.categorias) {
      for (const est of cat.estudios) {
        const nEstudio = normalize(est.nombre);
        if (nEstudio === q || nEstudio.includes(q) || q.includes(nEstudio)) {
          return { cat, est };
        }
      }
    }
    return null;
  }

  function respuestaEstudio(cat, est) {
    let respuesta = `Sí, realizamos "${est.nombre}". Pertenece a la categoría de ${cat.nombre}. Puedes verlo en la sección Servicios o preguntarnos por WhatsApp para agendar.`;
    // Solo se agregan indicaciones específicas si el estudio tiene
    // preparacionIds explícitamente asignados en la KB — nunca se infieren.
    // Si no las tiene, se agregan las indicaciones generales del
    // laboratorio, dejando claro que no son requisitos obligatorios de
    // este estudio en particular.
    if (est.preparacionIds && est.preparacionIds.length) {
      const textos = est.preparacionIds
        .map((id) => KB.preparaciones.find((p) => p.id === id))
        .filter(Boolean)
        .map((p) => `• ${p.texto}`);
      if (textos.length) {
        respuesta += `\n\nIndicaciones específicas para este estudio:\n${textos.join("\n")}`;
      } else {
        respuesta += `\n\n${bloqueIndicacionesGenerales()}`;
      }
    } else {
      respuesta += `\n\n${bloqueIndicacionesGenerales()}`;
    }
    return respuesta;
  }

  function buscarEnFaqs(q) {
    for (const faq of KB.faqs) {
      const nPregunta = normalize(faq.pregunta);
      const enPalabrasClave = (faq.palabrasClave || []).some((k) => q.includes(normalize(k)));
      if (nPregunta.includes(q) || q.includes(nPregunta) || enPalabrasClave) {
        return faq.respuesta;
      }
    }
    return null;
  }

  function buscarRespuesta(queryRaw) {
    const q = normalize(queryRaw);
    if (!q) return FALLBACK_RESPONSE;

    if (matchesAny(q, PRICE_WORDS)) return PRICE_RESPONSE;
    if (matchesAny(q, GREETING_WORDS)) return "¡Hola! ¿En qué puedo ayudarte? Puedes preguntarme por un estudio, una categoría, indicaciones, horarios, sucursales o contacto.";
    if (matchesAny(q, THANKS_WORDS)) return "¡Con gusto! Si tienes otra duda, aquí estoy.";
    if (matchesAny(q, BYE_WORDS)) return "¡Hasta pronto! También puedes escribirnos por WhatsApp cuando lo necesites.";

    // 1. Preguntas frecuentes explícitas de la KB (si existen)
    const faqRespuesta = buscarEnFaqs(q);
    if (faqRespuesta) return faqRespuesta;

    // 2. Coincidencia directa con el nombre de un estudio
    const hallazgo = buscarEstudio(q);
    if (hallazgo) return respuestaEstudio(hallazgo.cat, hallazgo.est);

    // 3. Coincidencia por categoría
    for (const cat of KB.categorias) {
      const nCat = normalize(cat.nombre);
      if (nCat.includes(q) || q.includes(nCat)) {
        return respuestaCategoria(cat);
      }
    }
    // Preguntas generales tipo "¿qué estudios realizan?", "¿qué análisis
    // tienen?", "¿qué exámenes hacen?", "¿qué servicios ofrecen?": se
    // muestran las categorías primero, nunca los ~96 estudios de golpe.
    const mencionaTema = /\b(estudio|estudios|analisis|examen|examenes|servicio|servicios)\b/.test(q);
    const mencionaAccion = /\b(realizan|hacen|tienen|ofrecen|manejan|cuentan|disponibles)\b/.test(q);
    if ((mencionaTema && mencionaAccion) || q.includes("categoria") || q.includes("catalogo") || q === "estudios") {
      return respuestaCategoriasDisponibles();
    }

    // Toma de muestra a domicilio
    if (/domicilio|casa|oficina/.test(q)) {
      return "Sí, contamos con toma de muestra a domicilio en Temoaya, Metepec y zonas cercanas. Puedes coordinarla directamente por WhatsApp.";
    }

    // Empresas
    if (/empresa|ocupacional|convenio/.test(q)) {
      return "Sí, contamos con un programa ocupacional para empresas: exámenes de ingreso, periódicos y toma de muestra en sitio. Más información en la sección Empresas de nuestro sitio.";
    }

    // Horarios
    if (/horario|abren|cierran|atienden|dias/.test(q)) {
      const partes = KB.sucursales.map((s) => `Sucursal ${s.nombre}: ${s.horario}`);
      return partes.join(" ");
    }

    // Ubicaciones / sucursales
    if (/ubicacion|direccion|donde estan|sucursal|mapa|llegar/.test(q)) {
      const partes = KB.sucursales.map((s) => `${s.nombre}: ${s.direccion}`);
      return `Contamos con dos sucursales. ${partes.join(" / ")}. Puedes ver los mapas en la sección Contacto.`;
    }

    // Contacto
    if (/contacto|telefono|whatsapp|correo|email|numero/.test(q)) {
      return `Puedes escribirnos por WhatsApp al ${KB.contacto.whatsapp1}, llamar al ${KB.contacto.telefonoFijo}, o escribir a ${KB.contacto.correoGeneral}.`;
    }

    // Indicaciones / preparación — catálogo general, no atado a un estudio
    if (/indicacion|preparacion|ayuno|prepararme|requisito/.test(q)) {
      return bloqueIndicacionesGenerales();
    }

    return FALLBACK_RESPONSE;
  }

  /* ---- Construcción del widget ---- */
  function buildWidget() {
    const root = document.createElement("div");
    root.innerHTML = `
      <button id="angel-ia-toggle" class="angel-fab" aria-label="Abrir Ángel IA, asistente virtual" aria-expanded="false">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
      </button>
      <div id="angel-ia-panel" class="angel-panel" hidden>
        <div class="angel-panel-header">
          <div class="angel-panel-title">
            <span class="angel-avatar">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v3M8 5h8l1 4H7l1-4Z"/><rect x="5" y="9" width="14" height="10" rx="3"/><path d="M9 14h.01M15 14h.01"/></svg>
            </span>
            <div>
              <strong>Ángel IA</strong>
              <span>Asistente virtual · Laboratorio del Ángel</span>
            </div>
          </div>
          <button id="angel-ia-close" class="angel-close" aria-label="Cerrar asistente">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>
        <div id="angel-ia-messages" class="angel-messages" role="log" aria-live="polite"></div>
        <form id="angel-ia-form" class="angel-input-row">
          <input id="angel-ia-input" type="text" placeholder="Escribe tu pregunta..." autocomplete="off" aria-label="Escribe tu pregunta para Ángel IA">
          <button type="submit" class="angel-send" aria-label="Enviar pregunta">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4 20-7Z"/></svg>
          </button>
        </form>
        <p class="angel-disclaimer">Ángel IA responde con información de nuestro catálogo. No interpreta resultados ni sustituye la valoración de un profesional.</p>
      </div>
    `;
    document.body.appendChild(root);
  }

  function addMessage(text, who) {
    const list = document.getElementById("angel-ia-messages");
    const bubble = document.createElement("div");
    bubble.className = `angel-msg angel-msg-${who}`;
    if (who === "bot") {
      // Contenido siempre proviene de la KB, nunca del usuario: se formatea
      // como HTML seguro (encabezados/listas) en vez de texto plano.
      bubble.innerHTML = formatBotText(text);
    } else {
      // Los mensajes del usuario nunca se interpretan como HTML.
      bubble.textContent = text;
    }
    list.appendChild(bubble);
    list.scrollTop = list.scrollHeight;
  }

  function addSuggestions() {
    const list = document.getElementById("angel-ia-messages");
    const row = document.createElement("div");
    row.className = "angel-suggestions";
    SUGGESTIONS.forEach((s) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "angel-suggestion";
      btn.textContent = s;
      btn.addEventListener("click", () => handleUserQuery(s));
      row.appendChild(btn);
    });
    list.appendChild(row);
    list.scrollTop = list.scrollHeight;
  }

  function handleUserQuery(text) {
    const trimmed = text.trim();
    if (!trimmed) return;
    addMessage(trimmed, "user");
    const respuesta = buscarRespuesta(trimmed);
    window.setTimeout(() => addMessage(respuesta, "bot"), 260);
  }

  function wireEvents() {
    const toggle = document.getElementById("angel-ia-toggle");
    const panel = document.getElementById("angel-ia-panel");
    const closeBtn = document.getElementById("angel-ia-close");
    const form = document.getElementById("angel-ia-form");
    const input = document.getElementById("angel-ia-input");

    let started = false;

    function openPanel() {
      panel.hidden = false;
      toggle.setAttribute("aria-expanded", "true");
      if (!started) {
        started = true;
        addMessage(GREETING, "bot");
        addSuggestions();
      }
      window.setTimeout(() => input.focus(), 50);
    }
    function closePanel() {
      panel.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
    }

    toggle.addEventListener("click", () => {
      if (panel.hidden) openPanel();
      else closePanel();
    });
    closeBtn.addEventListener("click", closePanel);

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      handleUserQuery(input.value);
      input.value = "";
    });
  }

  buildWidget();
  wireEvents();
})();
