(() => {
  "use strict";

  const header = document.querySelector(".site-header");
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");

  /* Header sólido + sombra al hacer scroll */
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Menú móvil */
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = document.body.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        document.body.classList.remove("nav-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* Revelado al hacer scroll */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach((el, i) => {
      el.style.setProperty("--reveal-delay", `${Math.min(i % 4, 3) * 0.08}s`);
      io.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* Acordeón de servicios */
  document.querySelectorAll(".accordion-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const item = trigger.closest(".accordion-item");
      if (!item) return;
      const wasOpen = item.classList.contains("is-open");
      item
        .closest(".accordion")
        ?.querySelectorAll(".accordion-item.is-open")
        .forEach((openItem) => {
          if (openItem !== item) openItem.classList.remove("is-open");
        });
      item.classList.toggle("is-open", !wasOpen);
      trigger.setAttribute("aria-expanded", String(!wasOpen));
    });
  });

  /* Año en el pie de página */
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  /* Formularios -> mensaje de WhatsApp prellenado (sin backend) */
  const WHATSAPP_NUMBER = "525632164909";

  document.querySelectorAll("[data-wa-form]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const nombre = (data.get("nombre") || "").toString().trim();
      const telefono = (data.get("telefono") || "").toString().trim();
      const motivo = (data.get("motivo") || "").toString().trim();
      const mensaje = (data.get("mensaje") || "").toString().trim();

      const lineas = [
        "Hola Laboratorio del Ángel, me gustaría solicitar información.",
        nombre ? `Nombre: ${nombre}` : null,
        telefono ? `Teléfono: ${telefono}` : null,
        motivo ? `Motivo: ${motivo}` : null,
        mensaje ? `Mensaje: ${mensaje}` : null,
      ].filter(Boolean);

      const texto = encodeURIComponent(lineas.join("\n"));
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${texto}`;

      const successEl = form.parentElement?.querySelector(".form-success");
      if (successEl) successEl.classList.add("is-visible");

      window.open(url, "_blank", "noopener");
      form.reset();
    });
  });
})();
