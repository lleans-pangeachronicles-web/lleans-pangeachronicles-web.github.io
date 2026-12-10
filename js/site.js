// JS mínimo del sitio. Sin él, la web funciona igual (menú visible, enlaces normales).
(function () {
  // 1) Menú hamburguesa (móvil): abre y cierra.
  var btn = document.querySelector(".menu-btn");
  var menu = document.getElementById("menu");
  if (btn && menu) {
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      menu.classList.toggle("open", !open);
    });
  }

  // 2) Selector de idioma: recuerda la elección para no volver a redirigir.
  document.querySelectorAll("[data-lang-switch]").forEach(function (a) {
    a.addEventListener("click", function () {
      try { localStorage.setItem("pangea-lang", a.getAttribute("data-lang-switch")); } catch (e) {}
    });
  });

  // 3) Tráiler: fachada; YouTube solo se carga al pulsar (sin cookies).
  document.querySelectorAll("[data-yt]").forEach(function (a) {
    a.addEventListener("click", function (ev) {
      ev.preventDefault();
      var f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + a.getAttribute("data-yt") +
              "?autoplay=1&rel=0&modestbranding=1";
      f.title = a.getAttribute("data-title") || "";
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.allowFullscreen = true;
      a.parentNode.replaceChildren(f);
    });
  });

  // 4) Visor de capturas a pantalla completa (sin librerías).
  // Cada .gallery o .zoomable (grupo de imágenes ampliables) tiene su propio visor.
  document.querySelectorAll(".gallery, .zoomable").forEach(function (gal) {
    var links = Array.prototype.slice.call(gal.querySelectorAll("a[data-gallery]"));
    var viewer = null, img, count, idx = 0, opener = null;
    var show = function (i) {
      idx = (i + links.length) % links.length;
      img.src = links[idx].getAttribute("href");
      img.alt = links[idx].getAttribute("data-alt") || "";
      // Imágenes pequeñas o GIF de píxeles: se amplían (data-zoom = ancho en px) sin suavizar
      var z = links[idx].getAttribute("data-zoom");
      img.style.width = z ? "min(" + z + "px, 100vw)" : "";
      img.style.imageRendering = z ? "pixelated" : "";
      count.textContent = (idx + 1) + " / " + links.length;
      // precarga las vecinas
      [idx + 1, idx - 1].forEach(function (j) { new Image().src = links[(j + links.length) % links.length].getAttribute("href"); });
    };
    var mk = function (cls, label, txt) {
      var b = document.createElement("button");
      b.type = "button"; b.className = cls; b.setAttribute("aria-label", label); b.textContent = txt;
      return b;
    };
    var close = function () {
      if (!viewer) return;
      document.removeEventListener("keydown", onKey);
      viewer.parentNode.removeChild(viewer); viewer = null;
      document.body.classList.remove("no-scroll");
      if (opener) opener.focus();
    };
    var onKey = function (e) {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") show(idx + 1);
      else if (e.key === "ArrowLeft") show(idx - 1);
      else if (e.key === "Tab") { // mantiene el foco dentro del visor
        var bs = viewer.querySelectorAll("button"), first = bs[0], last = bs[bs.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    var open = function (i) {
      viewer = document.createElement("div");
      viewer.className = "viewer"; viewer.setAttribute("role", "dialog"); viewer.setAttribute("aria-modal", "true");
      viewer.setAttribute("aria-label", gal.getAttribute("data-viewer") || "");
      img = document.createElement("img");
      count = document.createElement("div"); count.className = "v-count"; count.setAttribute("aria-live", "polite");
      var c = mk("v-close", gal.getAttribute("data-close") || "Close", "\u00d7");
      var p = mk("v-prev", gal.getAttribute("data-prev") || "Previous", "\u2039");
      var n = mk("v-next", gal.getAttribute("data-next") || "Next", "\u203a");
      c.addEventListener("click", close);
      p.addEventListener("click", function () { show(idx - 1); });
      n.addEventListener("click", function () { show(idx + 1); });
      // clic en el fondo cierra
      viewer.addEventListener("click", function (e) { if (e.target === viewer) close(); });
      // swipe en móvil
      var x0 = null;
      viewer.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      viewer.addEventListener("touchend", function (e) {
        if (x0 === null) return;
        var dx = e.changedTouches[0].clientX - x0; x0 = null;
        if (Math.abs(dx) > 50) show(dx < 0 ? idx + 1 : idx - 1);
      });
      if (links.length < 2) { p.hidden = true; n.hidden = true; count.hidden = true; }
      [img, c, p, n, count].forEach(function (el) { viewer.appendChild(el); });
      document.body.appendChild(viewer);
      document.body.classList.add("no-scroll");
      document.addEventListener("keydown", onKey);
      show(i); c.focus();
    };
    links.forEach(function (a, i) {
      a.addEventListener("click", function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return; // respeta «abrir en pestaña nueva»
        e.preventDefault(); opener = a; open(i);
      });
    });
  });

  // 5) Prensa: botones «Copiar» (sin JS no existen y el texto sigue siendo seleccionable).
  document.querySelectorAll("button[data-copy]").forEach(function (b) {
    b.hidden = false;
    b.addEventListener("click", function () {
      var src = document.getElementById(b.getAttribute("data-copy"));
      if (!src) return;
      var txt = src.textContent.trim(), orig = b.textContent;
      var hecho = function () { b.textContent = b.getAttribute("data-copied") || orig; setTimeout(function () { b.textContent = orig; }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(hecho, function () { sel(); });
      } else { sel(); }
      function sel() { // alternativa: selecciona el texto para copiarlo a mano
        var r = document.createRange(); r.selectNodeContents(src);
        var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
        try { document.execCommand("copy"); hecho(); } catch (e) {}
      }
    });
  });
})();
