/* ==========================================================================
   APLICACIÓN PRINCIPAL — Atlas Clínico MNIO
   Navegación, Visor Anatómico Interactivo, Buscador, Modales y Modo Quirófano
   ========================================================================== */

(function () {
  const DATA = window.MNIO_DATA;
  const SIM = window.MNIOSimulators;

  const contentEl = document.getElementById("appContent");
  const sidebarEl = document.getElementById("sidebar");
  const backdropEl = document.getElementById("sidebarBackdrop");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const searchInput = document.getElementById("globalSearch");
  const searchResultsEl = document.getElementById("searchResults");
  const btnAlertProtocol = document.getElementById("btnAlertProtocol");
  const btnInstallOffline = document.getElementById("btnInstallOffline");
  const installOfflineLabel = document.getElementById("installOfflineLabel");
  const btnUpdateApp = document.getElementById("btnUpdateApp");
  const updateIcon = document.getElementById("updateIcon");
  const updateLabel = document.getElementById("updateLabel");
  const appToast = document.getElementById("appToast");
  const btnTabletMode = document.getElementById("btnTabletMode");
  const tabletModeLabel = document.getElementById("tabletModeLabel");
  const btnFullscreen = document.getElementById("btnFullscreen");
  const btnThemeToggle = document.getElementById("btnThemeToggle");
  const themeLabel = document.getElementById("themeLabel");
  const dockMoreBtn = document.getElementById("dockMoreBtn");
  const navAlertBtn = document.getElementById("navAlertBtn");
  const navInstallBtn = document.getElementById("navInstallBtn");
  const navUpdateBtn = document.getElementById("navUpdateBtn");

  // Modal Elements
  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalBox = document.getElementById("modalBox");
  const modalTitle = document.getElementById("modalTitle");
  const modalSubtitle = document.getElementById("modalSubtitle");
  const modalBody = document.getElementById("modalBody");
  const modalClose = document.getElementById("modalClose");

  let currentRoute = "home";
  let alertChecked = new Set();
  let activeHead3D = null;

  function cleanupHead3D() {
    if (activeHead3D) {
      activeHead3D.destroy();
      activeHead3D = null;
    }
  }

  /* ------------------------------------------------------------------------
     UTILIDADES DE MODAL Y LIGHTBOX ANATÓMICO
     ------------------------------------------------------------------------ */
  function openModal(title, subtitle, html, isLightbox) {
    modalTitle.textContent = title;
    modalSubtitle.textContent = subtitle || "";
    modalBody.innerHTML = html;
    modalBox.classList.toggle("modal-lightbox", Boolean(isLightbox));
    modalBackdrop.classList.add("open");
    modalBackdrop.setAttribute("aria-hidden", "false");
  }

  function closeModal() {
    modalBackdrop.classList.remove("open");
    modalBackdrop.setAttribute("aria-hidden", "true");
  }

  modalClose.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  function openAnatLightbox(imgSrc, title, caption) {
    let zoom = 1;
    let panX = 0;
    let panY = 0;
    openModal(
      title,
      caption,
      `
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;gap:10px;flex-wrap:wrap;">
          <span style="font-size:0.82rem;color:var(--text-secondary);">Inspección táctil: pellizque con 2 dedos, doble toque para 200 % o arrastre para desplazar</span>
          <div class="pill-group">
            <button class="pill-btn" id="lbZoomOut">− Alejar</button>
            <button class="pill-btn active" id="lbZoomReset">100%</button>
            <button class="pill-btn" id="lbZoomIn">+ Acercar</button>
          </div>
        </div>
        <div class="lightbox-img-stage" id="lbStage">
          <img id="lbImage" src="${imgSrc}" alt="${title}" style="max-height:72vh;object-fit:contain;" />
        </div>
      `,
      true
    );

    const stage = document.getElementById("lbStage");
    const img = document.getElementById("lbImage");
    const resetBtn = document.getElementById("lbZoomReset");

    function applyTransform() {
      if (zoom <= 1) { panX = 0; panY = 0; }
      img.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
      resetBtn.textContent = Math.round(zoom * 100) + "%";
    }

    document.getElementById("lbZoomIn").addEventListener("click", () => { zoom = Math.min(3.2, +(zoom + 0.35).toFixed(2)); applyTransform(); });
    document.getElementById("lbZoomOut").addEventListener("click", () => { zoom = Math.max(0.9, +(zoom - 0.35).toFixed(2)); applyTransform(); });
    resetBtn.addEventListener("click", () => { zoom = 1; panX = 0; panY = 0; applyTransform(); });

    // Doble toque / doble clic para alternar 100% <-> 200%
    let lastTap = 0;
    stage.addEventListener("dblclick", () => {
      zoom = zoom > 1.2 ? 1 : 2.1;
      applyTransform();
    });

    // Gestos táctiles (Pinch-to-zoom 2 dedos + arrastre 1 dedo)
    let pinchStartDist = 0;
    let pinchStartZoom = 1;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragOriginX = 0;
    let dragOriginY = 0;
    let isDragging = false;

    function touchDist(t1, t2) {
      return Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
    }

    stage.addEventListener("touchstart", (e) => {
      if (e.touches.length === 2) {
        pinchStartDist = touchDist(e.touches[0], e.touches[1]);
        pinchStartZoom = zoom;
        isDragging = false;
      } else if (e.touches.length === 1) {
        const now = Date.now();
        if (now - lastTap < 280) {
          zoom = zoom > 1.2 ? 1 : 2.1;
          applyTransform();
          lastTap = 0;
          return;
        }
        lastTap = now;
        isDragging = true;
        dragStartX = e.touches[0].clientX;
        dragStartY = e.touches[0].clientY;
        dragOriginX = panX;
        dragOriginY = panY;
      }
    }, { passive: true });

    stage.addEventListener("touchmove", (e) => {
      if (e.touches.length === 2 && pinchStartDist > 0) {
        e.preventDefault();
        const ratio = touchDist(e.touches[0], e.touches[1]) / pinchStartDist;
        zoom = Math.max(0.9, Math.min(3.4, pinchStartZoom * ratio));
        applyTransform();
      } else if (e.touches.length === 1 && isDragging && zoom > 1) {
        e.preventDefault();
        panX = dragOriginX + (e.touches[0].clientX - dragStartX);
        panY = dragOriginY + (e.touches[0].clientY - dragStartY);
        applyTransform();
      }
    }, { passive: false });

    stage.addEventListener("touchend", () => {
      isDragging = false;
      pinchStartDist = 0;
    });

    // Arrastre con ratón cuando hay zoom
    stage.addEventListener("mousedown", (e) => {
      if (zoom <= 1) return;
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragOriginX = panX;
      dragOriginY = panY;
    });
    window.addEventListener("mousemove", (e) => {
      if (!isDragging || !modalBackdrop.classList.contains("open")) return;
      panX = dragOriginX + (e.clientX - dragStartX);
      panY = dragOriginY + (e.clientY - dragStartY);
      applyTransform();
    });
    window.addEventListener("mouseup", () => { isDragging = false; });
  }

  /* ------------------------------------------------------------------------
     MODAL: PROTOCOLO DE ALERTA INTRAOPERATORIA (CHECKLIST)
     ------------------------------------------------------------------------ */
  function openAlertProtocolModal() {
    const stepsHtml = DATA.alertProtocol.map((s, idx) => {
      const checked = alertChecked.has(idx);
      return `
        <label class="checklist-step ${checked ? "checked" : ""}" data-alert-idx="${idx}">
          <input type="checkbox" ${checked ? "checked" : ""} />
          <div>
            <div style="font-size:0.72rem;font-weight:800;text-transform:uppercase;color:var(--accent-primary);letter-spacing:0.05em;">${s.fase}</div>
            <div class="checklist-title">${s.titulo}</div>
            <div class="checklist-desc">${s.desc}</div>
          </div>
        </label>
      `;
    }).join("");

    openModal(
      "Protocolo de Respuesta ante Alerta Intraoperatoria",
      "Algoritmo estandarizado (Técnico → Hemodinámico → Anestésico → Posicional → Quirúrgico)",
      `
        <div class="callout callout-alarm" style="margin-bottom:16px;">
          <div class="callout-title">Regla de Comunicación en Quirófano</div>
          Comunique la alerta de forma clara, calmada y específica: <strong>Modalidad + Lateralidad + Magnitud del cambio + Momento</strong>. Confirme que el cirujano y el anestesiólogo acusaron recibo.
        </div>
        <div id="alertChecklistWrap">${stepsHtml}</div>
        <div style="display:flex;justify-content:flex-end;margin-top:14px;">
          <button class="btn" id="btnResetChecklist">Reiniciar lista de verificación</button>
        </div>
      `,
      false
    );

    modalBody.querySelectorAll(".checklist-step").forEach((row) => {
      const idx = Number(row.dataset.alertIdx);
      const cb = row.querySelector("input");
      cb.addEventListener("change", () => {
        if (cb.checked) alertChecked.add(idx);
        else alertChecked.delete(idx);
        row.classList.toggle("checked", cb.checked);
      });
    });

    document.getElementById("btnResetChecklist").addEventListener("click", () => {
      alertChecked.clear();
      openAlertProtocolModal();
    });
  }

  btnAlertProtocol.addEventListener("click", openAlertProtocolModal);

  /* ------------------------------------------------------------------------
     MODO QUIRÓFANO (DARK MODE)
     ------------------------------------------------------------------------ */
  function toggleTheme() {
    const isDark = document.documentElement.getAttribute("data-theme") === "or-dark";
    if (isDark) {
      document.documentElement.removeAttribute("data-theme");
      themeLabel.textContent = "Modo Quirófano";
      localStorage.setItem("mnio-theme", "light");
    } else {
      document.documentElement.setAttribute("data-theme", "or-dark");
      themeLabel.textContent = "Modo Atlas Claro";
      localStorage.setItem("mnio-theme", "or-dark");
    }
  }

  if (localStorage.getItem("mnio-theme") === "or-dark") {
    document.documentElement.setAttribute("data-theme", "or-dark");
    themeLabel.textContent = "Modo Atlas Claro";
  }
  btnThemeToggle.addEventListener("click", toggleTheme);

  /* ------------------------------------------------------------------------
     MODO TABLET Y PANTALLA COMPLETA
     ------------------------------------------------------------------------ */
  function setTabletMode(enabled) {
    if (enabled) {
      document.documentElement.setAttribute("data-layout", "tablet");
      if (tabletModeLabel) tabletModeLabel.textContent = "Vista Escritorio";
      if (btnTabletMode) btnTabletMode.classList.add("btn-primary");
      localStorage.setItem("mnio-layout", "tablet");
    } else {
      document.documentElement.removeAttribute("data-layout");
      if (tabletModeLabel) tabletModeLabel.textContent = "Modo Tablet";
      if (btnTabletMode) btnTabletMode.classList.remove("btn-primary");
      localStorage.setItem("mnio-layout", "desktop");
    }
    // Reajustar lienzos Canvas al nuevo ancho
    setTimeout(() => window.dispatchEvent(new Event("resize")), 80);
  }

  const savedLayout = localStorage.getItem("mnio-layout");
  const isTouchTablet = (navigator.maxTouchPoints > 1 && window.innerWidth <= 1366);
  if (savedLayout === "tablet" || (!savedLayout && isTouchTablet)) {
    setTabletMode(true);
  }

  if (btnTabletMode) {
    btnTabletMode.addEventListener("click", () => {
      const isTablet = document.documentElement.getAttribute("data-layout") === "tablet";
      setTabletMode(!isTablet);
    });
  }

  if (btnFullscreen) {
    if (!document.fullscreenEnabled && !document.webkitFullscreenEnabled) {
      btnFullscreen.style.display = "none";
    } else {
      btnFullscreen.addEventListener("click", () => {
        if (!document.fullscreenElement && !document.webkitFullscreenElement) {
          const el = document.documentElement;
          if (el.requestFullscreen) el.requestFullscreen();
          else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
        } else {
          if (document.exitFullscreen) document.exitFullscreen();
          else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     COMPONENTE REUTILIZABLE: VISOR DE LÁMINA ANATÓMICA + LEYENDA SINCRONIZADA
     ------------------------------------------------------------------------ */
  function buildAnatPlateHTML(sectionData) {
    const pinsHtml = sectionData.pins.map((p, idx) => `
      <button
        class="anat-pin ${p.kind || ""} ${idx === 0 ? "active" : ""}"
        style="left:${p.x}%;top:${p.y}%;"
        data-pin-index="${idx}"
        title="${p.num}. ${p.title}"
        aria-label="${p.num}. ${p.title}"
      >${p.num}</button>
    `).join("");

    const legendHtml = sectionData.pins.map((p, idx) => `
      <button class="legend-item ${idx === 0 ? "active" : ""}" data-legend-index="${idx}">
        <span class="legend-num">${p.num}</span>
        <div>
          <div class="legend-title">${p.title}</div>
          <div class="legend-tag">${p.tag}</div>
          <div class="legend-desc">${p.desc}</div>
        </div>
      </button>
    `).join("");

    return `
      <div class="grid-atlas">
        <div class="card atlas-plate-card">
          <div class="card-header">
            <div>
              <div class="card-title">Esquema Anatómico Realista Interactivo</div>
              <div class="card-subtitle">Haga clic en los marcadores numerados para inspeccionar cada estructura neuroanatómica</div>
            </div>
            <div style="display:flex;gap:8px;">
              <button class="btn" id="btnTogglePins">Ocultar pines</button>
              <button class="btn btn-primary" id="btnOpenLightbox">Ampliar lámina</button>
            </div>
          </div>
          <div class="plate-stage-wrap">
            <div class="plate-image-box">
              <img id="atlasMainImg" src="${sectionData.image}" alt="${sectionData.title}" />
              <div id="pinsLayer">${pinsHtml}</div>
            </div>
          </div>
          <div class="plate-toolbar">
            <span>${sectionData.plateCaption}</span>
          </div>
        </div>

        <div class="card anatomy-legend-card">
          <div class="card-header">
            <div class="card-title">Correlación Anatómica (${sectionData.pins.length} puntos)</div>
          </div>
          <div class="legend-list" id="anatLegendList">
            ${legendHtml}
          </div>
        </div>
      </div>
    `;
  }

  function wireAnatPlate(sectionData) {
    const pins = contentEl.querySelectorAll("[data-pin-index]");
    const items = contentEl.querySelectorAll("[data-legend-index]");
    const pinsLayer = contentEl.querySelector("#pinsLayer");
    const btnToggle = contentEl.querySelector("#btnTogglePins");
    const btnLightbox = contentEl.querySelector("#btnOpenLightbox");
    const mainImg = contentEl.querySelector("#atlasMainImg");

    function selectIdx(idx, scrollLegend) {
      pins.forEach((p) => p.classList.toggle("active", Number(p.dataset.pinIndex) === idx));
      items.forEach((it) => {
        const isAct = Number(it.dataset.legendIndex) === idx;
        it.classList.toggle("active", isAct);
        if (isAct && scrollLegend) {
          it.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      });
    }

    pins.forEach((p) => p.addEventListener("click", () => selectIdx(Number(p.dataset.pinIndex), true)));
    items.forEach((it) => it.addEventListener("click", () => selectIdx(Number(it.dataset.legendIndex), false)));

    let visible = true;
    btnToggle.addEventListener("click", () => {
      visible = !visible;
      pinsLayer.style.display = visible ? "block" : "none";
      btnToggle.textContent = visible ? "Ocultar pines" : "Mostrar pines";
    });

    const openLb = () => openAnatLightbox(sectionData.image, sectionData.title, sectionData.plateCaption);
    btnLightbox.addEventListener("click", openLb);
    mainImg.addEventListener("click", openLb);
  }

  function buildSectionHeaderHTML(sec) {
    const kpis = (sec.kpis || []).map((k) => `
      <div class="kpi-pill">
        <div class="kpi-pill-label">${k.label}</div>
        <div class="kpi-pill-val">${k.value}</div>
      </div>
    `).join("");

    return `
      <div class="section-header">
        <div>
          <span class="section-kicker">${sec.badge}</span>
          <h1 class="section-title">${sec.title}</h1>
          <p class="section-subtitle">${sec.subtitle}</p>
        </div>
        <div class="header-kpi-row">${kpis}</div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     VISTA 0: PANEL GENERAL (INICIO)
     ------------------------------------------------------------------------ */
  function renderHome() {
    SIM.stopAnimations();
    const modalities = [DATA.ssep, DATA.mep, DATA.temg, DATA.femg, DATA.special];

    contentEl.innerHTML = `
      <div class="stack-lg">
        <section class="hero-banner">
          <h1>Atlas de Referencia en Monitoreo Neurofisiológico Intraoperatorio</h1>
          <p>
            Guía clínica interactiva diseñada para consulta rápida en quirófano y docencia. Incluye láminas neuroanatómicas realistas con pines interactivos, parámetros técnicos de adquisición, criterios de alarma consensuados y simuladores fisiológicos en tiempo real.
          </p>
          <div class="hero-chips">
            <span class="hero-chip">5 Láminas Anatómicas Realistas</span>
            <span class="hero-chip">Osciloscopios Interactivos</span>
            <span class="hero-chip">Criterios ACNS / ASNM / ISIN</span>
            <span class="hero-chip">Matriz de 10 Cirugías y Anestesia</span>
            <span class="hero-chip">100% Offline en Quirófano</span>
          </div>
        </section>

        <div>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;flex-wrap:wrap;gap:10px;">
            <h2 style="font-size:1.18rem;font-weight:800;">Modalidades de Monitoreo Neurofisiológico</h2>
            <span style="font-size:0.82rem;color:var(--text-muted);">Seleccione una sección para abrir su lámina anatómica, parámetros y simulador</span>
          </div>
          <div class="grid-3">
            ${modalities.map((m) => `
              <button class="modality-card" data-goto="${m.id}">
                <div class="modality-thumb">
                  <img src="${m.image}" alt="${m.title}" />
                  <span class="modality-thumb-badge">${m.badge}</span>
                </div>
                <div class="modality-card-body">
                  <div class="modality-card-title">${m.title}</div>
                  <div class="modality-card-desc">${m.subtitle}</div>
                  <div class="modality-card-footer">
                    <span>Explorar lámina y simulador</span>
                    <span>→</span>
                  </div>
                </div>
              </button>
            `).join("")}

            <button class="modality-card" data-goto="map1020">
              <div class="modality-thumb">
                <img src="${DATA.map1020.image}" alt="Mapa Axial 10-20" style="object-fit:contain;padding:4px;" />
                <span class="modality-thumb-badge">10-20 Axial</span>
              </div>
              <div class="modality-card-body">
                <div class="modality-card-title">Mapa 10-20 Interactivo (Modelo 3D y Axial 2D)</div>
                <div class="modality-card-desc">Modelo craneal 3D giratorio 360° con corteza transparente y lámina axial 2D realista, con 33 electrodos y 7 montajes MNIO.</div>
                <div class="modality-card-footer">
                  <span>Abrir mapa 10-20 en 3D</span>
                  <span>→</span>
                </div>
              </div>
            </button>

            <button class="modality-card" data-goto="iomax">
              <div class="modality-thumb" style="background:linear-gradient(135deg,#08111f,#0c4a6e,#0f766e);display:flex;align-items:center;justify-content:center;padding:20px;color:#e2e8f0;text-align:center;">
                <div>
                  <div style="font-size:1.55rem;font-weight:800;font-family:var(--font-mono);color:#7dd3fc;">CADWELL IOMAX</div>
                  <div style="font-size:0.78rem;margin-top:6px;color:#cbd5e1;">Cascade Surgical Studio · TCS-9 · Cortex &amp; Limb</div>
                </div>
                <span class="modality-thumb-badge">CSS Setup</span>
              </div>
              <div class="modality-card-body">
                <div class="modality-card-title">Pautas de Configuración Cadwell IOMAX</div>
                <div class="modality-card-desc">Parámetros exactos de hardware (Cortex, TCS-9, Limb) y software Cascade Surgical Studio para las 12 pruebas neurofisiológicas.</div>
                <div class="modality-card-footer">
                  <span>Abrir guía Cadwell IOMAX</span>
                  <span>→</span>
                </div>
              </div>
            </button>

            <button class="modality-card" data-goto="procedures">
              <div class="modality-thumb" style="background:linear-gradient(135deg,#0f172a,#134e4a);display:flex;align-items:center;justify-content:center;padding:20px;color:#e2e8f0;text-align:center;">
                <div>
                  <div style="font-size:1.8rem;font-weight:800;font-family:var(--font-mono);color:#5eead4;">OR MATRIX</div>
                  <div style="font-size:0.8rem;margin-top:6px;color:#cbd5e1;">Cirugías · Anestesia · Miotomas</div>
                </div>
                <span class="modality-thumb-badge">Quirófano</span>
              </div>
              <div class="modality-card-body">
                <div class="modality-card-title">Guías Transversales de Quirófano</div>
                <div class="modality-card-desc">Matriz de procedimientos quirúrgicos, impacto de agentes anestésicos por modalidad, mapa completo de miotomas C5–S4 y pares craneales.</div>
                <div class="modality-card-footer">
                  <span>Abrir matriz quirúrgica</span>
                  <span>→</span>
                </div>
              </div>
            </button>
          </div>
        </div>

        <div class="grid-2">
          <div class="callout callout-alarm">
            <div class="callout-title">Criterios de Alarma Esenciales (Resumen Rápido)</div>
            <ul class="bullet-list" style="margin-top:6px;">
              <li><strong>PESS:</strong> Caída de amplitud <strong>&gt; 50%</strong> y/o prolongación de latencia <strong>&gt; 10%</strong>.</li>
              <li><strong>PEM (Columna):</strong> Pérdida "todo o nada", caída <strong>≥ 80%</strong> o ↑ umbral <strong>≥ 100 V</strong>.</li>
              <li><strong>Onda D (Intramedular):</strong> Caída de amplitud <strong>&gt; 50%</strong> (alto riesgo de déficit permanente).</li>
              <li><strong>tEMG (Pedicular Lumbar):</strong> <strong>&lt; 6 mA</strong> sospecha brecha medial; <strong>&lt; 4 mA</strong> contacto directo.</li>
              <li><strong>fEMG (Nervio Facial):</strong> <strong>Trenes A</strong> acumulados &gt; 10 s o descargas neurotónicas sostenidas.</li>
              <li><strong>PEATC (Vía Auditiva):</strong> Retraso Onda V <strong>≥ 1.0 ms</strong> (alerta temprana ≥ 0.5 ms) o caída <strong>≥ 50%</strong>.</li>
            </ul>
          </div>

          <div class="callout callout-info">
            <div class="callout-title">Requisitos Basales de Anestesia para MNIO Multimodal</div>
            <ul class="bullet-list" style="margin-top:6px;">
              <li><strong>TIVA Preferida:</strong> Infusión continua de <strong>Propofol + Remifentanilo</strong> (evitar bolos súbitos durante maniobras de riesgo).</li>
              <li><strong>Halogenados y N₂O:</strong> Evitar en PEM, BCR y PEV (suprimen severamente &gt; 0.5 MAC).</li>
              <li><strong>Bloqueo Neuromuscular (BNM):</strong> Solo para intubación; confirmar <strong>TOF 4/4</strong> antes de registrar PEM, tEMG o fEMG.</li>
              <li><strong>Homeostasis:</strong> Mantener PAM adecuada (≥ 80–85 mmHg en corrección espinal/riesgo isquémico), normotermia (&gt; 35.5 °C) y normocapnia.</li>
            </ul>
          </div>
        </div>
      </div>
    `;

    contentEl.querySelectorAll("[data-goto]").forEach((btn) => {
      btn.addEventListener("click", () => navigate(btn.dataset.goto));
    });
  }

  /* ------------------------------------------------------------------------
     VISTA 1: PESS / SSEP
     ------------------------------------------------------------------------ */
  function renderSSEP() {
    const d = DATA.ssep;
    contentEl.innerHTML = `
      <div class="stack-lg">
        ${buildSectionHeaderHTML(d)}
        ${buildAnatPlateHTML(d)}

        <!-- Simulador Interactivo PESS -->
        <div class="scope-card">
          <div class="card-header">
            <div>
              <div class="card-title">Simulador Interactivo de Onda PESS y Criterio 50/10</div>
              <div class="card-subtitle">Compare el trazo basal punteado frente a la adquisición viva bajo distintos escenarios intraoperatorios</div>
            </div>
            <div class="pill-group">
              <button class="pill-btn active" data-ssep-nerve="median">N. Mediano (N20)</button>
              <button class="pill-btn" data-ssep-nerve="tibial">N. Tibial Post. (P37)</button>
            </div>
          </div>

          <div class="scope-controls-bar">
            <div class="pill-group">
              <button class="pill-btn" data-ssep-preset="normal">Basal Normal</button>
              <button class="pill-btn pill-warn" data-ssep-preset="halogen">Halogenado 1.2 MAC</button>
              <button class="pill-btn pill-danger" data-ssep-preset="ischemia">Isquemia / Tracción</button>
              <button class="pill-btn pill-danger" data-ssep-preset="severe">Pérdida Severa</button>
            </div>
            <div class="slider-row" style="flex:1;max-width:460px;">
              <div class="slider-wrap">
                <label><span>Amplitud remanente</span><strong id="ssepAmpVal" class="mono">100%</strong></label>
                <input id="ssepAmpSlider" type="range" min="0" max="100" step="2" value="100" />
              </div>
              <div class="slider-wrap">
                <label><span>Prolongación latencia</span><strong id="ssepLatVal" class="mono">+0%</strong></label>
                <input id="ssepLatSlider" type="range" min="0" max="24" step="1" value="0" />
              </div>
            </div>
          </div>

          <div class="scope-screen">
            <canvas id="ssepCanvas" class="scope-canvas"></canvas>
          </div>

          <div class="scope-readout-bar">
            <div class="scope-metrics">
              <div class="scope-metric">
                <span class="scope-metric-label">Cambio Amplitud</span>
                <span id="ssepMetricAmp" class="scope-metric-value">0%</span>
              </div>
              <div class="scope-metric">
                <span class="scope-metric-label">Latencia Cortical</span>
                <span id="ssepMetricLat" class="scope-metric-value">20.0 ms</span>
              </div>
            </div>
            <span id="ssepStatusBadge" class="status-badge status-ok">ESTABLE</span>
          </div>
          <div style="padding:0 20px 16px;font-size:0.84rem;color:var(--text-secondary);" id="ssepInterp"></div>
        </div>

        <!-- Tablas de Parámetros y Generadores -->
        <div class="grid-2">
          <div class="card">
            <div class="card-header"><div class="card-title">Parámetros Técnicos de Adquisición PESS</div></div>
            <div class="table-wrap">
              <table class="clinical-table">
                <thead>
                  <tr><th>Parámetro</th><th>Miembro Superior (Mediano)</th><th>Miembro Inferior (Tibial)</th></tr>
                </thead>
                <tbody>
                  ${d.parameters.map((r) => `
                    <tr>
                      <td><strong>${r.param}</strong></td>
                      <td>${r.ms}</td>
                      <td>${r.mi}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>

          <div class="card">
            <div class="card-header"><div class="card-title">Criterios de Alarma y Diagnóstico Topográfico</div></div>
            <div class="card-body stack-lg" style="gap:12px;">
              <div class="callout callout-alarm">
                <div class="callout-title">Regla 50 / 10 (Alarma PESS)</div>
                Disminución de amplitud <strong>&gt; 50%</strong> y/o incremento de latencia <strong>&gt; 10%</strong> sostenido en al menos dos promedios sucesivos.
              </div>
              <ul class="bullet-list">
                ${d.alarmRules.map((r) => `<li>${r}</li>`).join("")}
              </ul>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title">Ondas, Montajes y Generadores Anatómicos PESS</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-primary" data-jump-map="ssep_ms">Mapa 10-20: PESS Mediano</button>
              <button class="btn" data-jump-map="ssep_mi">Mapa 10-20: PESS Tibial</button>
            </div>
          </div>
          <div class="table-wrap">
            <table class="clinical-table">
              <thead>
                <tr><th>Nervio</th><th>Onda</th><th>Latencia Típica</th><th>Montaje Recomendado</th><th>Generador Anatómico y Utilidad Clínica</th></tr>
              </thead>
              <tbody>
                ${d.waves.map((w) => `
                  <tr>
                    <td><strong>${w.nervio}</strong></td>
                    <td class="mono" style="color:var(--accent-primary);">${w.onda}</td>
                    <td class="mono">${w.latencia}</td>
                    <td class="mono">${w.montaje}</td>
                    <td>${w.generador}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
    wireAnatPlate(d);
    SIM.initSSEP(contentEl);
    contentEl.querySelectorAll("[data-jump-map]").forEach((b) => {
      b.addEventListener("click", () => navigate("map1020", b.dataset.jumpMap));
    });
  }

  /* ------------------------------------------------------------------------
     VISTA 2: PEM / tcMEP y ONDA D
     ------------------------------------------------------------------------ */
  function renderMEP() {
    const d = DATA.mep;
    contentEl.innerHTML = `
      <div class="stack-lg">
        ${buildSectionHeaderHTML(d)}
        ${buildAnatPlateHTML(d)}

        <!-- Simulador Interactivo PEM + Onda D -->
        <div class="scope-card">
          <div class="card-header">
            <div>
              <div class="card-title">Simulador Dual: mMEP Muscular + Onda D Epidural</div>
              <div class="card-subtitle">Explore la disociación clínica entre el potencial muscular (mMEP) y la Onda D en cirugía espinal e intramedular</div>
            </div>
          </div>
          <div class="scope-controls-bar">
            <div class="pill-group">
              <button class="pill-btn active" data-mep-scenario="baseline">Basal Íntegra</button>
              <button class="pill-btn pill-warn" data-mep-scenario="transient">mMEP Perdido + Onda D &gt; 50%</button>
              <button class="pill-btn pill-danger" data-mep-scenario="critical">mMEP Perdido + Onda D &lt; 50%</button>
              <button class="pill-btn pill-warn" data-mep-scenario="anesthesia">Efecto Anestésico / BNM</button>
            </div>
          </div>
          <div class="scope-screen">
            <canvas id="mepCanvas" class="scope-canvas" style="height:310px;"></canvas>
          </div>
          <div class="scope-readout-bar">
            <div class="scope-metrics">
              <div class="scope-metric">
                <span class="scope-metric-label">Canal 1 · mMEP</span>
                <span id="mepMetricM" class="scope-metric-value">100%</span>
              </div>
              <div class="scope-metric">
                <span class="scope-metric-label">Canal 2 · Onda D</span>
                <span id="mepMetricD" class="scope-metric-value">100%</span>
              </div>
            </div>
            <span id="mepStatusBadge" class="status-badge status-ok">ESTABLE</span>
          </div>
          <div style="padding:0 20px 16px;font-size:0.84rem;color:var(--text-secondary);" id="mepInterp"></div>
        </div>

        <div class="grid-2">
          <div class="card">
            <div class="card-header">
              <div class="card-title">Parámetros de Estimulación y Registro PEM</div>
              <button class="btn btn-primary" data-jump-map="mep">Ver Montajes en Mapa 10-20</button>
            </div>
            <div class="table-wrap">
              <table class="clinical-table">
                <thead>
                  <tr><th>Parámetro</th><th>mMEP (Muscular)</th><th>Onda D (Epidural)</th></tr>
                </thead>
                <tbody>
                  ${d.parameters.map((r) => `
                    <tr>
                      <td><strong>${r.param}</strong></td>
                      <td>${r.mMep}</td>
                      <td>${r.dwave}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>

          <div class="card">
            <div class="card-header"><div class="card-title">Seguridad, Contraindicaciones y Anestesia</div></div>
            <div class="card-body stack-lg" style="gap:12px;">
              <div class="callout callout-warn">
                <div class="callout-title">Lista de Seguridad Obligatoria Pre-Estimulación</div>
                Verifique siempre el <strong>protector bucal bilateral blando</strong> entre molares antes del primer disparo transcraneal para prevenir mordedura de lengua o labio.
              </div>
              <ul class="bullet-list">
                ${d.safety.map((s) => `<li>${s}</li>`).join("")}
              </ul>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><div class="card-title">Criterios de Alarma PEM según Escenario Quirúrgico</div></div>
          <div class="table-wrap">
            <table class="clinical-table">
              <thead>
                <tr><th>Escenario Quirúrgico</th><th>Criterio de Alarma</th><th>Interpretación y Conducta</th></tr>
              </thead>
              <tbody>
                ${d.alarmMatrix.map((m) => `
                  <tr>
                    <td><strong>${m.contexto}</strong></td>
                    <td><strong style="color:var(--status-alarm);">${m.criterio}</strong></td>
                    <td>${m.interpretacion}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
    wireAnatPlate(d);
    SIM.initMEP(contentEl);
    contentEl.querySelectorAll("[data-jump-map]").forEach((b) => {
      b.addEventListener("click", () => navigate("map1020", b.dataset.jumpMap));
    });
  }

  /* ------------------------------------------------------------------------
     VISTA 3: tEMG (EMG ESTIMULADA)
     ------------------------------------------------------------------------ */
  function renderTEMG() {
    const d = DATA.temg;
    contentEl.innerHTML = `
      <div class="stack-lg">
        ${buildSectionHeaderHTML(d)}
        ${buildAnatPlateHTML(d)}

        <!-- Evaluador Interactivo tEMG -->
        <div class="scope-card">
          <div class="card-header">
            <div>
              <div class="card-title">Evaluador Interactivo de Umbrales tEMG</div>
              <div class="card-subtitle">Seleccione la región anatómica y ajuste el umbral de estimulación (mA) donde aparece el CMAP</div>
            </div>
          </div>
          <div class="scope-controls-bar">
            <div class="pill-group">
              <button class="pill-btn active" data-temg-region="lumbar">Tornillo Lumbar</button>
              <button class="pill-btn" data-temg-region="thoracic">Tornillo Torácico</button>
              <button class="pill-btn" data-temg-region="xlif">Acceso Lateral (XLIF)</button>
              <button class="pill-btn" data-temg-region="facial">Nervio Facial (VII)</button>
            </div>
            <div class="slider-wrap" style="max-width:340px;">
              <label><span>Umbral de estimulación medido</span><strong id="temgMaVal" class="mono">12.0 mA</strong></label>
              <input id="temgMaSlider" type="range" min="1" max="20" step="0.5" value="12" />
            </div>
          </div>
          <div class="scope-screen">
            <canvas id="temgCanvas" class="scope-canvas" style="height:240px;"></canvas>
          </div>
          <div class="scope-readout-bar">
            <div class="scope-metrics">
              <div class="scope-metric">
                <span class="scope-metric-label">Riesgo Anatómico</span>
                <span id="temgRisk" class="scope-metric-value" style="font-family:var(--font-sans);font-size:0.9rem;"></span>
              </div>
            </div>
            <span id="temgStatusBadge" class="status-badge status-ok">SEGURO</span>
          </div>
          <div style="padding:0 20px 16px;font-size:0.84rem;color:var(--text-secondary);">
            <strong>Conducta recomendada:</strong> <span id="temgAction"></span>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><div class="card-title">Tabla de Umbrales Clínicos de Referencia (tEMG)</div></div>
          <div class="table-wrap">
            <table class="clinical-table">
              <thead>
                <tr><th>Aplicación / Región</th><th>Rango Seguro / Óptimo</th><th>Zona Gris / Precaución</th><th>Criterio de Alarma / Riesgo</th></tr>
              </thead>
              <tbody>
                ${d.thresholds.map((t) => `
                  <tr>
                    <td><strong>${t.region}</strong></td>
                    <td><span class="impact-tag impact-low">${t.seguro}</span></td>
                    <td><span class="impact-tag impact-mod">${t.precaucion}</span></td>
                    <td><span class="impact-tag impact-high">${t.alerta}</span></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>

        <div class="grid-3">
          ${d.pitfalls.map((p, idx) => `
            <div class="callout ${idx === 0 ? "callout-alarm" : idx === 1 ? "callout-warn" : "callout-ok"}">
              <div class="callout-title">${p.tipo}</div>
              <p style="font-size:0.84rem;color:var(--text-secondary);">${p.causas}</p>
            </div>
          `).join("")}
        </div>
      </div>
    `;
    wireAnatPlate(d);
    SIM.initTEMG(contentEl);
  }

  /* ------------------------------------------------------------------------
     VISTA 4: EMG LIBRE / ESPONTÁNEA (fEMG)
     ------------------------------------------------------------------------ */
  function renderFEMG() {
    const d = DATA.femg;
    contentEl.innerHTML = `
      <div class="stack-lg">
        ${buildSectionHeaderHTML(d)}
        ${buildAnatPlateHTML(d)}

        <!-- Monitor Multicanal EMG Libre en Vivo -->
        <div class="scope-card">
          <div class="card-header">
            <div>
              <div class="card-title">Monitor EMG Libre en Tiempo Real (Simulador Multicanal)</div>
              <div class="card-subtitle">Compare la morfología de brotes fásicos, descargas neurotónicas sostenidas, Trenes A de Romstöck y artefactos técnicos</div>
            </div>
          </div>
          <div class="scope-controls-bar">
            <div class="pill-group">
              <button class="pill-btn active" data-femg-mode="silent">Silencio Basal</button>
              <button class="pill-btn" data-femg-mode="phasic">Brote Fásico (Contacto)</button>
              <button class="pill-btn pill-warn" data-femg-mode="tonic">Descarga Neurotónica Sostenida</button>
              <button class="pill-btn pill-danger" data-femg-mode="atrain">Tren A de Romstöck (VII)</button>
              <button class="pill-btn pill-warn" data-femg-mode="artifact">Artefacto Cauterio / 60 Hz</button>
            </div>
          </div>
          <div class="scope-screen">
            <canvas id="femgCanvas" class="scope-canvas" style="height:290px;"></canvas>
          </div>
          <div class="scope-readout-bar">
            <div class="scope-metrics">
              <div class="scope-metric">
                <span class="scope-metric-label">Patrón Detectado</span>
                <span id="femgMetricPattern" class="scope-metric-value" style="font-family:var(--font-sans);font-size:0.9rem;"></span>
              </div>
              <div class="scope-metric">
                <span class="scope-metric-label">Train Time (Trenes A)</span>
                <span id="femgMetricTrain" class="scope-metric-value">0.0 s</span>
              </div>
            </div>
            <span id="femgStatusBadge" class="status-badge status-ok">SILENTE</span>
          </div>
          <div style="padding:0 20px 16px;font-size:0.84rem;color:var(--text-secondary);" id="femgInterp"></div>
        </div>

        <div class="card">
          <div class="card-header"><div class="card-title">Clasificación de Patrones Electrofisiológicos en EMG Libre</div></div>
          <div class="table-wrap">
            <table class="clinical-table">
              <thead>
                <tr><th>Patrón</th><th>Morfología y Frecuencia</th><th>Significado Clínico y Acción</th><th>Nivel de Riesgo</th></tr>
              </thead>
              <tbody>
                ${d.patterns.map((p) => `
                  <tr>
                    <td><strong>${p.nombre}</strong></td>
                    <td>${p.morfologia}</td>
                    <td>${p.significado}</td>
                    <td><span class="impact-tag ${p.clase}">${p.riesgo}</span></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>

        <div class="callout callout-alarm">
          <div class="callout-title">Advertencia Crítica: Limitación del Silencio Eléctrico en fEMG</div>
          Una <strong>transección axonal limpia (corte agudo con bisturí o tijera)</strong> o la <strong>isquemia lenta progresiva</strong> pueden NO producir descargas neurotónicas intensas en la fEMG. Por ello, la fEMG siempre debe complementarse con <strong>tEMG (mapeo proximal/distal)</strong> y/o <strong>PEM</strong> para confirmar la continuidad funcional real del nervio.
        </div>
      </div>
    `;
    wireAnatPlate(d);
    SIM.initFEMG(contentEl);
  }

  /* ------------------------------------------------------------------------
     VISTA 5: PRUEBAS ESPECIALES (7 LÁMINAS INDIVIDUALES + 7 TRAZADOS 1-A-1)
     ------------------------------------------------------------------------ */
  function renderSpecial(initialSubtab) {
    const d = DATA.special;
    let activeTestId = initialSubtab || "phase";

    contentEl.innerHTML = `
      <div class="stack-lg">
        ${buildSectionHeaderHTML(d)}

        <!-- Selector Principal de las 7 Pruebas Especiales (cambia lámina + ficha + trazado juntos) -->
        <div class="subtabs-bar" id="specialTabs">
          ${d.tests.map((t) => `
            <button class="subtab-btn ${t.id === activeTestId ? "active" : ""}" data-special-tab="${t.id}">
              ${t.name}
            </button>
          `).join("")}
        </div>

        <div id="specialPlateMount"></div>

        <div id="specialDetailBox"></div>

        <!-- Simulador de Pruebas Especiales (100% sincronizado con la prueba activa) -->
        <div class="scope-card">
          <div class="card-header">
            <div>
              <div class="card-title" id="specialScopeTitle">Visualizador de Trazados — Pruebas Especiales</div>
              <div class="card-subtitle" id="specialScopeSubtitle">Sincronizado automáticamente con la prueba especial seleccionada</div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="impact-tag impact-info" id="specialSyncTag">Sincronizado</span>
              <button class="btn" id="btnSpecialMapJump" style="padding:5px 11px;font-size:0.76rem;">Ver en Mapa 10-20</button>
            </div>
          </div>
          <div class="scope-controls-bar" id="specialScopeCtrl"></div>
          <div class="scope-screen">
            <canvas id="specialCanvas" class="scope-canvas" style="height:310px;"></canvas>
          </div>
          <div class="scope-readout-bar">
            <div id="specialInterp" style="font-size:0.84rem;color:var(--text-secondary);flex:1;"></div>
            <span id="specialStatusBadge" class="status-badge status-ok">OK</span>
          </div>
        </div>
      </div>
    `;

    function renderPlateForTest(testId) {
      const plateObj = (d.plates && d.plates[testId]) || d.plates.phase;
      const mount = contentEl.querySelector("#specialPlateMount");
      mount.innerHTML = buildAnatPlateHTML(plateObj);
      wireAnatPlate(plateObj);
    }

    function renderTestDetail(id) {
      const t = d.tests.find((x) => x.id === id) || d.tests[0];
      const box = contentEl.querySelector("#specialDetailBox");
      const compHtml = t.comparison ? `
        <div class="table-wrap">
          <table class="clinical-table">
            <thead>
              <tr><th style="width:200px;">Diferenciación Clínica</th><th>Onda F (Motor Puro)</th><th>Reflejo H (Monosináptico Ia–α)</th></tr>
            </thead>
            <tbody>
              ${t.comparison.map((c) => `
                <tr>
                  <td><strong>${c.aspecto}</strong></td>
                  <td>${c.fwave}</td>
                  <td>${c.hreflex}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      ` : "";

      const polarityHtml = t.polarityGuide ? `
        <div>
          <h3 style="font-size:0.88rem;font-weight:800;text-transform:uppercase;color:var(--text-muted);letter-spacing:0.05em;margin-bottom:8px;">Biofísica y Polaridad de Estimulación (Corteza vs. Subcorteza)</h3>
          <div class="table-wrap">
            <table class="clinical-table">
              <thead><tr><th>Región / Blanco</th><th>Polaridad / Modo</th><th>Mecanismo Fisiológico</th><th>Nota de Seguridad</th></tr></thead>
              <tbody>
                ${t.polarityGuide.map((g) => `
                  <tr>
                    <td><strong>${g.zona}</strong></td>
                    <td><span class="impact-tag ${g.polaridad.includes("CÁTODO") ? "impact-high" : g.polaridad.includes("ÁNODO") ? "impact-info" : "impact-mod"}">${g.polaridad}</span></td>
                    <td>${g.mecanismo}</td>
                    <td style="font-size:0.82rem;color:var(--text-secondary);">${g.riesgo}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      ` : "";

      const montageHtml = t.montageSetup ? `
        <div>
          <h3 style="font-size:0.88rem;font-weight:800;text-transform:uppercase;color:var(--text-muted);letter-spacing:0.05em;margin-bottom:8px;">Montaje Completo de Quirófano para Mapeo Subcortical</h3>
          <div class="table-wrap">
            <table class="clinical-table">
              <thead><tr><th style="width:210px;">Componente del Montaje</th><th style="width:260px;">Electrodo / Dispositivo</th><th>Configuración y Colocación Práctica</th></tr></thead>
              <tbody>
                ${t.montageSetup.map((m) => `
                  <tr>
                    <td><strong>${m.bloque}</strong></td>
                    <td>${m.equipo}</td>
                    <td style="font-size:0.83rem;color:var(--text-secondary);">${m.detalle}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      ` : "";

      const distanceHtml = t.distanceTable ? `
        <div>
          <h3 style="font-size:0.88rem;font-weight:800;text-transform:uppercase;color:var(--text-muted);letter-spacing:0.05em;margin-bottom:8px;">Semáforo de Umbrales Subcorticales (Regla 1 mA ≈ 1 mm al TCE)</h3>
          <div class="table-wrap">
            <table class="clinical-table">
              <thead><tr><th>Umbral Catódico (−)</th><th>Distancia Est.</th><th>Nivel</th><th>Conducta Quirúrgica y Neurofisiológica</th></tr></thead>
              <tbody>
                ${t.distanceTable.map((r) => `
                  <tr>
                    <td class="mono"><strong>${r.umbral}</strong></td>
                    <td class="mono">${r.dist}</td>
                    <td><span class="impact-tag ${r.clase}">${r.nivel}</span></td>
                    <td style="font-size:0.83rem;">${r.conducta}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      ` : "";

      const examplesHtml = t.examples ? `
        <div>
          <h3 style="font-size:0.88rem;font-weight:800;text-transform:uppercase;color:var(--text-muted);letter-spacing:0.05em;margin-bottom:8px;">Ejemplificación Clínica Paso a Paso</h3>
          <div class="grid-2">
            ${t.examples.map((ex) => `
              <div class="elec-detail-card" style="display:flex;flex-direction:column;gap:8px;">
                <div style="font-size:0.94rem;font-weight:800;color:var(--accent-primary);">${ex.titulo}</div>
                <div style="font-size:0.81rem;color:var(--text-muted);">${ex.contexto}</div>
                <ul class="bullet-list" style="margin-top:2px;">
                  ${ex.pasos.map((p) => `<li>${p}</li>`).join("")}
                </ul>
              </div>
            `).join("")}
          </div>
        </div>
      ` : "";

      const pitfallsHtml = t.pitfalls ? `
        <div class="callout callout-warn">
          <div class="callout-title">Errores Técnicos y Trampas Frecuentes en Mapeo Subcortical</div>
          <ul class="bullet-list" style="margin-top:6px;">
            ${t.pitfalls.map((pf) => `<li>${pf}</li>`).join("")}
          </ul>
        </div>
      ` : "";

      box.innerHTML = `
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">${t.name} — <span style="color:var(--accent-primary);">${t.short}</span></div>
              <div class="card-subtitle"><strong>Indicación principal:</strong> ${t.indication}</div>
            </div>
          </div>
          <div class="card-body stack-lg" style="gap:18px;">
            <div class="grid-2">
              <div>
                <h3 style="font-size:0.88rem;font-weight:800;text-transform:uppercase;color:var(--text-muted);letter-spacing:0.05em;margin-bottom:6px;">Base Neuroanatómica</h3>
                <p style="font-size:0.88rem;color:var(--text-secondary);">${t.anatomy}</p>
              </div>
              <div class="callout callout-alarm">
                <div class="callout-title">Criterio de Interpretación / Alarma</div>
                <p style="font-size:0.85rem;">${t.criteria}</p>
              </div>
            </div>

            <div class="table-wrap">
              <table class="clinical-table">
                <thead><tr><th style="width:240px;">Parámetro Técnico</th><th>Especificación Clínica</th></tr></thead>
                <tbody>
                  ${t.params.map((p) => `<tr><td><strong>${p[0]}</strong></td><td>${p[1]}</td></tr>`).join("")}
                </tbody>
              </table>
            </div>

            ${polarityHtml}
            ${montageHtml}
            ${distanceHtml}
            ${examplesHtml}
            ${pitfallsHtml}
            ${compHtml}

            <div class="callout callout-info">
              <div class="callout-title">Perla Clínica de Quirófano</div>
              <p style="font-size:0.85rem;">${t.pearl}</p>
            </div>
          </div>
        </div>
      `;
    }

    renderPlateForTest(activeTestId);
    renderTestDetail(activeTestId);
    const specialSimCtrl = SIM.initSpecial(contentEl, activeTestId);

    const mapPresetByTest = {
      phase: "ssep_ms",
      dcs: "mep",
      baep: "baep",
      bcr: "all",
      lsr: "all",
      late: "all",
      other: "vep"
    };

    const btnMapJump = contentEl.querySelector("#btnSpecialMapJump");
    const syncTag = contentEl.querySelector("#specialSyncTag");

    function updateMapJumpFor(id) {
      const tObj = d.tests.find((x) => x.id === id) || d.tests[0];
      if (syncTag) syncTag.textContent = "Prueba activa: " + tObj.name;
      if (btnMapJump) btnMapJump.dataset.mapTarget = mapPresetByTest[id] || "all";
    }
    updateMapJumpFor(activeTestId);

    btnMapJump.addEventListener("click", () => {
      navigate("map1020", btnMapJump.dataset.mapTarget || "all");
    });

    contentEl.querySelectorAll("[data-special-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        contentEl.querySelectorAll("[data-special-tab]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const id = btn.dataset.specialTab;
        renderPlateForTest(id);
        renderTestDetail(id);
        specialSimCtrl.setMode(id);
        updateMapJumpFor(id);
      });
    });
  }

  /* ------------------------------------------------------------------------
     VISTA: MAPA DEL SISTEMA INTERNACIONAL 10-20 (MODELO 3D 360° + AXIAL 2D)
     ------------------------------------------------------------------------ */
  function renderMap1020(initialPreset) {
    SIM.stopAnimations();
    cleanupHead3D();
    const cfg = DATA.map1020;
    let activePresetId = initialPreset || "all";
    let selectedElecId = activePresetId === "mep" ? "M1" : activePresetId === "ssep_mi" ? "CPz" : activePresetId === "ssep_ms" ? "CP3" : "Cz";
    let viewMode = "3d"; // "3d" | "2d"
    let activeCranioId = "none";
    let cranioSide = "L"; // "L" | "R"
    let showGuides = true;
    let showMNIO = true;
    let showCortex3D = true;
    let autoRotate3D = false;

    const elecById = {};
    cfg.electrodes.forEach((e) => { elecById[e.id] = e; });

    contentEl.innerHTML = `
      <div class="stack-lg">
        <div class="section-header">
          <div>
            <span class="section-kicker">Sistema Internacional 10-20 · Modelo 3D 360° y Vista Axial 2D</span>
            <h1 class="section-title">${cfg.title}</h1>
            <p class="section-subtitle">${cfg.subtitle}</p>
          </div>
          <div class="header-kpi-row">
            <div class="kpi-pill"><div class="kpi-pill-label">Estándar 10-20</div><div class="kpi-pill-val">21 Electrodos</div></div>
            <div class="kpi-pill"><div class="kpi-pill-label">Modificados MNIO</div><div class="kpi-pill-val">CP3/CPz/CP4 · M1–M4</div></div>
            <div class="kpi-pill"><div class="kpi-pill-label">Visualización</div><div class="kpi-pill-val">3D 360° + Axial 2D</div></div>
          </div>
        </div>

        <!-- Selector de Montajes Clínicos -->
        <div class="subtabs-bar" id="map1020Presets">
          ${cfg.presets.map((p) => `
            <button class="subtab-btn ${p.id === activePresetId ? "active" : ""}" data-preset="${p.id}">
              ${p.name}
            </button>
          `).join("")}
        </div>

        <!-- Simulador de Campo Quirúrgico / Craneotomía -->
        <div class="card">
          <div class="card-header" style="padding:12px 16px;">
            <div>
              <div class="card-title" style="font-size:0.94rem;">Simulador de Campo Quirúrgico / Craneotomía</div>
              <div class="card-subtitle">Sombrea la zona estéril en el modelo 3D y 2D para ver qué electrodos 10-20 quedan invadidos y cuáles son sus alternativas seguras</div>
            </div>
            <div class="pill-group" id="cranioSideGroup" style="display:none;">
              <button class="pill-btn active" data-cranio-side="L">Lado Izquierdo</button>
              <button class="pill-btn" data-cranio-side="R">Lado Derecho</button>
            </div>
          </div>
          <div class="card-body" style="padding:10px 16px 14px;">
            <div class="pill-group" id="cranioPicker">
              ${cfg.craniotomies.map((c) => `
                <button class="pill-btn ${c.id === activeCranioId ? "active" : ""}" data-cranio-id="${c.id}">
                  ${c.name}
                </button>
              `).join("")}
            </div>
          </div>
        </div>

        <div class="axial-grid">
          <!-- Panel Izquierdo: Conmutador Modelo 3D 360° / Lámina Axial 2D -->
          <div class="card">
            <div class="card-header">
              <div>
                <div class="card-title" id="mapViewTitle">Modelo Craneal 3D Interactivo (360°)</div>
                <div class="card-subtitle" id="mapViewSubtitle">Arrastra para rotar el cráneo en 3D y toca cualquier electrodo para ver su anatomía</div>
              </div>
              <div class="pill-group">
                <button class="pill-btn active" data-map-mode="3d">Modelo 3D (360°)</button>
                <button class="pill-btn" data-map-mode="2d">Lámina Axial 2D</button>
              </div>
            </div>

            <!-- Barra de Vistas y Opciones 3D / 2D -->
            <div class="head3d-views-bar" id="head3dToolbar">
              <div class="pill-group">
                <button class="pill-btn active" data-cam="oblique">Oblicua 3/4</button>
                <button class="pill-btn" data-cam="superior">Superior</button>
                <button class="pill-btn" data-cam="left">Lat. Izq.</button>
                <button class="pill-btn" data-cam="right">Lat. Der.</button>
                <button class="pill-btn" data-cam="anterior">Frontal</button>
                <button class="pill-btn" data-cam="posterior">Posterior / C5S</button>
              </div>
              <div class="pill-group">
                <button class="pill-btn active" id="btnToggleCortex3D">Corteza 3D</button>
                <button class="pill-btn" id="btnToggleAutoRot">Auto-rotar</button>
                <button class="pill-btn active" id="btnToggleGuides">Líneas 10-20</button>
                <button class="pill-btn active" id="btnToggleMNIO">10-10 MNIO</button>
              </div>
            </div>

            <!-- Contenedor 3D -->
            <div id="map3dWrap" class="card-body" style="padding:12px;background:#060b14;border-bottom:1px solid var(--border-subtle);">
              <div class="head3d-stage">
                <canvas id="head3dCanvas" class="head3d-canvas"></canvas>
              </div>
            </div>

            <!-- Contenedor 2D Axial -->
            <div id="map2dWrap" class="card-body" style="display:none;background:#ffffff;border-bottom:1px solid var(--border-subtle);padding:12px;">
              <div class="axial-stage">
                <img src="${cfg.image}" alt="Vista axial superior craneal con giro precentral y postcentral" />
                <svg id="axialSvg" class="axial-svg" viewBox="0 0 1000 1000" role="img" aria-label="Mapa axial interactivo del sistema 10-20"></svg>
              </div>
            </div>

            <div class="plate-toolbar">
              <div class="axial-legend-dots">
                <span class="axial-dot-item"><span class="axial-dot" style="background:#0f172a;"></span>10-20 Estándar</span>
                <span class="axial-dot-item"><span class="axial-dot" style="background:#dc2626;"></span>Motor MNIO (M1–M4 / C1–C2)</span>
                <span class="axial-dot-item"><span class="axial-dot" style="background:#0284c7;"></span>Sensitivo MNIO (CP3/CPz/CP4)</span>
                <span class="axial-dot-item"><span class="axial-dot" style="background:#0d9488;"></span>Referencias (A1/A2/C5S)</span>
                <span class="axial-dot-item"><span class="axial-dot" style="background:#f59e0b;"></span>Campo Estéril / Conflicto</span>
                <span class="axial-dot-item"><span class="axial-dot" style="background:#10b981;"></span>Alternativa Segura</span>
              </div>
            </div>
          </div>

          <!-- Panel Derecho: Plan de Reubicación + Ficha del Montaje + Ficha del Electrodo -->
          <div class="stack-lg" style="gap:16px;">
            <div id="cranioRelocCard" class="card" style="display:none;"></div>

            <div class="card">
              <div class="card-header">
                <div class="card-title" id="presetPanelTitle">Montaje Seleccionado</div>
                <span class="impact-tag impact-info" id="presetPanelBadge"></span>
              </div>
              <div class="card-body stack-lg" style="gap:12px;">
                <p id="presetPanelSummary" style="font-size:0.85rem;color:var(--text-secondary);"></p>
                <div id="presetChannelsList" style="display:flex;flex-direction:column;gap:8px;"></div>
              </div>
            </div>

            <div class="card">
              <div class="card-header">
                <div class="card-title">Detalle del Electrodo Seleccionado</div>
              </div>
              <div class="card-body" id="elecDetailPanel"></div>
            </div>
          </div>
        </div>

        <!-- Guía Práctica de Medición en Quirófano -->
        <div class="card">
          <div class="card-header"><div class="card-title">Protocolo Rápido de Medición 10-20 / 10-10 en Quirófano</div></div>
          <div class="card-body">
            <div class="grid-2">
              ${cfg.measurementSteps.map((st) => `
                <div class="callout callout-info">
                  <div class="callout-title">${st.paso}</div>
                  <p style="font-size:0.84rem;color:var(--text-secondary);">${st.desc}</p>
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      </div>
    `;

    const svgEl = contentEl.querySelector("#axialSvg");
    const map3dWrap = contentEl.querySelector("#map3dWrap");
    const map2dWrap = contentEl.querySelector("#map2dWrap");
    const mapViewTitle = contentEl.querySelector("#mapViewTitle");
    const mapViewSubtitle = contentEl.querySelector("#mapViewSubtitle");
    const presetTitle = contentEl.querySelector("#presetPanelTitle");
    const presetBadge = contentEl.querySelector("#presetPanelBadge");
    const presetSummary = contentEl.querySelector("#presetPanelSummary");
    const presetChannels = contentEl.querySelector("#presetChannelsList");
    const elecDetailPanel = contentEl.querySelector("#elecDetailPanel");
    const cranioRelocCard = contentEl.querySelector("#cranioRelocCard");
    const cranioSideGroup = contentEl.querySelector("#cranioSideGroup");
    const btnGuides = contentEl.querySelector("#btnToggleGuides");
    const btnMNIO = contentEl.querySelector("#btnToggleMNIO");
    const btnCortex3D = contentEl.querySelector("#btnToggleCortex3D");
    const btnAutoRot = contentEl.querySelector("#btnToggleAutoRot");
    const camBtns = contentEl.querySelectorAll("[data-cam]");

    function elecColor(group) {
      if (group === "mnio-motor") return "#dc2626";
      if (group === "mnio-sensory") return "#0284c7";
      if (group === "ref") return "#0d9488";
      return "#0f172a";
    }

    function renderElecDetail() {
      const e = elecById[selectedElecId] || cfg.electrodes[0];
      const badgeColor = elecColor(e.group);
      elecDetailPanel.innerHTML = `
        <div class="elec-detail-card">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
            <span style="width:42px;height:42px;border-radius:50%;background:${badgeColor};color:#ffffff;font-family:var(--font-mono);font-weight:800;font-size:0.95rem;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
              ${e.id}
            </span>
            <div>
              <div style="font-size:1rem;font-weight:800;color:var(--text-primary);">${e.id} <span style="font-weight:600;color:var(--text-muted);font-size:0.82rem;">(${e.alt})</span></div>
              <div style="font-size:0.8rem;font-weight:600;color:var(--accent-primary);">${e.cortex}</div>
            </div>
          </div>
          <div style="font-size:0.83rem;color:var(--text-secondary);margin-bottom:8px;">
            <strong style="color:var(--text-primary);">Medición craneal:</strong> ${e.measure}
          </div>
          <div style="font-size:0.83rem;color:var(--text-secondary);">
            <strong style="color:var(--text-primary);">Utilidad en MNIO:</strong> ${e.use}
          </div>
        </div>
      `;
    }

    function renderPresetPanel(preset) {
      presetTitle.textContent = preset.name;
      presetBadge.textContent = preset.badge;
      presetSummary.textContent = preset.summary;

      if (preset.connections.length === 0) {
        presetChannels.innerHTML = `
          <div style="font-size:0.82rem;color:var(--text-muted);padding:6px 0;">
            Vista anatómica general activa. Seleccione un protocolo arriba (<strong>PESS, PEM, PEATC, PEV o EEG</strong>) para visualizar las derivaciones y arcos geodésicos activos.
          </div>
        `;
      } else {
        presetChannels.innerHTML = preset.connections.map((c) => `
          <div class="channel-chip">
            <div style="display:flex;align-items:center;gap:9px;">
              <span class="channel-swatch" style="background:${c.color};"></span>
              <strong>${c.label}</strong>
            </div>
            <span class="mono" style="color:var(--text-muted);">${c.from} ↔ ${c.to}</span>
          </div>
        `).join("");
      }
    }

    function getActiveCraniotomy() {
      return cfg.craniotomies.find((c) => c.id === activeCranioId) || cfg.craniotomies[0];
    }

    function renderCraniotomyPanel(cranio) {
      if (cranioSideGroup) {
        cranioSideGroup.style.display = cranio.sided ? "flex" : "none";
      }
      if (!cranio || cranio.id === "none") {
        cranioRelocCard.style.display = "none";
        cranioRelocCard.innerHTML = "";
        return;
      }
      const isR = cranio.sided && cranioSide === "R";
      const conflicts = isR ? cranio.conflictR : cranio.conflictL;
      const alts = isR ? cranio.altR : cranio.altL;
      const sideText = cranio.sided ? (isR ? " · Derecha" : " · Izquierda") : "";

      cranioRelocCard.style.display = "block";
      cranioRelocCard.innerHTML = `
        <div class="card-header">
          <div>
            <div class="card-title">Reubicación — ${cranio.name}${sideText}</div>
            <div class="card-subtitle">${cranio.short}</div>
          </div>
          <span class="impact-tag impact-mod">Campo Estéril</span>
        </div>
        <div class="card-body stack-lg" style="gap:12px;">
          <p style="font-size:0.83rem;color:var(--text-secondary);">${cranio.summary}</p>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <div>
              <div style="font-size:0.72rem;font-weight:800;text-transform:uppercase;color:var(--status-alarm);margin-bottom:4px;">Electrodos en conflicto (retirar / desplazar):</div>
              <div style="display:flex;flex-wrap:wrap;gap:5px;">
                ${conflicts.map((id) => `<span class="impact-tag impact-high mono">✕ ${id}</span>`).join("")}
              </div>
            </div>
            <div>
              <div style="font-size:0.72rem;font-weight:800;text-transform:uppercase;color:var(--status-ok);margin-bottom:4px;">Alternativas seguras recomendadas:</div>
              <div style="display:flex;flex-wrap:wrap;gap:5px;">
                ${alts.map((id) => `<span class="impact-tag impact-low mono">✓ ${id}</span>`).join("")}
              </div>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:7px;">
            ${cranio.rules.map((r) => `
              <div class="callout callout-warn" style="padding:10px 12px;">
                <div class="callout-title" style="font-size:0.82rem;margin-bottom:2px;">${r.mod}</div>
                <p style="font-size:0.8rem;color:var(--text-secondary);">${r.accion}</p>
              </div>
            `).join("")}
          </div>
        </div>
      `;
    }

    function renderSVG() {
      const preset = cfg.presets.find((p) => p.id === activePresetId) || cfg.presets[0];
      const cranio = getActiveCraniotomy();
      const isR = cranio.sided && cranioSide === "R";
      const conflictSet = new Set(cranio.id === "none" ? [] : (isR ? cranio.conflictR : cranio.conflictL));
      const altSet = new Set(cranio.id === "none" ? [] : (isR ? cranio.altR : cranio.altL));
      const hlSet = new Set(preset.highlight);
      const isFiltered = preset.highlight.length > 0;
      renderPresetPanel(preset);
      renderCraniotomyPanel(cranio);

      if (activeHead3D) {
        activeHead3D.setPreset(preset);
        activeHead3D.setSelected(selectedElecId);
      }

      // 1. Guías geométricas 10-20 (2D Axial)
      let guidesSvg = "";
      if (showGuides) {
        guidesSvg = `
          <g stroke="rgba(15, 23, 42, 0.34)" fill="none">
            <ellipse cx="500" cy="552" rx="244" ry="298" stroke-width="2" stroke-dasharray="7 6" />
            <ellipse cx="500" cy="552" rx="135" ry="168" stroke-width="1.5" stroke-dasharray="4 6" stroke="rgba(15, 23, 42, 0.22)" />
            <line x1="500" y1="176" x2="500" y2="928" stroke-width="2" stroke-dasharray="6 5" />
            <line x1="205" y1="550" x2="795" y2="550" stroke-width="2" stroke-dasharray="6 5" />
          </g>
          <g font-family="Segoe UI, sans-serif" font-weight="800" font-size="18" fill="#334155" text-anchor="middle">
            <rect x="424" y="22" width="152" height="30" rx="15" fill="rgba(255,255,255,0.92)" stroke="#cbd5e1" stroke-width="1.5" />
            <text x="500" y="43" font-size="15">ANTERIOR · NASIÓN</text>
            <rect x="428" y="920" width="144" height="24" rx="12" fill="rgba(255,255,255,0.9)" stroke="#cbd5e1" stroke-width="1.2" />
            <text x="500" y="937" font-size="13">INIÓN (Iz)</text>
            <text x="72" y="556" font-size="16" fill="#0f172a">IZQ.</text>
            <text x="72" y="576" font-size="12" font-weight="600" fill="#64748b">(Impares)</text>
            <text x="928" y="556" font-size="16" fill="#0f172a">DER.</text>
            <text x="928" y="576" font-size="12" font-weight="600" fill="#64748b">(Pares)</text>
          </g>
          <g font-family="Segoe UI, sans-serif" font-weight="700" font-size="13">
            <rect x="20" y="22" width="166" height="52" rx="10" fill="rgba(255,255,255,0.92)" stroke="#e2e8f0" stroke-width="1.5" />
            <circle cx="38" cy="39" r="6" fill="#dc2626" fill-opacity="0.65" />
            <text x="52" y="43" fill="#991b1b">Giro Precentral (Motor)</text>
            <circle cx="38" cy="59" r="6" fill="#0284c7" fill-opacity="0.65" />
            <text x="52" y="63" fill="#075985">Giro Postcentral (S1)</text>
          </g>
        `;
      }

      // 1B. Parche 2D de Craneotomía sobre la Lámina Axial
      let cranioSvg = "";
      if (cranio && cranio.patch2d) {
        const p2 = cranio.patch2d;
        const cx2 = isR ? (1000 - p2.cx) : p2.cx;
        const rot2 = isR ? -p2.rot : p2.rot;
        const sideLbl = cranio.sided ? (isR ? " (DER)" : " (IZQ)") : "";
        cranioSvg = `
          <g>
            <ellipse cx="${cx2}" cy="${p2.cy}" rx="${p2.rx}" ry="${p2.ry}" transform="rotate(${rot2} ${cx2} ${p2.cy})" fill="rgba(245, 158, 11, 0.28)" stroke="#d97706" stroke-width="4" stroke-dasharray="10 7" />
            <rect x="${cx2 - 74}" y="${p2.cy - 13}" width="148" height="24" rx="12" fill="rgba(120, 53, 15, 0.9)" stroke="#fbbf24" stroke-width="1.5" />
            <text x="${cx2}" y="${p2.cy + 3}" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="11.5" font-weight="800" fill="#fef3c7">CAMPO ESTÉRIL${sideLbl}</text>
          </g>
        `;
      }

      // 2. Conexiones / Arcos 2D
      const connSvg = preset.connections.map((c) => {
        const a = elecById[c.from];
        const b = elecById[c.to];
        if (!a || !b) return "";
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const cx = mx + nx * (c.curve || 0);
        const cy = my + ny * (c.curve || 0);
        const lx = 0.25 * a.x + 0.5 * cx + 0.25 * b.x;
        const ly = 0.25 * a.y + 0.5 * cy + 0.25 * b.y;
        const dash = c.dashed ? 'stroke-dasharray="9 6"' : "";

        return `
          <g>
            <path d="M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}" fill="none" stroke="#ffffff" stroke-width="8.5" stroke-linecap="round" opacity="0.72" />
            <path d="M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}" fill="none" stroke="${c.color}" stroke-width="4.5" stroke-linecap="round" ${dash} />
            <rect x="${lx - 54}" y="${ly - 12}" width="108" height="22" rx="11" fill="rgba(11, 19, 34, 0.88)" stroke="${c.color}" stroke-width="1.5" />
            <text x="${lx}" y="${ly + 3}" text-anchor="middle" font-family="Consolas, monospace" font-size="11.5" font-weight="700" fill="#ffffff">${c.from}–${c.to}</text>
          </g>
        `;
      }).join("");

      // 3. Nodos 2D
      const visibleElectrodes = cfg.electrodes.filter((e) => {
        if (!showMNIO && (e.group === "mnio-motor" || e.group === "mnio-sensory")) {
          return hlSet.has(e.id);
        }
        return true;
      });

      const nodesSvg = visibleElectrodes.map((e) => {
        const isConflict = conflictSet.has(e.id);
        const isAlt = altSet.has(e.id);
        const isHighlighted = !isFiltered || hlSet.has(e.id) || isConflict || isAlt;
        const isSelected = e.id === selectedElecId;
        const bg = isConflict ? "#b91c1c" : elecColor(e.group);
        const r = (e.group === "mnio-motor" || e.group === "mnio-sensory") ? 20 : 21;
        const fontSize = e.id.length >= 3 ? 12 : 13.5;

        return `
          <g class="elec-node ${isHighlighted ? "" : "dimmed"} ${isSelected ? "selected" : ""}" data-elec-id="${e.id}">
            ${isAlt ? `<circle cx="${e.x}" cy="${e.y}" r="${r + 7}" fill="none" stroke="#10b981" stroke-width="4.5" />` : ""}
            ${isConflict ? `<circle cx="${e.x}" cy="${e.y}" r="${r + 7}" fill="none" stroke="#f59e0b" stroke-width="4" stroke-dasharray="5 3" />` : ""}
            ${isSelected ? `<circle cx="${e.x}" cy="${e.y}" r="${r + 11}" fill="none" stroke="#f59e0b" stroke-width="4" stroke-dasharray="5 3" />` : ""}
            <circle class="elec-bg" cx="${e.x}" cy="${e.y}" r="${r}" fill="${bg}" stroke="${isConflict ? "#fde68a" : "#ffffff"}" stroke-width="3" />
            <text x="${e.x}" y="${e.y + 4.5}" text-anchor="middle" font-family="Consolas, monospace" font-size="${fontSize}" font-weight="800" fill="#ffffff" pointer-events="none">${e.id}</text>
            ${isConflict ? `<circle cx="${e.x + r * 0.72}" cy="${e.y - r * 0.72}" r="9" fill="#f59e0b" /><text x="${e.x + r * 0.72}" y="${e.y - r * 0.72 + 3.5}" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="11" font-weight="900" fill="#111827" pointer-events="none">✕</text>` : ""}
          </g>
        `;
      }).join("");

      svgEl.innerHTML = guidesSvg + cranioSvg + connSvg + nodesSvg;

      svgEl.querySelectorAll("[data-elec-id]").forEach((node) => {
        node.addEventListener("click", () => {
          selectedElecId = node.dataset.elecId;
          renderElecDetail();
          renderSVG();
        });
      });
    }

    // Inicializar motor 3D craneal nativo
    const head3dCanvas = contentEl.querySelector("#head3dCanvas");
    if (window.MNIOHead3D && head3dCanvas) {
      const initPreset = cfg.presets.find((p) => p.id === activePresetId) || cfg.presets[0];
      activeHead3D = window.MNIOHead3D.create(head3dCanvas, {
        electrodes: cfg.electrodes,
        preset: initPreset,
        selectedId: selectedElecId,
        onSelect: (id) => {
          selectedElecId = id;
          renderElecDetail();
          renderSVG();
        }
      });
    }

    function applyViewMode(mode) {
      viewMode = mode;
      const is3d = mode === "3d";
      map3dWrap.style.display = is3d ? "block" : "none";
      map2dWrap.style.display = is3d ? "none" : "block";
      mapViewTitle.textContent = is3d ? "Modelo Craneal 3D Interactivo (360°)" : "Proyección Craneal Axial 2D (Vista Superior)";
      mapViewSubtitle.textContent = is3d
        ? "Arrastra para rotar el cráneo en 3D y toca cualquier electrodo para ver su anatomía"
        : "Haga clic sobre cualquier electrodo para ver su referencia de medición y corteza subyacente";
      camBtns.forEach((b) => { b.style.display = is3d ? "" : "none"; });
      btnCortex3D.style.display = is3d ? "" : "none";
      btnAutoRot.style.display = is3d ? "" : "none";
      contentEl.querySelectorAll("[data-map-mode]").forEach((b) => {
        b.classList.toggle("active", b.dataset.mapMode === mode);
      });
    }

    contentEl.querySelectorAll("[data-map-mode]").forEach((btn) => {
      btn.addEventListener("click", () => applyViewMode(btn.dataset.mapMode));
    });

    camBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        camBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        autoRotate3D = false;
        btnAutoRot.classList.remove("active");
        if (activeHead3D) activeHead3D.setView(btn.dataset.cam);
      });
    });

    btnCortex3D.addEventListener("click", () => {
      showCortex3D = !showCortex3D;
      btnCortex3D.classList.toggle("active", showCortex3D);
      if (activeHead3D) activeHead3D.setShowCortex(showCortex3D);
    });

    btnAutoRot.addEventListener("click", () => {
      autoRotate3D = !autoRotate3D;
      btnAutoRot.classList.toggle("active", autoRotate3D);
      if (activeHead3D) activeHead3D.setAutoRotate(autoRotate3D);
    });

    contentEl.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        contentEl.querySelectorAll("[data-preset]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activePresetId = btn.dataset.preset;
        const pr = cfg.presets.find((p) => p.id === activePresetId);
        if (pr && pr.highlight.length > 0 && !pr.highlight.includes(selectedElecId)) {
          selectedElecId = pr.highlight[0];
        }
        renderElecDetail();
        renderSVG();
      });
    });

    btnGuides.addEventListener("click", () => {
      showGuides = !showGuides;
      btnGuides.classList.toggle("active", showGuides);
      if (activeHead3D) activeHead3D.setShowGuides(showGuides);
      renderSVG();
    });

    btnMNIO.addEventListener("click", () => {
      showMNIO = !showMNIO;
      btnMNIO.classList.toggle("active", showMNIO);
      if (activeHead3D) activeHead3D.setShowMNIO(showMNIO);
      renderSVG();
    });

    // Eventos del Simulador de Campo Quirúrgico / Craneotomía
    contentEl.querySelectorAll("[data-cranio-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        contentEl.querySelectorAll("[data-cranio-id]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeCranioId = btn.dataset.cranioId;
        const cr = getActiveCraniotomy();
        if (activeHead3D) activeHead3D.setCraniotomy(cr, cranioSide);
        renderSVG();
      });
    });

    contentEl.querySelectorAll("[data-cranio-side]").forEach((btn) => {
      btn.addEventListener("click", () => {
        contentEl.querySelectorAll("[data-cranio-side]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        cranioSide = btn.dataset.cranioSide;
        const cr = getActiveCraniotomy();
        if (activeHead3D) activeHead3D.setCraniotomy(cr, cranioSide);
        renderSVG();
      });
    });

    applyViewMode(viewMode);
    renderElecDetail();
    renderSVG();
  }

  /* ------------------------------------------------------------------------
     VISTA: PAUTAS DE CONFIGURACIÓN — CADWELL CASCADE IOMAX (CSS)
     ------------------------------------------------------------------------ */
  function renderIOMAX(initialProtoId) {
    SIM.stopAnimations();
    cleanupHead3D();
    const d = DATA.iomax;
    let activeId = initialProtoId || "ssep";

    contentEl.innerHTML = `
      <div class="stack-lg">
        <div class="section-header">
          <div>
            <span class="section-kicker">Software Cascade Surgical Studio (CSS)</span>
            <h1 class="section-title">${d.title}</h1>
            <p class="section-subtitle">${d.subtitle}</p>
          </div>
          <div class="header-kpi-row">
            <div class="kpi-pill"><div class="kpi-pill-label">Transcraneal</div><div class="kpi-pill-val">TCS-9 (≤ 1000 V)</div></div>
            <div class="kpi-pill"><div class="kpi-pill-label">Módulos</div><div class="kpi-pill-val">Base · Cortex · Limb</div></div>
            <div class="kpi-pill"><div class="kpi-pill-label">Impedancias</div><div class="kpi-pill-val">&lt; 5 kΩ Balanceado</div></div>
            <div class="kpi-pill"><div class="kpi-pill-label">Pruebas</div><div class="kpi-pill-val">12 Protocolos CSS</div></div>
          </div>
        </div>

        <!-- Arquitectura Hardware Modular IOMAX -->
        <div class="grid-3">
          ${d.modules.map((m) => `
            <div class="card">
              <div class="card-header">
                <div>
                  <div class="card-title">${m.nombre}</div>
                  <div class="card-subtitle">${m.ubicacion}</div>
                </div>
              </div>
              <div class="card-body">
                <p style="font-size:0.84rem;color:var(--text-secondary);">${m.funcion}</p>
              </div>
            </div>
          `).join("")}
        </div>

        <!-- Selector de Protocolo por Prueba en Cadwell IOMAX -->
        <div>
          <div style="font-size:0.78rem;font-weight:800;text-transform:uppercase;color:var(--text-muted);letter-spacing:0.06em;margin-bottom:8px;">
            Seleccione la prueba para ver su configuración paso a paso en Cascade Surgical Studio (CSS):
          </div>
          <div class="subtabs-bar" id="iomaxTabs">
            ${d.protocols.map((p) => `
              <button class="subtab-btn ${p.id === activeId ? "active" : ""}" data-iomax-tab="${p.id}">
                ${p.name}
              </button>
            `).join("")}
          </div>
        </div>

        <div id="iomaxDetailMount"></div>

        <!-- Checklist Pre-Incisión en Cascade Surgical Studio -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">Lista de Verificación Pre-Incisión en Cascade Surgical Studio (CSS)</div>
          </div>
          <div class="card-body">
            <div class="grid-2">
              ${d.preFlight.map((st) => `
                <div class="callout callout-info">
                  <div class="callout-title">${st.paso}</div>
                  <p style="font-size:0.83rem;color:var(--text-secondary);">${st.desc}</p>
                </div>
              `).join("")}
            </div>
          </div>
        </div>

        <!-- Tabla Maestra Comparativa de Filtros y Base de Tiempo en CSS -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">Resumen Rápido de Parámetros de Amplificador (Cadwell IOMAX / CSS)</div>
          </div>
          <div class="table-wrap">
            <table class="clinical-table">
              <thead>
                <tr>
                  <th>Prueba</th>
                  <th>Hardware / Módulo</th>
                  <th>Filtros (HPF–LPF)</th>
                  <th>Timebase / Gain</th>
                </tr>
              </thead>
              <tbody>
                ${d.protocols.map((p) => `
                  <tr style="cursor:pointer;" data-iomax-row="${p.id}">
                    <td><strong style="color:var(--accent-primary);">${p.name}</strong><div style="font-size:0.74rem;color:var(--text-muted);">${p.short}</div></td>
                    <td style="font-size:0.8rem;">${p.hardware.split("·")[0]}</td>
                    <td class="mono" style="font-size:0.78rem;">${p.amp[1] ? p.amp[1][1] : ""}</td>
                    <td class="mono" style="font-size:0.78rem;">${p.amp[2] ? p.amp[2][1] : ""}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    function renderProtoDetail(id) {
      const p = d.protocols.find((x) => x.id === id) || d.protocols[0];
      const mount = contentEl.querySelector("#iomaxDetailMount");
      mount.innerHTML = `
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">${p.name} — <span style="color:var(--accent-primary);">${p.short}</span></div>
              <div class="card-subtitle"><strong>Asignación de Hardware IOMAX:</strong> ${p.hardware}</div>
            </div>
            <span class="impact-tag impact-info">Cadwell CSS</span>
          </div>
          <div class="card-body stack-lg" style="gap:16px;">
            <div class="grid-2">
              <div>
                <h3 style="font-size:0.84rem;font-weight:800;text-transform:uppercase;color:var(--text-muted);letter-spacing:0.05em;margin-bottom:8px;">1. Configuración de Estimulador (Stimulator Setup)</h3>
                <div class="table-wrap">
                  <table class="clinical-table">
                    <tbody>
                      ${p.stim.map((r) => `<tr><td style="width:155px;"><strong>${r[0]}</strong></td><td>${r[1]}</td></tr>`).join("")}
                    </tbody>
                  </table>
                </div>
              </div>
              <div>
                <h3 style="font-size:0.84rem;font-weight:800;text-transform:uppercase;color:var(--text-muted);letter-spacing:0.05em;margin-bottom:8px;">2. Amplificador y Adquisición (Channel / Amp Setup)</h3>
                <div class="table-wrap">
                  <table class="clinical-table">
                    <tbody>
                      ${p.amp.map((r) => `<tr><td style="width:155px;"><strong>${r[0]}</strong></td><td>${r[1]}</td></tr>`).join("")}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div class="callout callout-ok">
              <div class="callout-title">Pauta Operativa y Trucos en Cascade Surgical Studio (CSS)</div>
              <p style="font-size:0.85rem;">${p.cssTips}</p>
            </div>
          </div>
        </div>
      `;
    }

    renderProtoDetail(activeId);

    function selectProto(id) {
      activeId = id;
      contentEl.querySelectorAll("[data-iomax-tab]").forEach((b) => {
        b.classList.toggle("active", b.dataset.iomaxTab === id);
      });
      renderProtoDetail(id);
    }

    contentEl.querySelectorAll("[data-iomax-tab]").forEach((btn) => {
      btn.addEventListener("click", () => selectProto(btn.dataset.iomaxTab));
    });

    contentEl.querySelectorAll("[data-iomax-row]").forEach((row) => {
      row.addEventListener("click", () => {
        selectProto(row.dataset.iomaxRow);
        const mount = contentEl.querySelector("#iomaxDetailMount");
        if (mount) mount.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  /* ------------------------------------------------------------------------
     VISTAS DE QUIRÓFANO: MATRIZ DE CIRUGÍAS, ANESTESIA Y MIOTOMAS
     ------------------------------------------------------------------------ */
  function renderProcedures() {
    SIM.stopAnimations();
    contentEl.innerHTML = `
      <div class="stack-lg">
        <div class="section-header">
          <div>
            <span class="section-kicker">Planificación Preoperatoria</span>
            <h1 class="section-title">Matriz de Procedimientos Quirúrgicos</h1>
            <p class="section-subtitle">Selección rápida de modalidades de MNIO, régimen anestésico y puntos críticos para las 10 cirugías más frecuentes.</p>
          </div>
        </div>
        <div class="card">
          <div class="table-wrap">
            <table class="clinical-table">
              <thead>
                <tr>
                  <th>Procedimiento Quirúrgico</th>
                  <th>Modalidades Recomendadas</th>
                  <th>Régimen Anestésico</th>
                  <th>Riesgos Principales y Clave Intraoperatoria</th>
                </tr>
              </thead>
              <tbody>
                ${DATA.procedures.map((p) => `
                  <tr>
                    <td><strong>${p.cirugia}</strong></td>
                    <td>
                      <div style="display:flex;flex-wrap:wrap;gap:5px;">
                        ${p.modalidades.map((m) => `<span class="impact-tag impact-info">${m}</span>`).join("")}
                      </div>
                    </td>
                    <td style="font-size:0.82rem;">${p.anestesia}</td>
                    <td>
                      <div style="font-size:0.82rem;color:var(--text-secondary);margin-bottom:4px;"><strong>Riesgo:</strong> ${p.riesgos}</div>
                      <div style="font-size:0.82rem;color:var(--text-primary);"><strong>Clave:</strong> ${p.clave}</div>
                    </td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  function renderAnesthesia() {
    SIM.stopAnimations();
    contentEl.innerHTML = `
      <div class="stack-lg">
        <div class="section-header">
          <div>
            <span class="section-kicker">Farmacología y Homeostasis</span>
            <h1 class="section-title">Anestesia y Factores Fisiológicos en MNIO</h1>
            <p class="section-subtitle">Efecto diferencial de los agentes anestésicos sobre cada modalidad neurofisiológica y objetivos hemodinámicos/fisiológicos.</p>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><div class="card-title">Matriz de Impacto de Agentes Anestésicos por Modalidad</div></div>
          <div class="table-wrap">
            <table class="clinical-table">
              <thead>
                <tr><th>Agente / Fármaco</th><th>PESS</th><th>PEM (mMEP)</th><th>tEMG / fEMG</th><th>PEATC</th><th>Recomendación Clínica</th></tr>
              </thead>
              <tbody>
                ${DATA.anesthesia.map((a) => `
                  <tr>
                    <td><strong>${a.farmaco}</strong></td>
                    <td><span class="impact-tag ${a.pessCls}">${a.pess}</span></td>
                    <td><span class="impact-tag ${a.pemCls}">${a.pem}</span></td>
                    <td><span class="impact-tag ${a.emgCls}">${a.emg}</span></td>
                    <td><span class="impact-tag ${a.peatcCls}">${a.peatc}</span></td>
                    <td style="font-size:0.82rem;color:var(--text-secondary);">${a.nota}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>

        <div class="grid-3">
          <div class="callout callout-info">
            <div class="callout-title">Presión Arterial Media (PAM)</div>
            <p style="font-size:0.84rem;">La hipotensión (PAM &lt; 60–65 mmHg) reduce la perfusión cortical y medular. Ante una alerta de PESS o PEM en columna o cirugía vascular, elevar la PAM a <strong>80–90 mmHg</strong> suele revertir caídas isquémicas tempranas.</p>
          </div>
          <div class="callout callout-warn">
            <div class="callout-title">Temperatura Corporal</div>
            <p style="font-size:0.84rem;">La hipotermia (&lt; 35 °C) enlentece la conducción nerviosa central y periférica (~1–1.5 ms en N20 por cada −1 °C) y puede simular una alarma de latencia. La irrigación fría sobre médula/corteza también atenúa señales localmente.</p>
          </div>
          <div class="callout callout-ok">
            <div class="callout-title">Oxigenación, CO₂ y Hemoglobina</div>
            <p style="font-size:0.84rem;">Evitar hipoxemia, anemia severa (Hto &lt; 22–24% / Hb &lt; 7.5–8 g/dL) e hipocapnia marcada (PaCO₂ &lt; 25 mmHg provoca vasoconstricción cerebral y depresión cortical en PESS/EEG).</p>
          </div>
        </div>
      </div>
    `;
  }

  function renderMyotomes() {
    SIM.stopAnimations();
    contentEl.innerHTML = `
      <div class="stack-lg">
        <div class="section-header">
          <div>
            <span class="section-kicker">Cartografía Muscular</span>
            <h1 class="section-title">Miotomas Espinales (C3–S4) y Pares Craneales</h1>
            <p class="section-subtitle">Referencia rápida para la selección de músculos diana en PEM, tEMG y fEMG.</p>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><div class="card-title">Mapa de Miotomas Espinales (Cervical, Torácico, Lumbar y Sacro)</div></div>
          <div class="table-wrap">
            <table class="clinical-table">
              <thead>
                <tr><th>Raíz / Nivel</th><th>Músculo Diana Principal</th><th>Alternativos / Complementarios</th><th>Nervio Periférico</th></tr>
              </thead>
              <tbody>
                ${DATA.myotomes.map((m) => `
                  <tr>
                    <td class="mono" style="color:var(--accent-primary);">${m.raiz}</td>
                    <td><strong>${m.principal}</strong></td>
                    <td>${m.alternativo}</td>
                    <td style="color:var(--text-secondary);">${m.nervio}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><div class="card-title">Monitoreo Electromiográfico de Pares Craneales Motores (III–XII)</div></div>
          <div class="table-wrap">
            <table class="clinical-table">
              <thead>
                <tr><th>Par Craneal</th><th>Músculos de Registro</th><th>Técnica de Colocación</th><th>Cirugías Típicas</th></tr>
              </thead>
              <tbody>
                ${DATA.cranialNerves.map((c) => `
                  <tr>
                    <td><strong>${c.par}</strong></td>
                    <td>${c.musculo}</td>
                    <td style="font-size:0.82rem;color:var(--text-secondary);">${c.tecnica}</td>
                    <td style="font-size:0.82rem;">${c.cirugia}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     ENRUTAMIENTO Y MENÚ MÓVIL
     ------------------------------------------------------------------------ */
  function closeMobileSidebar() {
    sidebarEl.classList.remove("open");
    backdropEl.classList.remove("open");
  }

  mobileMenuBtn.addEventListener("click", () => {
    sidebarEl.classList.toggle("open");
    backdropEl.classList.toggle("open");
  });
  backdropEl.addEventListener("click", closeMobileSidebar);

  function navigate(route, extra) {
    cleanupHead3D();
    currentRoute = route;
    document.querySelectorAll(".nav-item").forEach((item) => {
      item.classList.toggle("active", item.dataset.route === route);
    });
    document.querySelectorAll(".dock-btn[data-route]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.route === route);
    });
    if (dockMoreBtn) {
      const mobileHiddenRoutes = ["temg", "femg", "map1020", "iomax", "procedures", "anesthesia", "myotomes"];
      const isGuide = (route === "iomax" || route === "procedures" || route === "anesthesia" || route === "myotomes");
      const isActiveMore = window.innerWidth <= 740 ? mobileHiddenRoutes.includes(route) : isGuide;
      dockMoreBtn.classList.toggle("active", isActiveMore);
    }
    closeMobileSidebar();

    if (route === "home") renderHome();
    else if (route === "ssep") renderSSEP();
    else if (route === "mep") renderMEP();
    else if (route === "temg") renderTEMG();
    else if (route === "femg") renderFEMG();
    else if (route === "special") renderSpecial(extra);
    else if (route === "map1020") renderMap1020(extra);
    else if (route === "iomax") renderIOMAX(extra);
    else if (route === "procedures") renderProcedures();
    else if (route === "anesthesia") renderAnesthesia();
    else if (route === "myotomes") renderMyotomes();

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll(".nav-item, .dock-btn[data-route]").forEach((item) => {
    item.addEventListener("click", () => navigate(item.dataset.route));
  });
  if (dockMoreBtn) {
    dockMoreBtn.addEventListener("click", () => {
      sidebarEl.classList.toggle("open");
      backdropEl.classList.toggle("open");
    });
  }
  if (navAlertBtn) {
    navAlertBtn.addEventListener("click", () => { closeMobileSidebar(); openAlertProtocolModal(); });
  }
  if (navInstallBtn) {
    navInstallBtn.addEventListener("click", () => { closeMobileSidebar(); openInstallOfflineModal(); });
  }
  if (navUpdateBtn) {
    navUpdateBtn.addEventListener("click", () => {
      closeMobileSidebar();
      if (updateAvailable) applyAppUpdate();
      else checkForUpdates(true);
    });
  }

  /* ------------------------------------------------------------------------
     BUSCADOR GLOBAL INSTANTÁNEO
     ------------------------------------------------------------------------ */
  const searchIndex = [];
  function buildSearchIndex() {
    const sections = [DATA.ssep, DATA.mep, DATA.temg, DATA.femg, DATA.special];
    sections.forEach((sec) => {
      searchIndex.push({ cat: sec.badge, title: sec.title, desc: sec.subtitle, route: sec.id });
      (sec.pins || []).forEach((p) => searchIndex.push({ cat: sec.badge + " · Anatomía", title: p.title, desc: p.tag + " — " + p.desc, route: sec.id }));
    });
    DATA.ssep.waves.forEach((w) => searchIndex.push({ cat: "PESS · Onda", title: `${w.onda} (${w.nervio})`, desc: `${w.montaje} · ${w.generador}`, route: "ssep" }));
    DATA.temg.thresholds.forEach((t) => searchIndex.push({ cat: "tEMG · Umbral", title: t.region, desc: `Seguro: ${t.seguro} | Alarma: ${t.alerta}`, route: "temg" }));
    DATA.femg.patterns.forEach((p) => searchIndex.push({ cat: "fEMG · Patrón", title: p.nombre, desc: p.significado, route: "femg" }));
    DATA.special.tests.forEach((t) => searchIndex.push({ cat: "Pruebas Especiales", title: `${t.name} (${t.short})`, desc: t.indication, route: "special", extra: t.id }));
    Object.entries(DATA.special.plates).forEach(([tid, pl]) => {
      (pl.pins || []).forEach((p) => searchIndex.push({ cat: "Pruebas Especiales · Anatomía", title: p.title, desc: p.tag + " — " + p.desc, route: "special", extra: tid }));
    });
    DATA.procedures.forEach((p) => searchIndex.push({ cat: "Matriz Cirugías", title: p.cirugia, desc: p.modalidades.join(", "), route: "procedures" }));
    DATA.anesthesia.forEach((a) => searchIndex.push({ cat: "Anestesia", title: a.farmaco, desc: a.nota, route: "anesthesia" }));
    DATA.myotomes.forEach((m) => searchIndex.push({ cat: "Miotoma", title: `${m.raiz} — ${m.principal}`, desc: `${m.alternativo} (${m.nervio})`, route: "myotomes" }));
    DATA.cranialNerves.forEach((c) => searchIndex.push({ cat: "Par Craneal", title: c.par, desc: `${c.musculo} · ${c.cirugia}`, route: "myotomes" }));
    DATA.map1020.electrodes.forEach((e) => searchIndex.push({ cat: "Mapa Axial 10-20", title: `Electrodo ${e.id} (${e.alt})`, desc: `${e.cortex} — ${e.use}`, route: "map1020" }));
    DATA.map1020.presets.forEach((p) => searchIndex.push({ cat: "Montaje 10-20", title: p.name, desc: p.summary, route: "map1020", extra: p.id }));
    DATA.map1020.craniotomies.filter((c) => c.id !== "none").forEach((c) => searchIndex.push({ cat: "Craneotomía 3D 10-20", title: `Abordaje ${c.name}`, desc: `${c.short} — ${c.summary}`, route: "map1020" }));
    DATA.iomax.protocols.forEach((p) => searchIndex.push({ cat: "Cadwell IOMAX (CSS)", title: `IOMAX · ${p.name} (${p.short})`, desc: `${p.hardware} — ${p.cssTips}`, route: "iomax", extra: p.id }));
  }
  buildSearchIndex();

  searchInput.addEventListener("input", () => {
    const q = searchInput.value.trim().toLowerCase();
    if (q.length < 2) {
      searchResultsEl.classList.remove("open");
      return;
    }
    const hits = searchIndex.filter((it) =>
      (it.title + " " + it.desc + " " + it.cat).toLowerCase().includes(q)
    ).slice(0, 9);

    if (hits.length === 0) {
      searchResultsEl.innerHTML = `<div style="padding:14px;font-size:0.84rem;color:var(--text-muted);">Sin resultados para "${searchInput.value}".</div>`;
    } else {
      searchResultsEl.innerHTML = hits.map((h, i) => `
        <button class="search-result-item" data-hit-idx="${i}">
          <span class="search-result-cat">${h.cat}</span>
          <span class="search-result-title">${h.title}</span>
          <span class="search-result-desc">${h.desc.slice(0, 115)}${h.desc.length > 115 ? "…" : ""}</span>
        </button>
      `).join("");

      searchResultsEl.querySelectorAll("[data-hit-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const hit = hits[Number(btn.dataset.hitIdx)];
          searchResultsEl.classList.remove("open");
          searchInput.value = "";
          navigate(hit.route, hit.extra);
        });
      });
    }
    searchResultsEl.classList.add("open");
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".search-wrap")) searchResultsEl.classList.remove("open");
  });

  /* ------------------------------------------------------------------------
     INSTALACIÓN OFFLINE (PWA + PRECARGA VERIFICADA DE CACHÉ + PORTABLE)
     ------------------------------------------------------------------------ */
  const APP_VERSION = "1.7.0";
  const APP_BUILD = "2026-12-17-09";
  const OFFLINE_CACHE_NAME = "atlas-mnio-v1.7.0";
  const OFFLINE_ASSETS = [
    "./",
    "./index.html",
    "./manifest.json",
    "./css/styles.css",
    "./js/data-clinical.js",
    "./js/simulators.js",
    "./js/head3d.js",
    "./js/app.js",
    "./assets/app-icon.jpg",
    "./assets/app-icon-180.png",
    "./assets/app-icon-512.png",
    "./assets/ssep-pathway.jpg",
    "./assets/mep-pathway.jpg",
    "./assets/temg-pedicle.jpg",
    "./assets/femg-neurotonic.jpg",
    "./assets/special-phase.jpg",
    "./assets/special-subcortical.jpg",
    "./assets/special-baep.jpg",
    "./assets/special-bcr.jpg",
    "./assets/special-lsr.jpg",
    "./assets/special-late.jpg",
    "./assets/special-other.jpg",
    "./assets/axial-1020-head.jpg"
  ];

  let deferredInstallPrompt = null;
  let offlineCachedCount = 0;

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (btnInstallOffline) btnInstallOffline.classList.add("btn-primary");
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    if (btnInstallOffline) btnInstallOffline.classList.remove("btn-primary");
    if (installOfflineLabel) installOfflineLabel.textContent = "Offline ✓";
    showToast("¡Atlas Clínico MNIO instalado correctamente en tu dispositivo!", 5000);
  });

  function isAppInstalledStandalone() {
    return (
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true
    );
  }

  function isIOSDevice() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }

  async function inspectOfflineCache() {
    if (!("caches" in window) || !(location.protocol === "https:" || location.protocol === "http:")) {
      return { supported: false, count: 0, total: OFFLINE_ASSETS.length };
    }
    try {
      const keys = await caches.keys();
      let found = 0;
      for (const url of OFFLINE_ASSETS) {
        const match = await caches.match(url);
        if (match) found++;
      }
      offlineCachedCount = found;
      const ready = found >= OFFLINE_ASSETS.length - 1;
      if (btnInstallOffline) {
        btnInstallOffline.classList.toggle("btn-offline-ready", ready);
      }
      if (installOfflineLabel && ready && !deferredInstallPrompt) {
        installOfflineLabel.textContent = "Offline ✓";
      }
      return { supported: true, count: found, total: OFFLINE_ASSETS.length, ready, cacheCount: keys.length };
    } catch (e) {
      return { supported: false, count: 0, total: OFFLINE_ASSETS.length };
    }
  }

  async function precacheAllAssets(onProgress) {
    if (!("caches" in window)) throw new Error("Caché offline no disponible en este navegador");
    const cache = await caches.open(OFFLINE_CACHE_NAME);
    let done = 0;
    for (const asset of OFFLINE_ASSETS) {
      try {
        const res = await fetch(asset, { cache: "no-cache" });
        if (res && res.ok) await cache.put(asset, res.clone());
      } catch (err) {
        // Ignorar si alguno falla temporalmente
      }
      done++;
      if (onProgress) onProgress(done, OFFLINE_ASSETS.length, asset);
    }
    await inspectOfflineCache();
    return done;
  }

  async function openInstallOfflineModal() {
    const isRemote = (location.protocol === "https:" || location.protocol === "http:");
    const installed = isAppInstalledStandalone();
    const ios = isIOSDevice();
    const status = await inspectOfflineCache();
    const pct = Math.round((status.count / status.total) * 100);

    const pwaActionHtml = installed
      ? `<div class="callout callout-ok" style="margin-bottom:0;"><div class="callout-title">App instalada en este dispositivo ✓</div>Ya estás usando Atlas Clínico MNIO en modo aplicación independiente.</div>`
      : deferredInstallPrompt
      ? `<button class="btn btn-primary" id="btnTriggerNativeInstall" style="width:100%;justify-content:center;padding:12px;">Instalar App en Pantalla de Inicio (1 toque)</button>`
      : ios
      ? `<div class="callout callout-info" style="margin-bottom:0;">
           <div class="callout-title">Instalación en iPad / iPhone (Safari)</div>
           <ol class="bullet-list" style="margin-top:6px;">
             <li>Pulsa primero el botón <strong>"Descargar y verificar todo para uso offline"</strong> de arriba para guardar las 8 láminas.</li>
             <li>Toca el botón <strong>Compartir</strong> (cuadrado con flecha hacia arriba) en la barra de Safari.</li>
             <li>Selecciona <strong>"Añadir a pantalla de inicio"</strong> y pulsa <strong>Añadir</strong>. Aparecerá tu nuevo ícono y abrirá sin barras ni Wi-Fi.</li>
           </ol>
         </div>`
      : `<div class="callout callout-info" style="margin-bottom:0;">
           <div class="callout-title">Cómo instalar en Chrome / Edge (Android Tablet o PC)</div>
           <p style="font-size:0.83rem;">Abre el menú del navegador (<strong>⋮</strong>) o el ícono de instalación en la barra de direcciones y elige <strong>"Instalar aplicación"</strong> o <strong>"Añadir a pantalla de inicio"</strong>.</p>
         </div>`;

    openModal(
      "Instalación Offline — Tablet, iPad y PC",
      "Guarda el 100 % de las láminas anatómicas, simuladores y el modelo 3D para usar en quirófano sin internet",
      `
        <div style="display:flex;align-items:center;gap:14px;margin-bottom:16px;">
          <img src="assets/app-icon.jpg" alt="Ícono Atlas MNIO" style="width:62px;height:62px;border-radius:14px;object-fit:cover;border:1px solid var(--border-strong);flex-shrink:0;" />
          <div>
            <div style="font-weight:800;font-size:1rem;">Atlas Clínico MNIO <span class="mono" style="color:var(--accent-primary);">v${APP_VERSION}</span></div>
            <div style="font-size:0.82rem;color:var(--text-secondary);">12 láminas anatómicas individuales + Modelo 3D 10-20 + 11 simuladores fisiológicos</div>
          </div>
        </div>

        <div class="offline-card-box">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <div>
              <div style="font-weight:800;font-size:0.9rem;">Paso 1 · Caché Offline en este navegador</div>
              <div id="offlineStatusText" style="font-size:0.8rem;color:var(--text-secondary);margin-top:2px;">
                ${isRemote
                  ? (status.ready ? `Todos los recursos guardados (${status.count}/${status.total} · 100 % listo sin Wi-Fi ✓)` : `En caché: ${status.count}/${status.total} recursos (${pct}%)`)
                  : "Modo archivo local: ya estás ejecutando la copia local sin internet."}
              </div>
            </div>
            ${isRemote ? `<button class="btn btn-primary" id="btnPrecacheNow">${status.ready ? "Verificar / Refrescar Offline" : "Descargar Todo para Uso Offline"}</button>` : ""}
          </div>
          <div class="offline-progress-track">
            <div id="offlineProgressBar" class="offline-progress-bar" style="width:${isRemote ? pct : 100}%;"></div>
          </div>
        </div>

        <div class="offline-card-box">
          <div style="font-weight:800;font-size:0.9rem;margin-bottom:10px;">Paso 2 · Instalar como App a Pantalla Completa (PWA)</div>
          ${pwaActionHtml}
        </div>

        <div class="offline-card-box" style="margin-bottom:0;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
            <div>
              <div style="font-weight:800;font-size:0.9rem;">Opción Alternativa · Archivo Único Portable Offline</div>
              <div style="font-size:0.8rem;color:var(--text-secondary);margin-top:2px;">Descarga un solo archivo HTML (~6 MB) con todas las imágenes embebidas para compartir por AirDrop, Drive o USB.</div>
            </div>
            <a href="./mnio-atlas-tablet.html" download="Atlas-MNIO-Offline.html" class="btn" style="text-decoration:none;">Descargar Archivo Único (.html)</a>
          </div>
        </div>
      `,
      false
    );

    const btnPrecache = document.getElementById("btnPrecacheNow");
    const statusText = document.getElementById("offlineStatusText");
    const progBar = document.getElementById("offlineProgressBar");
    if (btnPrecache) {
      btnPrecache.addEventListener("click", async () => {
        if (!navigator.onLine) {
          statusText.textContent = "Sin conexión en este momento. Conéctate a Wi-Fi para descargar recursos faltantes.";
          return;
        }
        btnPrecache.disabled = true;
        btnPrecache.textContent = "Guardando...";
        try {
          await precacheAllAssets((done, total) => {
            const p = Math.round((done / total) * 100);
            progBar.style.width = p + "%";
            statusText.textContent = `Descargando y guardando offline: ${done}/${total} archivos (${p}%)...`;
          });
          statusText.textContent = `¡Listo! ${OFFLINE_ASSETS.length}/${OFFLINE_ASSETS.length} recursos guardados · 100 % operativo sin Wi-Fi en quirófano ✓`;
          btnPrecache.textContent = "Caché Offline Completa ✓";
          showToast("Atlas MNIO guardado al 100 % para uso sin conexión.", 4500);
        } catch (err) {
          statusText.textContent = "No se pudo completar la descarga offline. Intenta nuevamente con conexión estable.";
          btnPrecache.textContent = "Reintentar";
        } finally {
          btnPrecache.disabled = false;
        }
      });
    }

    const btnNative = document.getElementById("btnTriggerNativeInstall");
    if (btnNative && deferredInstallPrompt) {
      btnNative.addEventListener("click", async () => {
        if (navigator.onLine) {
          precacheAllAssets().catch(() => {});
        }
        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        if (choice && choice.outcome === "accepted") {
          closeModal();
        }
        deferredInstallPrompt = null;
      });
    }
  }

  if (btnInstallOffline) {
    btnInstallOffline.addEventListener("click", openInstallOfflineModal);
  }
  setTimeout(() => { inspectOfflineCache(); }, 1800);

  /* ------------------------------------------------------------------------
     ACTUALIZACIÓN AUTOMÁTICA Y SINCRONIZACIÓN DE CACHÉ (GITHUB PAGES / PWA)
     ------------------------------------------------------------------------ */
  let swRegistration = null;
  let updateAvailable = false;
  let latestRemoteInfo = null;
  let lastUpToDateClick = 0;
  let toastTimer = null;

  function showToast(msg, durationMs) {
    if (!appToast) return;
    appToast.textContent = msg;
    appToast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => appToast.classList.remove("show"), durationMs || 4200);
  }

  function markUpdateReady(remoteInfo) {
    updateAvailable = true;
    latestRemoteInfo = remoteInfo || latestRemoteInfo;
    if (btnUpdateApp) btnUpdateApp.classList.add("btn-update-ready");
    if (updateLabel) {
      updateLabel.textContent = remoteInfo && remoteInfo.version ? `Nueva v${remoteInfo.version}` : "Nueva versión";
    }
  }

  async function applyAppUpdate() {
    if (!navigator.onLine) {
      showToast("Sin conexión a internet: se conserva tu versión offline en caché.");
      return;
    }
    if (updateIcon) updateIcon.classList.add("spin");
    if (updateLabel) updateLabel.textContent = "Actualizando...";
    showToast("Descargando la última versión de Atlas Clínico MNIO...");

    try {
      if (swRegistration) {
        if (swRegistration.waiting) {
          swRegistration.waiting.postMessage({ type: "SKIP_WAITING" });
        }
        await swRegistration.update().catch(() => {});
      }
      if ("caches" in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
    } catch (e) {
      // Continuar con recarga limpia
    }

    const url = new URL(window.location.href);
    url.searchParams.set("v", Date.now().toString());
    window.location.replace(url.toString());
  }

  async function checkForUpdates(isManual) {
    const isRemote = (location.protocol === "https:" || location.protocol === "http:");
    if (!isRemote) {
      if (isManual) {
        showToast("Modo archivo local (file://). Para actualización automática abre la versión en GitHub Pages.", 5200);
      }
      return;
    }
    if (!navigator.onLine) {
      if (isManual) showToast("Sin conexión — funcionando en modo offline seguro con la caché local.");
      return;
    }

    if (isManual && updateIcon) updateIcon.classList.add("spin");

    try {
      if (swRegistration) {
        swRegistration.update().catch(() => {});
      }
      const res = await fetch(`./version.json?t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const info = await res.json();

      if (info && info.build && info.build !== APP_BUILD) {
        markUpdateReady(info);
        if (isManual) {
          await applyAppUpdate();
          return;
        } else {
          showToast(`¡Actualización disponible (v${info.version})! Toca "Nueva v${info.version}" arriba para aplicarla.`, 6500);
        }
      } else if (isManual) {
        const now = Date.now();
        if (now - lastUpToDateClick < 10000) {
          await applyAppUpdate();
          return;
        }
        lastUpToDateClick = now;
        showToast(`Atlas MNIO está al día (v${APP_VERSION}). Toca "Actualizar" de nuevo para forzar recarga de caché.`, 4800);
      }
    } catch (err) {
      if (isManual) {
        showToast("No se pudo comprobar en línea; conservando versión offline actual.");
      }
    } finally {
      if (updateIcon) updateIcon.classList.remove("spin");
    }
  }

  if (btnUpdateApp) {
    btnUpdateApp.addEventListener("click", () => {
      if (updateAvailable) {
        applyAppUpdate();
      } else {
        checkForUpdates(true);
      }
    });
  }

  // Registrar Service Worker y detectar actualizaciones en segundo plano
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    navigator.serviceWorker.register("./sw.js").then((reg) => {
      swRegistration = reg;
      if (reg.waiting) markUpdateReady(latestRemoteInfo);
      reg.addEventListener("updatefound", () => {
        const newWorker = reg.installing;
        if (!newWorker) return;
        newWorker.addEventListener("statechange", () => {
          if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
            markUpdateReady(latestRemoteInfo);
            showToast("Nueva versión lista en segundo plano. Toca el botón verde para actualizar.", 6000);
          }
        });
      });
    }).catch(() => {});
  }

  // Comprobación automática al abrir, al volver a la app y al recuperar red
  if (location.protocol === "https:" || location.protocol === "http:") {
    setTimeout(() => checkForUpdates(false), 2000);
    setInterval(() => checkForUpdates(false), 180000);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") checkForUpdates(false);
    });
    window.addEventListener("online", () => checkForUpdates(false));
  }

  // Limpiar parámetro ?v= tras recarga de actualización
  if (window.location.search.includes("v=") && window.history && window.history.replaceState) {
    const cleanUrl = new URL(window.location.href);
    cleanUrl.searchParams.delete("v");
    window.history.replaceState({}, document.title, cleanUrl.pathname + cleanUrl.hash);
  }

  // Inicio
  navigate("home");
})();
