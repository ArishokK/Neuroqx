/* ==========================================================================
   SIMULADORES FISIOLÓGICOS EN CANVAS — Atlas Clínico MNIO
   Osciloscopios interactivos con rejilla clínica y criterios de alarma en vivo
   ========================================================================== */

window.MNIOSimulators = (function () {
  let activeRafId = null;
  let activeResizeFn = null;

  function stopAnimations() {
    if (activeRafId !== null) {
      cancelAnimationFrame(activeRafId);
      activeRafId = null;
    }
    if (activeResizeFn !== null) {
      window.removeEventListener("resize", activeResizeFn);
      activeResizeFn = null;
    }
  }

  function registerResize(fn) {
    if (activeResizeFn !== null) {
      window.removeEventListener("resize", activeResizeFn);
    }
    activeResizeFn = fn;
    window.addEventListener("resize", activeResizeFn, { passive: true });
  }

  function setupHiDPICanvas(canvas) {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(320, Math.floor(rect.width));
    const h = Math.max(220, Math.floor(rect.height));
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function drawScopeGrid(ctx, w, h, cols, rows, timeLabel, gainLabel) {
    ctx.fillStyle = "#070d17";
    ctx.fillRect(0, 0, w, h);

    // Rejilla secundaria
    ctx.strokeStyle = "rgba(56, 189, 248, 0.10)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 1; i < cols; i++) {
      const x = Math.round((w / cols) * i) + 0.5;
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let j = 1; j < rows; j++) {
      const y = Math.round((h / rows) * j) + 0.5;
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();

    // Eje central sutil
    ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
    ctx.beginPath();
    ctx.moveTo(0, Math.round(h / 2) + 0.5);
    ctx.lineTo(w, Math.round(h / 2) + 0.5);
    ctx.stroke();

    // Etiquetas técnicas de calibración
    ctx.fillStyle = "rgba(148, 163, 184, 0.85)";
    ctx.font = "600 11px Consolas, monospace";
    ctx.fillText(timeLabel, 10, h - 10);
    const gw = ctx.measureText(gainLabel).width;
    ctx.fillText(gainLabel, w - gw - 10, h - 10);
  }

  function gaussian(t, center, width, amp) {
    const z = (t - center) / width;
    return amp * Math.exp(-0.5 * z * z);
  }

  /* ------------------------------------------------------------------------
     1. SIMULADOR PESS (Mediano N20 / Tibial P37)
     ------------------------------------------------------------------------ */
  function initSSEP(container) {
    stopAnimations();
    const canvas = container.querySelector("#ssepCanvas");
    const ampSlider = container.querySelector("#ssepAmpSlider");
    const latSlider = container.querySelector("#ssepLatSlider");
    const ampVal = container.querySelector("#ssepAmpVal");
    const latVal = container.querySelector("#ssepLatVal");
    const metricAmp = container.querySelector("#ssepMetricAmp");
    const metricLat = container.querySelector("#ssepMetricLat");
    const metricStatus = container.querySelector("#ssepStatusBadge");
    const metricInterp = container.querySelector("#ssepInterp");

    let nerve = "median"; // "median" | "tibial"

    function ssepSignal(tMs, ampScale, latShiftPct, isMedian) {
      const shift = 1 + latShiftPct / 100;
      if (isMedian) {
        // Ventana 50 ms: N9 (arriba negativo en convención neurofis.), N13, P14, N20 (up), P25 (down)
        let v = 0;
        v += gaussian(tMs, 9.5 * (1 + latShiftPct / 220), 0.9, -0.32); // N9 periférico (menos afectado)
        v += gaussian(tMs, 13.2 * (1 + latShiftPct / 150), 1.1, -0.28 * Math.max(0.55, ampScale)); // N13
        v += gaussian(tMs, 14.8 * (1 + latShiftPct / 140), 1.0, 0.22 * Math.max(0.55, ampScale));  // P14
        v += gaussian(tMs, 20.0 * shift, 1.45, -1.0 * ampScale); // N20 cortical (upward deflection)
        v += gaussian(tMs, 25.2 * shift, 2.1, 0.85 * ampScale);  // P25
        v += gaussian(tMs, 33.0 * shift, 3.0, -0.30 * ampScale); // N33
        return v;
      } else {
        // Ventana 100 ms: LP/N22, P31, P37 (downward positive), N45 (upward negative)
        let v = 0;
        v += gaussian(tMs, 21.5 * (1 + latShiftPct / 220), 1.8, -0.28); // LP/N22
        v += gaussian(tMs, 31.0 * (1 + latShiftPct / 150), 2.0, 0.26 * Math.max(0.55, ampScale)); // P31
        v += gaussian(tMs, 38.0 * shift, 2.8, 1.0 * ampScale);  // P37 (downward = positivo)
        v += gaussian(tMs, 46.5 * shift, 3.4, -0.82 * ampScale); // N45 (upward = negativo)
        v += gaussian(tMs, 60.0 * shift, 5.0, 0.30 * ampScale);  // P60
        return v;
      }
    }

    function render() {
      const ampPct = Number(ampSlider.value); // % de amplitud remanente (0..100)
      const latPct = Number(latSlider.value); // % de prolongación latencia (0..25)
      ampVal.textContent = ampPct + "%";
      latVal.textContent = "+" + latPct + "%";

      const isMedian = nerve === "median";
      const maxMs = isMedian ? 50 : 100;
      const basePeakMs = isMedian ? 20.0 : 38.0;
      const livePeakMs = (basePeakMs * (1 + latPct / 100)).toFixed(1);
      const ampDrop = 100 - ampPct;

      const { ctx, w, h } = setupHiDPICanvas(canvas);
      drawScopeGrid(
        ctx, w, h, 10, 6,
        isMedian ? "Base: 5 ms/div (50 ms) · Mediano CPc–Fz" : "Base: 10 ms/div (100 ms) · Tibial CPz–Fz",
        "Negativo ↑ · 2 µV/div"
      );

      const midY = h * 0.52;
      const scaleY = h * 0.32;

      // Curva Basal (punteada gris-cian)
      ctx.save();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.55)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      for (let px = 0; px <= w; px += 2) {
        const t = (px / w) * maxMs;
        const y = midY + ssepSignal(t, 1.0, 0, isMedian) * scaleY;
        if (px === 0) ctx.moveTo(px, y);
        else ctx.lineTo(px, y);
      }
      ctx.stroke();
      ctx.restore();

      // Determinar estado de alarma (Regla 50/10)
      const isAlarm = ampDrop >= 50 || latPct >= 10;
      const isWarn = !isAlarm && (ampDrop >= 30 || latPct >= 6);
      const liveColor = isAlarm ? "#f87171" : isWarn ? "#fbbf24" : "#38bdf8";

      // Curva Viva
      ctx.save();
      ctx.strokeStyle = liveColor;
      ctx.lineWidth = 2.6;
      ctx.shadowColor = liveColor;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      for (let px = 0; px <= w; px += 2) {
        const t = (px / w) * maxMs;
        const y = midY + ssepSignal(t, ampPct / 100, latPct, isMedian) * scaleY;
        if (px === 0) ctx.moveTo(px, y);
        else ctx.lineTo(px, y);
      }
      ctx.stroke();
      ctx.restore();

      // Etiquetas de picos anatómicos
      const peakMs = basePeakMs * (1 + latPct / 100);
      const peakX = (peakMs / maxMs) * w;
      const peakY = midY + ssepSignal(peakMs, ampPct / 100, latPct, isMedian) * scaleY;
      ctx.fillStyle = liveColor;
      ctx.font = "700 12px Consolas, monospace";
      ctx.fillText(
        isMedian ? `N20 (${livePeakMs} ms)` : `P37 (${livePeakMs} ms)`,
        Math.min(w - 115, Math.max(8, peakX - 24)),
        isMedian ? Math.max(20, peakY - 12) : Math.min(h - 24, peakY + 20)
      );

      // Etiqueta de onda periférica / subcortical de control
      const ctrlMs = isMedian ? 9.5 : 21.5;
      const ctrlX = (ctrlMs / maxMs) * w;
      ctx.fillStyle = "rgba(148, 163, 184, 0.9)";
      ctx.font = "600 11px Consolas, monospace";
      ctx.fillText(isMedian ? "N9 (Erb)" : "LP (N22)", ctrlX - 18, midY - scaleY * 0.45);

      // Leyenda superior derecha en osciloscopio
      ctx.fillStyle = "rgba(148, 163, 184, 0.85)";
      ctx.fillText("--- Basal", w - 150, 20);
      ctx.fillStyle = liveColor;
      ctx.fillText("━━ Actual", w - 76, 20);

      // Actualizar métricas y semáforo
      metricAmp.textContent = ampDrop === 0 ? "0% (100% basal)" : `-${ampDrop}% (${ampPct}% basal)`;
      metricLat.textContent = `${livePeakMs} ms (+${latPct}%)`;

      metricStatus.className = "status-badge " + (isAlarm ? "status-alarm" : isWarn ? "status-warn" : "status-ok");
      if (isAlarm) {
        metricStatus.textContent = "ALARMA PESS (Criterio 50/10)";
        metricInterp.textContent = "Caída >50% de amplitud y/o retraso >10% de latencia. Repetir adquisición, avisar a cirugía y ejecutar protocolo de alerta (revisar PAM, anestesia, posición y maniobra quirúrgica).";
      } else if (isWarn) {
        metricStatus.textContent = "PRECAUCIÓN (Tendencia)";
        metricInterp.textContent = "Cambio incipiente por debajo del umbral de alarma mayor. Vigilar tendencia en los próximos promedios, verificar estabilidad hemodinámica y plano anestésico.";
      } else {
        metricStatus.textContent = "ESTABLE (Dentro de basal)";
        metricInterp.textContent = "Señal somatosensorial preservada respecto a la línea basal post-posicionamiento.";
      }
    }

    container.querySelectorAll("[data-ssep-nerve]").forEach((btn) => {
      btn.addEventListener("click", () => {
        container.querySelectorAll("[data-ssep-nerve]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        nerve = btn.dataset.ssepNerve;
        render();
      });
    });

    container.querySelectorAll("[data-ssep-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = btn.dataset.ssepPreset;
        if (p === "normal") { ampSlider.value = 100; latSlider.value = 0; }
        if (p === "halogen") { ampSlider.value = 62; latSlider.value = 7; }
        if (p === "ischemia") { ampSlider.value = 38; latSlider.value = 13; }
        if (p === "severe") { ampSlider.value = 12; latSlider.value = 18; }
        render();
      });
    });

    ampSlider.addEventListener("input", render);
    latSlider.addEventListener("input", render);
    registerResize(render);
    render();
  }

  /* ------------------------------------------------------------------------
     2. SIMULADOR PEM (mMEP + ONDA D EPIDURAL)
     ------------------------------------------------------------------------ */
  function initMEP(container) {
    stopAnimations();
    const canvas = container.querySelector("#mepCanvas");
    const statusBadge = container.querySelector("#mepStatusBadge");
    const metricMMep = container.querySelector("#mepMetricM");
    const metricDWave = container.querySelector("#mepMetricD");
    const interpEl = container.querySelector("#mepInterp");

    let scenario = "baseline";

    const scenarios = {
      baseline: {
        mAmp: 1.0, dAmp: 1.0,
        mText: "100% basal (Polifásico robusto)",
        dText: "100% basal (14 µV · 4.2 ms)",
        badgeCls: "status-ok", badgeText: "ESTABLE (mMEP y Onda D íntegros)",
        interp: "Tren de 5 pulsos transcraneales evoca respuesta mMEP reproducible en APB/AH y Onda D epidural estable. Vía corticoespinal preservada."
      },
      transient: {
        mAmp: 0.08, dAmp: 0.78,
        mText: "Caída >90% (Pérdida mMEP)",
        dText: "78% basal (>50% preservada)",
        badgeCls: "status-warn", badgeText: "DÉFICIT TRANSITORIO PROBABLE (Onda D > 50%)",
        interp: "Escenario clásico en tumor intramedular (criterio Sala/Deletis): pérdida de mMEP con Onda D >50%. Suele traducir disfunción transitoria de interneuronas/asta anterior con recuperación motora postoperatoria."
      },
      critical: {
        mAmp: 0.02, dAmp: 0.34,
        mText: "Ausente (0% basal)",
        dText: "34% basal (Caída > 50% — ALARMA)",
        badgeCls: "status-alarm", badgeText: "ALARMA CRÍTICA MOTORA (Alto riesgo permanente)",
        interp: "Pérdida de mMEP acompañada de caída >50% de Onda D: alto riesgo de lesión axonal irreversible del tracto corticoespinal. Detener maniobra/resección, elevar PAM >85 mmHg e irrigar con salino tibio."
      },
      anesthesia: {
        mAmp: 0.25, dAmp: 0.96,
        mText: "Atenuado 75% bilateral",
        dText: "96% basal (Insensible a anestesia)",
        badgeCls: "status-warn", badgeText: "EFECTO ANESTÉSICO / BNM (Descartar causa sistémica)",
        interp: "La Onda D es resistente a halogenados y bloqueadores neuromusculares, mientras que el mMEP se deprime marcadamente. Verificar TOF 4/4, bolos de propofol y concentración de sevoflurano."
      }
    };

    function render() {
      const s = scenarios[scenario];
      const { ctx, w, h } = setupHiDPICanvas(canvas);
      drawScopeGrid(ctx, w, h, 10, 6, "Canal 1: mMEP (10 ms/div · 100 ms) | Canal 2: Onda D (2 ms/div · 20 ms)", "TIVA · Tren 5p / 250 Hz");

      // Separador entre canal mMEP y canal Onda D
      const splitY = Math.round(h * 0.56);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, splitY + 0.5);
      ctx.lineTo(w, splitY + 0.5);
      ctx.stroke();

      // --- CANAL 1: mMEP (0..100 ms) ---
      const y1 = h * 0.29;
      ctx.fillStyle = "#94a3b8";
      ctx.font = "700 11px Consolas, monospace";
      ctx.fillText("CH1 · mMEP Muscular (Tibial Ant. / Abductor Hallux)", 12, 18);

      // Artefacto de tren de 5 pulsos (2..14 ms)
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let p = 0; p < 5; p++) {
        const px = ((3 + p * 3.0) / 100) * w;
        ctx.moveTo(px, y1 - 16);
        ctx.lineTo(px, y1 + 16);
      }
      ctx.stroke();
      ctx.fillStyle = "#fbbf24";
      ctx.font = "600 10px Consolas, monospace";
      ctx.fillText("Tren 5p", (3 / 100) * w, y1 - 21);

      // Basal mMEP punteado
      const mColor = s.mAmp < 0.2 ? "#f87171" : s.mAmp < 0.5 ? "#fbbf24" : "#34d399";
      function mWave(tMs, amp) {
        if (tMs < 24 || tMs > 62) return 0;
        const env = Math.exp(-Math.pow((tMs - 39) / 8.5, 2));
        return amp * env * (Math.sin((tMs - 28) * 0.92) + 0.45 * Math.sin((tMs - 30) * 1.9));
      }

      ctx.save();
      ctx.strokeStyle = "rgba(148,163,184,0.45)";
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let px = 0; px <= w; px += 2) {
        const t = (px / w) * 100;
        const y = y1 + mWave(t, 1.0) * (h * 0.16);
        if (px === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
      }
      ctx.stroke();
      ctx.restore();

      // Vivo mMEP
      ctx.save();
      ctx.strokeStyle = mColor;
      ctx.lineWidth = 2.4;
      ctx.shadowColor = mColor;
      ctx.shadowBlur = 7;
      ctx.beginPath();
      for (let px = 0; px <= w; px += 2) {
        const t = (px / w) * 100;
        const y = y1 + mWave(t, s.mAmp) * (h * 0.16);
        if (px === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
      }
      ctx.stroke();
      ctx.restore();

      // --- CANAL 2: ONDA D EPIDURAL (0..20 ms) ---
      const y2 = h * 0.77;
      ctx.fillStyle = "#94a3b8";
      ctx.font = "700 11px Consolas, monospace";
      ctx.fillText("CH2 · Onda D Epidural (Pulso único · Catéter dorsal caudal)", 12, splitY + 17);

      const dColor = s.dAmp < 0.5 ? "#f87171" : "#38bdf8";
      function dWave(tMs, amp) {
        let v = 0;
        v += gaussian(tMs, 4.4, 0.55, -1.0 * amp); // Pico D negativo agudo
        v += gaussian(tMs, 5.8, 0.85, 0.55 * amp); // Repolarización
        return v;
      }

      // Basal Onda D
      ctx.save();
      ctx.strokeStyle = "rgba(148,163,184,0.45)";
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let px = 0; px <= w; px += 2) {
        const t = (px / w) * 20;
        const y = y2 + dWave(t, 1.0) * (h * 0.14);
        if (px === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
      }
      ctx.stroke();
      ctx.restore();

      // Viva Onda D
      ctx.save();
      ctx.strokeStyle = dColor;
      ctx.lineWidth = 2.5;
      ctx.shadowColor = dColor;
      ctx.shadowBlur = 7;
      ctx.beginPath();
      for (let px = 0; px <= w; px += 2) {
        const t = (px / w) * 20;
        const y = y2 + dWave(t, s.dAmp) * (h * 0.14);
        if (px === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
      }
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = dColor;
      ctx.font = "700 11px Consolas, monospace";
      ctx.fillText(`Onda D (${Math.round(s.dAmp * 100)}%)`, (4.4 / 20) * w + 12, y2 - 14);

      // Métricas
      metricMMep.textContent = s.mText;
      metricDWave.textContent = s.dText;
      statusBadge.className = "status-badge " + s.badgeCls;
      statusBadge.textContent = s.badgeText;
      interpEl.textContent = s.interp;
    }

    container.querySelectorAll("[data-mep-scenario]").forEach((btn) => {
      btn.addEventListener("click", () => {
        container.querySelectorAll("[data-mep-scenario]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        scenario = btn.dataset.mepScenario;
        render();
      });
    });

    registerResize(render);
    render();
  }

  /* ------------------------------------------------------------------------
     3. EVALUADOR Y OSCILOSCOPIO tEMG (Umbrales en mA)
     ------------------------------------------------------------------------ */
  function initTEMG(container) {
    stopAnimations();
    const canvas = container.querySelector("#temgCanvas");
    const maSlider = container.querySelector("#temgMaSlider");
    const maVal = container.querySelector("#temgMaVal");
    const statusBadge = container.querySelector("#temgStatusBadge");
    const riskEl = container.querySelector("#temgRisk");
    const actionEl = container.querySelector("#temgAction");

    let region = "lumbar";

    function evaluate(reg, ma) {
      if (reg === "lumbar") {
        if (ma >= 11) return { cls: "status-ok", label: "ALTA PROB. CORTICAL ÍNTEGRA", risk: "Muy bajo riesgo de brecha medial", action: "Tornillo pedicular lumbar eléctricamente aislado (>10–12 mA). Confirmar TOF 4/4 y flujo real de corriente.", cmapAmp: 0.18 };
        if (ma >= 6) return { cls: "status-warn", label: "ZONA GRIS (6–10 mA)", risk: "Posible adelgazamiento o microbrecha", action: "Palpar trayecto pedicular con palpador de bola, verificar en fluoroscopia/navegación y descartar hueso osteoporótico.", cmapAmp: 0.55 };
        return { cls: "status-alarm", label: "ALERTA DE BRECHA MEDIAL (< 6 mA)", risk: ma < 4 ? "Contacto directo probable con raíz (<4 mA)" : "Alta probabilidad de brecha cortical medial/inferior", action: "Retirar y revisar el trayecto pedicular; reorientar tornillo más lateral y repetir prueba tEMG antes de fijar barra.", cmapAmp: 1.0 };
      }
      if (reg === "thoracic") {
        if (ma >= 8) return { cls: "status-ok", label: "PROBABLE PEDÍCULO ÍNTEGRO", risk: "Bajo riesgo de brecha medial torácica", action: "Umbral adecuado en columna torácica (>6–8 mA). Correlacionar siempre con palpación e imagen.", cmapAmp: 0.18 };
        if (ma >= 6) return { cls: "status-warn", label: "ZONA DE PRECAUCIÓN (6–7 mA)", risk: "Proximidad relativa al canal espinal", action: "Inspeccionar pared medial torácica; en T2–T6 vigilar además PESS/PEM por proximidad directa a la médula.", cmapAmp: 0.55 };
        return { cls: "status-alarm", label: "SOSPECHA BRECHA TORÁCICA (< 6 mA)", risk: "Alto riesgo de invasión de canal / raíz intercostal", action: "Reevaluar trayectoria de tornillo torácico; considerar estimulación en tren si sospecha proximidad medular directa.", cmapAmp: 1.0 };
      }
      if (reg === "xlif") {
        if (ma >= 10) return { cls: "status-ok", label: "DISTANCIA SEGURA AL PLEXO (> 10 mA)", risk: "Plexo lumbar / nervio femoral alejados", action: "Corredor transpsoas seguro para avanzar dilatadores y retractor lateral.", cmapAmp: 0.15 };
        if (ma >= 5) return { cls: "status-warn", label: "PROXIMIDAD AL PLEXO (5–10 mA)", risk: "Nervio femoral / raíz L4 cercanos", action: "Extremar precaución, verificar dirección con sonda direccional y evitar apertura brusca del retractor hacia posterior.", cmapAmp: 0.6 };
        return { cls: "status-alarm", label: "CONTACTO / PELIGRO PLEXO LUMBAR (< 5 mA)", risk: "Riesgo severo de lesión del nervio femoral / L4", action: "NO dilatar ni abrir valvas en esta posición. Reposicionar el dilatador más anterior y repetir barrido direccional.", cmapAmp: 1.0 };
      }
      // Facial VII
      if (ma <= 0.2) return { cls: "status-ok", label: "EXCELENTE INTEGRIDAD DEL VII PAR", risk: "Umbral proximal normal (≤ 0.2 mA)", action: "Baja intensidad evoca CMAP facial robusto: excelente pronóstico funcional postoperatorio (House-Brackmann I–II).", cmapAmp: 1.0 };
      if (ma <= 0.5) return { cls: "status-warn", label: "NEUROPRAXIA LEVE / MODERADA", risk: "Elevación moderada de umbral (0.3–0.5 mA)", action: "Confirmar relación proximal/distal; evitar tracción adicional y mantener irrigación tibia.", cmapAmp: 0.55 };
      return { cls: "status-alarm", label: "COMPROMISO DEL NERVIO FACIAL (> 0.5 mA)", risk: "Umbral proximal elevado o daño axonal", action: "Reevaluar integridad anatómica proximal al tumor y vigilar si existieron Trenes A acumulados en fEMG.", cmapAmp: 0.22 };
    }

    function render() {
      const isFacial = region === "facial";
      const ma = Number(maSlider.value);
      maVal.textContent = isFacial ? ma.toFixed(2) + " mA" : ma.toFixed(1) + " mA";
      const res = evaluate(region, ma);

      const { ctx, w, h } = setupHiDPICanvas(canvas);
      drawScopeGrid(
        ctx, w, h, 10, 6,
        isFacial ? "Base: 2 ms/div (20 ms) · Sonda Monopolar VII Par" : "Base: 5 ms/div (50 ms) · Estímulo Catódico 200 µs",
        `Umbral medido: ${maVal.textContent}`
      );

      const midY = h * 0.52;
      const color = res.cls === "status-alarm" ? "#f87171" : res.cls === "status-warn" ? "#fbbf24" : "#34d399";

      // Artefacto de estímulo en t = 2 ms
      const stimX = w * 0.08;
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(stimX, midY - 40);
      ctx.lineTo(stimX, midY + 40);
      ctx.stroke();
      ctx.fillStyle = "#38bdf8";
      ctx.font = "600 10px Consolas, monospace";
      ctx.fillText("Estímulo", stimX - 18, midY - 46);

      // CMAP bifásico desencadenado
      const latCenter = isFacial ? 0.38 : 0.42;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.8;
      ctx.shadowColor = color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      for (let px = 0; px <= w; px += 2) {
        const u = px / w;
        let val = 0;
        if (u > 0.1) {
          val += gaussian(u, latCenter, 0.032, -1.0 * res.cmapAmp);
          val += gaussian(u, latCenter + 0.055, 0.042, 0.85 * res.cmapAmp);
          val += gaussian(u, latCenter + 0.11, 0.05, -0.20 * res.cmapAmp);
        }
        const y = midY + val * (h * 0.34);
        if (px === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
      }
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = color;
      ctx.font = "700 12px Consolas, monospace";
      ctx.fillText(
        res.cmapAmp > 0.3 ? "CMAP Evocado (Miotoma)" : "Sin CMAP a baja intensidad",
        w * latCenter - 35,
        midY - h * 0.34 - 8
      );

      statusBadge.className = "status-badge " + res.cls;
      statusBadge.textContent = res.label;
      riskEl.textContent = res.risk;
      actionEl.textContent = res.action;
    }

    container.querySelectorAll("[data-temg-region]").forEach((btn) => {
      btn.addEventListener("click", () => {
        container.querySelectorAll("[data-temg-region]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        region = btn.dataset.temgRegion;
        if (region === "facial") {
          maSlider.min = "0.05"; maSlider.max = "1.20"; maSlider.step = "0.05"; maSlider.value = "0.10";
        } else {
          maSlider.min = "1"; maSlider.max = "20"; maSlider.step = "0.5";
          maSlider.value = region === "lumbar" ? "12" : region === "thoracic" ? "8" : "11";
        }
        render();
      });
    });

    maSlider.addEventListener("input", render);
    registerResize(render);
    render();
  }

  /* ------------------------------------------------------------------------
     4. MONITOR EMG LIBRE EN TIEMPO REAL (3 CANALES ANIMADOS)
     ------------------------------------------------------------------------ */
  function initFEMG(container) {
    stopAnimations();
    const canvas = container.querySelector("#femgCanvas");
    const badge = container.querySelector("#femgStatusBadge");
    const metricPattern = container.querySelector("#femgMetricPattern");
    const metricTrain = container.querySelector("#femgMetricTrain");
    const interp = container.querySelector("#femgInterp");

    let mode = "silent";
    let tPhase = 0;
    let trainSeconds = 0;
    let lastTs = performance.now();

    const bufferLen = 360;
    const ch1 = new Float32Array(bufferLen);
    const ch2 = new Float32Array(bufferLen);
    const ch3 = new Float32Array(bufferLen);

    const modes = {
      silent: {
        cls: "status-ok", badge: "LÍNEA BASAL SILENTE", pattern: "Reposo (<20 µV)",
        interp: "Actividad basal silente sin irritación radicular ni de pares craneales. Recordar: verificar TOF 4/4 para asegurar que el silencio no se deba a bloqueo neuromuscular."
      },
      phasic: {
        cls: "status-ok", badge: "BROTES FÁSICOS (Aviso de proximidad)", pattern: "Descargas breves <400 ms",
        interp: "Actividad fásica sincrónica con manipulación suave o contacto de instrumentos sobre la raíz / VII par. Comunicar proximidad al cirujano; habitualmente benigna y reversible."
      },
      tonic: {
        cls: "status-warn", badge: "DESCARGA NEUROTÓNICA SOSTENIDA", pattern: "Actividad tónica continua (>2 s)",
        interp: "Irritación sostenida por tracción de retractor, compresión o calor del cauterio. Avisar inmediatamente al cirujano para liberar tracción e irrigar con solución salina tibia."
      },
      atrain: {
        cls: "status-alarm", badge: "TRENES A DE ROMSTÖCK (Crítico VII Par)", pattern: "Sinusoidal 120–180 Hz · Súbito",
        interp: "Patrón sinusoidal de alta frecuencia altamente específico de lesión del nervio facial en cirugía de ángulo pontocerebeloso. Un Train Time acumulado > 10 s predice paresia facial."
      },
      artifact: {
        cls: "status-warn", badge: "ARTEFACTO TÉCNICO (Electrocauterio / 60 Hz)", pattern: "Saturación sincrónica multicanal",
        interp: "Interferencia sincrónica e idéntica en todos los canales musculares. No representa irritación axonal; verificar caja de silencio de cauterio, electrodo de tierra y trenzado de cables."
      }
    };

    function updateMeta() {
      const m = modes[mode];
      badge.className = "status-badge " + m.cls;
      badge.textContent = m.badge;
      metricPattern.textContent = m.pattern;
      interp.textContent = m.interp;
    }

    function step(now) {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      tPhase += dt;

      if (mode === "atrain") {
        trainSeconds += dt;
      }
      metricTrain.textContent = trainSeconds.toFixed(1) + " s" + (trainSeconds >= 10 ? " (ALTO RIESGO >10s)" : "");

      // Desplazar buffers 3 muestras por frame
      for (let k = 0; k < 3; k++) {
        ch1.copyWithin(0, 1);
        ch2.copyWithin(0, 1);
        ch3.copyWithin(0, 1);

        const noise1 = (Math.random() - 0.5) * 0.08;
        const noise2 = (Math.random() - 0.5) * 0.08;
        const noise3 = (Math.random() - 0.5) * 0.08;

        let s1 = noise1, s2 = noise2, s3 = noise3;
        const idx = tPhase * 60 + k * 0.35;

        if (mode === "phasic") {
          const burstWindow = (tPhase % 2.4) < 0.25;
          if (burstWindow) {
            s2 += (Math.random() - 0.5) * 1.35;
            s1 += (Math.random() - 0.5) * 0.35;
          }
        } else if (mode === "tonic") {
          s2 += (Math.random() - 0.5) * 1.45 * (0.7 + 0.3 * Math.sin(idx * 0.4));
          s3 += (Math.random() - 0.5) * 0.75;
        } else if (mode === "atrain") {
          const gate = (tPhase % 2.2) < 1.55;
          if (gate) {
            s1 += Math.sin(idx * 2.35) * 0.92 + (Math.random() - 0.5) * 0.14;
            s2 += Math.sin(idx * 2.35 + 0.6) * 0.72;
          }
        } else if (mode === "artifact") {
          const hum = Math.sin(idx * 1.2) * 0.95 + (Math.random() - 0.5) * 0.55;
          s1 = hum; s2 = hum; s3 = hum;
        }

        ch1[bufferLen - 1] = s1;
        ch2[bufferLen - 1] = s2;
        ch3[bufferLen - 1] = s3;
      }

      const { ctx, w, h } = setupHiDPICanvas(canvas);
      drawScopeGrid(ctx, w, h, 10, 6, "Barrido continuo en tiempo real · 100 µV/div · Filtros 30–3000 Hz", "Audio Quirófano: ACTIVO");

      const channels = [
        { data: ch1, y: h * 0.20, label: "CH1 · Orbicular Ojos / L4 (Vasto Med.)", color: "#38bdf8" },
        { data: ch2, y: h * 0.50, label: "CH2 · Orbicular Labios / L5 (Tibial Ant.)", color: mode === "atrain" ? "#f87171" : mode === "tonic" ? "#fbbf24" : "#34d399" },
        { data: ch3, y: h * 0.80, label: "CH3 · Mentoniano / S1 (Gastrocnemio)", color: "#a78bfa" }
      ];

      const ampPx = h * 0.125;
      channels.forEach((ch) => {
        ctx.fillStyle = "rgba(148, 163, 184, 0.9)";
        ctx.font = "700 11px Consolas, monospace";
        ctx.fillText(ch.label, 12, ch.y - ampPx + 4);

        ctx.save();
        ctx.strokeStyle = ch.color;
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        for (let i = 0; i < bufferLen; i++) {
          const px = (i / (bufferLen - 1)) * w;
          const py = ch.y + ch.data[i] * ampPx;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      });

      activeRafId = requestAnimationFrame(step);
    }

    container.querySelectorAll("[data-femg-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        container.querySelectorAll("[data-femg-mode]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        mode = btn.dataset.femgMode;
        if (mode !== "atrain") trainSeconds = 0;
        updateMeta();
      });
    });

    updateMeta();
    activeRafId = requestAnimationFrame(step);
  }

  /* ------------------------------------------------------------------------
     5. SIMULADOR DE PRUEBAS ESPECIALES (7/7 Sincronizado con cada prueba)
     ------------------------------------------------------------------------ */
  function initSpecial(container, initialMode) {
    stopAnimations();
    const canvas = container.querySelector("#specialCanvas");
    const ctrlWrap = container.querySelector("#specialScopeCtrl");
    const statusBadge = container.querySelector("#specialStatusBadge");
    const interp = container.querySelector("#specialInterp");
    const titleEl = container.querySelector("#specialScopeTitle");
    const subtitleEl = container.querySelector("#specialScopeSubtitle");

    let activeSim = initialMode || "phase"; // "phase" | "dcs" | "baep" | "bcr" | "lsr" | "late" | "other"
    let baepDelay = 0.0; // ms
    let lsrStage = "pre"; // "pre" | "csf" | "post"
    let lateType = "hreflex"; // "hreflex" | "fwave"
    let hStimMa = 11; // 2..32 mA
    let lateImpaired = false;
    let dcsMa = 7; // 1..15 mA (1 mA ≈ 1 mm en cátodo)
    let dcsPolarity = "cathode"; // "cathode" | "anode"
    let dcsIschemia = false; // Caída dcMEP >50% por arteria perforante
    let dcsAfterdischarge = false;
    let bcrState = "baseline"; // "baseline" | "halogen" | "alarm"
    let otherSub = "vep"; // "vep" | "eeg" | "fourth"
    let vepState = "baseline"; // "baseline" | "optic" | "goggles"
    let eegClamped = false;
    let fourthSite = "vii"; // "vii" | "x" | "xii"

    function renderPhase() {
      const { ctx, w, h } = setupHiDPICanvas(canvas);
      drawScopeGrid(ctx, w, h, 10, 6, "Tira Subdural 6 Contactos · Estímulo Mediano Contralateral (50 ms)", "Negativo ↑");

      const contacts = [
        { name: "C1 (Frontal / Precentral)", pol: +0.55, color: "#f87171" },
        { name: "C2 (Giro Precentral - Motor)", pol: +0.92, color: "#f87171" },
        { name: "C3 (Borde Anterior Surco · P20)", pol: +1.05, color: "#fbbf24" },
        { name: "C4 (Borde Posterior Surco · N20)", pol: -1.10, color: "#38bdf8" },
        { name: "C5 (Giro Postcentral - S1)", pol: -0.82, color: "#38bdf8" },
        { name: "C6 (Parietal Posterior)", pol: -0.45, color: "#38bdf8" }
      ];

      const rowH = h / 6.6;
      contacts.forEach((c, i) => {
        const cy = 26 + i * rowH;
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "600 10.5px Consolas, monospace";
        ctx.fillText(c.name, 10, cy - 8);

        ctx.strokeStyle = c.color;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        for (let px = 0; px <= w; px += 2) {
          const t = (px / w) * 50;
          const v = gaussian(t, 20.2, 1.8, c.pol) - gaussian(t, 27.0, 2.8, c.pol * 0.45);
          const py = cy + v * 15;
          if (px === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
      });

      // Línea divisoria del Surco Central entre C3 y C4
      const sulcusY = 26 + 2.5 * rowH;
      ctx.save();
      ctx.strokeStyle = "#34d399";
      ctx.setLineDash([6, 4]);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, sulcusY);
      ctx.lineTo(w, sulcusY);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = "#34d399";
      ctx.font = "800 11px Consolas, monospace";
      ctx.fillText("◀ SURCO CENTRAL (INVERSIÓN DE FASE P20 / N20) ▶", w * 0.42, sulcusY - 5);

      statusBadge.className = "status-badge status-ok";
      statusBadge.textContent = "SURCO CENTRAL LOCALIZADO (C3–C4)";
      interp.textContent = "Inversión clara de polaridad a 20 ms: P20 (hacia abajo) en C3 identifica la corteza motora precentral; N20 (hacia arriba) en C4 identifica la corteza somatosensorial postcentral.";
    }

    function renderBAEP() {
      const { ctx, w, h } = setupHiDPICanvas(canvas);
      drawScopeGrid(ctx, w, h, 10, 6, "PEATC / BAEP · Base 1 ms/div (10 ms) · Clicks 95 dB nHL", "A1–Cz · Positivo ↑");

      const midY = h * 0.56;
      const ampScale = Math.max(0.28, 1 - baepDelay * 0.34);

      function baepWave(tMs, delayV, ampV) {
        let v = 0;
        v += gaussian(tMs, 1.6, 0.22, -0.58);
        v += gaussian(tMs, 2.7, 0.24, -0.34);
        v += gaussian(tMs, 3.8 + delayV * 0.45, 0.26, -0.68 * Math.max(0.55, ampV));
        v += gaussian(tMs, 4.9 + delayV * 0.78, 0.26, -0.52 * ampV);
        v += gaussian(tMs, 5.7 + delayV, 0.30, -1.05 * ampV);
        v += gaussian(tMs, 6.4 + delayV, 0.40, 0.65 * ampV);
        return v;
      }

      // Basal
      ctx.save();
      ctx.strokeStyle = "rgba(148,163,184,0.5)";
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let px = 0; px <= w; px += 2) {
        const t = (px / w) * 10;
        const y = midY + baepWave(t, 0, 1.0) * (h * 0.34);
        if (px === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
      }
      ctx.stroke();
      ctx.restore();

      const isAlarm = baepDelay >= 1.0 || ampScale <= 0.5;
      const isWarn = !isAlarm && baepDelay >= 0.5;
      const color = isAlarm ? "#f87171" : isWarn ? "#fbbf24" : "#38bdf8";

      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.6;
      ctx.shadowColor = color;
      ctx.shadowBlur = 7;
      ctx.beginPath();
      for (let px = 0; px <= w; px += 2) {
        const t = (px / w) * 10;
        const y = midY + baepWave(t, baepDelay, ampScale) * (h * 0.34);
        if (px === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
      }
      ctx.stroke();
      ctx.restore();

      // Etiquetas de ondas I, III, V
      const marks = [
        { lbl: "I", t: 1.6, y: midY - h * 0.24 },
        { lbl: "III", t: 3.8 + baepDelay * 0.45, y: midY - h * 0.28 },
        { lbl: `V (${(5.7 + baepDelay).toFixed(1)} ms)`, t: 5.7 + baepDelay, y: midY - h * 0.38 * ampScale - 12 }
      ];
      ctx.fillStyle = color;
      ctx.font = "700 12px Consolas, monospace";
      marks.forEach((m) => ctx.fillText(m.lbl, (m.t / 10) * w - 6, Math.max(20, m.y)));

      statusBadge.className = "status-badge " + (isAlarm ? "status-alarm" : isWarn ? "status-warn" : "status-ok");
      statusBadge.textContent = isAlarm
        ? `ALARMA PEATC (+${baepDelay.toFixed(1)} ms Onda V)`
        : isWarn
        ? `ALERTA TEMPRANA (+${baepDelay.toFixed(1)} ms Onda V)`
        : "PEATC ESTABLE (Ondas I–V íntegras)";
      interp.textContent = isAlarm
        ? "Prolongación de Onda V ≥ 1.0 ms y/o caída de amplitud ≥ 50%: alto riesgo de hipoacusia por tracción del VIII par. Liberar retractor cerebeloso de inmediato."
        : isWarn
        ? "Alerta temprana (≥ 0.5 ms de retraso en Onda V): avisar al cirujano para suavizar retracción del cerebelo antes de que progrese a pérdida irreversible."
        : "Latencias absolutas e interpico I–III–V conservadas respecto a línea basal.";
    }

    function renderLSR() {
      const { ctx, w, h } = setupHiDPICanvas(canvas);
      const stageTag = lsrStage === "post" ? "POST-TEFLÓN (ABOLIDA)" : lsrStage === "csf" ? "DRENAJE LCR (TRANSITORIA)" : "PRE-DESCOMPRESIÓN";
      drawScopeGrid(ctx, w, h, 10, 6, "LSR / AMR Bicanal · Estímulo Rama Cigomática (5 ms/div · 50 ms)", stageTag);

      const splitY = Math.round(h * 0.44);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, splitY + 0.5);
      ctx.lineTo(w, splitY + 0.5);
      ctx.stroke();

      // Canal 1: Respuesta directa en Orbicular de los Ojos (~3.5 ms) — SIEMPRE presente (control de estimulación)
      const y1 = h * 0.24;
      ctx.fillStyle = "#94a3b8";
      ctx.font = "700 11px Consolas, monospace";
      ctx.fillText("CH1 · Orbicular Ojos (Respuesta Directa Rama Cigomática ~3.5 ms — Control Técnico)", 12, 18);

      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.05, y1 - 24);
      ctx.lineTo(w * 0.05, y1 + 24);
      ctx.stroke();

      ctx.save();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.3;
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 6;
      ctx.beginPath();
      for (let px = 0; px <= w; px += 2) {
        const t = (px / w) * 50;
        let v = 0;
        if (t > 2.2 && t < 8.5) {
          v = gaussian(t, 3.8, 0.55, -1.0) + gaussian(t, 5.1, 0.75, 0.78);
        }
        const y = y1 + v * (h * 0.14);
        if (px === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
      }
      ctx.stroke();
      ctx.restore();

      // Canal 2: Respuesta Lateral Propagada (LSR) en Mentoniano (~10.5 ms)
      const y2 = h * 0.74;
      ctx.fillStyle = "#94a3b8";
      ctx.font = "700 11px Consolas, monospace";
      ctx.fillText("CH2 · Mentoniano (Respuesta Lateral Propagada LSR ~10.5 ms)", 12, splitY + 18);

      const lsrAmp = lsrStage === "pre" ? 1.0 : lsrStage === "csf" ? 0.34 : 0.0;
      const color = lsrStage === "post" ? "#34d399" : lsrStage === "csf" ? "#fbbf24" : "#f87171";

      // Trazo basal LSR punteado
      ctx.save();
      ctx.strokeStyle = "rgba(148,163,184,0.45)";
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let px = 0; px <= w; px += 2) {
        const t = (px / w) * 50;
        let v = 0;
        if (t > 8 && t < 23) {
          const env = Math.exp(-Math.pow((t - 11.2) / 2.6, 2));
          v = env * Math.sin((t - 8.6) * 1.45) * 1.05;
        }
        const y = y2 + v * (h * 0.18);
        if (px === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
      }
      ctx.stroke();
      ctx.restore();

      // Trazo vivo LSR
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.6;
      ctx.shadowColor = color;
      ctx.shadowBlur = 7;
      ctx.beginPath();
      for (let px = 0; px <= w; px += 2) {
        const t = (px / w) * 50;
        let v = 0;
        if (lsrAmp > 0 && t > 8 && t < 23) {
          const env = Math.exp(-Math.pow((t - 11.2) / 2.6, 2));
          v = lsrAmp * env * Math.sin((t - 8.6) * 1.45) * 1.05;
        }
        const y = y2 + v * (h * 0.18);
        if (px === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
      }
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = color;
      ctx.font = "700 12px Consolas, monospace";
      const labelTxt =
        lsrStage === "post"
          ? "LSR ABOLIDA — Descompresión Efectiva ✓ (Control CH1 intacto)"
          : lsrStage === "csf"
          ? "LSR ATENUADA tras drenaje LCR — Verificar conflicto real"
          : "LSR PRESENTE (~10.5 ms) — Conflicto Vascular Activo (AICA–VII)";
      ctx.fillText(labelTxt, w * 0.22, y2 - 30);

      statusBadge.className = "status-badge " + (lsrStage === "post" ? "status-ok" : lsrStage === "csf" ? "status-warn" : "status-alarm");
      statusBadge.textContent =
        lsrStage === "post" ? "LSR ABOLIDA (Post-Teflón)" : lsrStage === "csf" ? "ATENUACIÓN POR LCR (Precaución)" : "LSR PRESENTE (Pre-Descompresión)";
      interp.textContent =
        lsrStage === "post"
          ? "Desaparición sostenida de la LSR en mentoniano preservando la respuesta directa en orbicular (CH1): confirma descompresión exitosa de la zona REZ."
          : lsrStage === "csf"
          ? "El drenaje de LCR puede atenuar o hacer desaparecer transitoriamente la LSR al desplazar el vaso. Confirmar liberación completa e irrigar con salino tibio antes de cerrar."
          : "Onda anormal tardía (~10.5 ms) en mentoniano tras estimular la rama cigomática, confirmando transmisión efáptica / hiperexcitabilidad por espasmo hemifacial.";
    }

    function renderLateResponses() {
      const { ctx, w, h } = setupHiDPICanvas(canvas);

      if (lateType === "hreflex") {
        drawScopeGrid(
          ctx, w, h, 10, 6,
          "Reflejo H (N. Tibial → Sóleo S1) · Base: 5 ms/div (50 ms) · Pulso 1.0 ms · 0.2 Hz",
          `Estímulo: ${hStimMa} mA`
        );

        // Curva fisiológica de reclutamiento H y M respecto a intensidad (2..35 mA)
        // H aparece temprano (~4 mA), pica en ~11–13 mA y se extingue por colisión antidrómica >24 mA
        // M aparece más tarde (~8 mA) y crece sigmoide hasta meseta supramáxima (>24 mA)
        const mAmp = Math.max(0, Math.min(1, 1 / (1 + Math.exp(-(hStimMa - 16) / 3.2))));
        const hRaw = Math.exp(-Math.pow((hStimMa - 11.5) / 6.2, 2)) * (hStimMa >= 3 ? 1 : 0.2);
        const hAmp = (lateImpaired ? 0.22 : 1.0) * (hStimMa > 26 ? hRaw * 0.25 : hRaw);

        const midY = h * 0.54;
        const scaleY = h * 0.34;

        // Artefacto estímulo en t = 2 ms
        const stimX = (2 / 50) * w;
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(stimX, midY - 34);
        ctx.lineTo(stimX, midY + 34);
        ctx.stroke();

        // Curva basal H máxima punteada si alarma
        if (lateImpaired) {
          ctx.save();
          ctx.strokeStyle = "rgba(148,163,184,0.45)";
          ctx.setLineDash([4, 4]);
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          for (let px = 0; px <= w; px += 2) {
            const t = (px / w) * 50;
            const v = gaussian(t, 30.5, 1.35, -0.95) + gaussian(t, 33.2, 1.8, 0.78);
            const y = midY + v * scaleY;
            if (px === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
          }
          ctx.stroke();
          ctx.restore();
        }

        const isCollision = hStimMa >= 24 && !lateImpaired;
        const color = lateImpaired ? "#f87171" : isCollision ? "#fbbf24" : "#34d399";

        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.6;
        ctx.shadowColor = color;
        ctx.shadowBlur = 7;
        ctx.beginPath();
        for (let px = 0; px <= w; px += 2) {
          const t = (px / w) * 50;
          let v = 0;
          // Onda M directa (~5.5 ms)
          v += mAmp * (gaussian(t, 5.5, 0.85, -1.05) + gaussian(t, 7.6, 1.15, 0.82));
          // Reflejo H monosináptico (~30.5 ms)
          v += hAmp * (gaussian(t, 30.5, 1.35, -0.95) + gaussian(t, 33.2, 1.8, 0.78));
          const y = midY + v * scaleY;
          if (px === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
        }
        ctx.stroke();
        ctx.restore();

        // Etiquetas Onda M y Reflejo H
        ctx.font = "700 12px Consolas, monospace";
        ctx.fillStyle = "#38bdf8";
        ctx.fillText(`Onda M (${Math.round(mAmp * 100)}%)`, (5.5 / 50) * w - 12, midY - scaleY * Math.max(0.25, mAmp) - 10);
        ctx.fillStyle = color;
        ctx.fillText(
          isCollision ? "H abolida (Colisión antidrómica)" : `Reflejo H (~30.5 ms · ${Math.round(hAmp * 100)}%)`,
          (29 / 50) * w - 24,
          midY - scaleY * Math.max(0.28, hAmp) - 12
        );

        if (lateImpaired) {
          statusBadge.className = "status-badge status-alarm";
          statusBadge.textContent = "ALARMA REFLEJO H (Caída > 50% H/M)";
          interp.textContent = "Caída abrupta >50 % de la amplitud del Reflejo H con onda M conservada: indica compromiso de raíz S1, cono medular o shock espinal agudo. Notificar inmediatamente al cirujano.";
        } else if (isCollision) {
          statusBadge.className = "status-badge status-warn";
          statusBadge.textContent = "COLISIÓN ANTIDRÓMICA (Estímulo Supramáximo)";
          interp.textContent = "Al incrementar la corriente a niveles supramáximos (>24 mA), la onda M alcanza su máximo pero los impulsos motores antidrómicos anulan el Reflejo H. Reduzca intensidad (8–15 mA) para registrar H máxima.";
        } else if (hStimMa < 6) {
          statusBadge.className = "status-badge status-ok";
          statusBadge.textContent = "RECLUTAMIENTO TEMPRANO Ia (H sin M)";
          interp.textContent = "Con pulso largo (1.0 ms) y baja intensidad se excitan selectivamente las fibras aferentes Ia del huso muscular antes que los axones motores alfa (aparece H pura).";
        } else {
          statusBadge.className = "status-badge status-ok";
          statusBadge.textContent = "REFLEJO H ÓPTIMO (Arco S1 Íntegro)";
          interp.textContent = "Ventana óptima de monitoreo intraoperatorio (H máxima acompañada de onda M pequeña y estable como control periférico de estimulación).";
        }
      } else {
        // ONDA F — 6 barridos en cascada mostrando variabilidad de latencia y persistencia
        drawScopeGrid(
          ctx, w, h, 10, 6,
          "Ondas F (6 barridos en cascada · N. Tibial) · Base: 8 ms/div (80 ms) · Estímulo Supramáximo",
          lateImpaired ? "Persistencia: 33% (ALARMA)" : "Persistencia: 83% (Normal)"
        );

        const traces = lateImpaired
          ? [
              { present: false, lat: 53.0, amp: 0.0, phase: 1 },
              { present: true, lat: 54.2, amp: 0.42, phase: 1 },
              { present: false, lat: 53.5, amp: 0.0, phase: -1 },
              { present: false, lat: 55.0, amp: 0.0, phase: 1 },
              { present: true, lat: 55.4, amp: 0.38, phase: -1 },
              { present: false, lat: 54.0, amp: 0.0, phase: 1 }
            ]
          : [
              { present: true, lat: 47.2, amp: 0.88, phase: 1 },
              { present: true, lat: 48.6, amp: 0.72, phase: -1 },
              { present: false, lat: 48.0, amp: 0.0, phase: 1 },
              { present: true, lat: 46.8, amp: 0.95, phase: 1 },
              { present: true, lat: 49.4, amp: 0.65, phase: -1 },
              { present: true, lat: 47.9, amp: 0.82, phase: 1 }
            ];

        const rowH = (h - 40) / 6;
        const fColor = lateImpaired ? "#f87171" : "#38bdf8";

        traces.forEach((tr, i) => {
          const cy = 26 + i * rowH;
          ctx.fillStyle = "rgba(148,163,184,0.8)";
          ctx.font = "600 10px Consolas, monospace";
          ctx.fillText(`S${i + 1}`, 8, cy + 3);

          ctx.strokeStyle = tr.present ? fColor : "rgba(148,163,184,0.45)";
          ctx.lineWidth = 1.9;
          ctx.beginPath();
          for (let px = 0; px <= w; px += 2) {
            const t = (px / w) * 80;
            // Onda M constante (recortada a alta ganancia F)
            let v = gaussian(t, 6.2, 1.0, -1.25) + gaussian(t, 8.6, 1.3, 1.05);
            // Onda F variable en latencia y morfología
            if (tr.present) {
              v += tr.amp * tr.phase * (gaussian(t, tr.lat, 1.15, -0.75) + gaussian(t, tr.lat + 2.3, 1.45, 0.62));
            }
            const py = cy + v * 15;
            if (px === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
        });

        ctx.fillStyle = "#34d399";
        ctx.font = "700 11px Consolas, monospace";
        ctx.fillText("Onda M (Constante)", (6.2 / 80) * w - 12, 15);

        ctx.fillStyle = fColor;
        ctx.fillText(
          lateImpaired ? "Ondas F dispersas / retrasadas (>54 ms · Baja persistencia)" : "Ondas F (~47–49 ms · Latencia y forma fisiológicamente variables)",
          (42 / 80) * w,
          15
        );

        statusBadge.className = "status-badge " + (lateImpaired ? "status-alarm" : "status-ok");
        statusBadge.textContent = lateImpaired ? "ONDA F ALTERADA (Persistencia < 50% / ↑Latencia)" : "ONDA F PRESERVADA (Persistencia 83%)";
        interp.textContent = lateImpaired
          ? "Reducción severa de persistencia (<50 %) y prolongación de latencia mínima (>+5 ms): sugiere compromiso de raíz ventral / plexo proximal o depresión de motoneurona alfa por anestesia profunda."
          : "Cada barrido supramáximo activa un subgrupo distinto de motoneuronas alfa en el asta anterior, produciendo ondas F de morfología y latencia ligeramente distintas con buena persistencia.";
      }
    }

    function renderDCS() {
      const { ctx, w, h } = setupHiDPICanvas(canvas);
      const isCathode = dcsPolarity === "cathode";
      // Si se usa ÁNODO (+) por error en subcorteza, el umbral medido sube ~45% respecto a la distancia real
      const realDistMm = dcsMa;
      const apparentMa = isCathode ? dcsMa : Math.round(dcsMa * 1.45);

      drawScopeGrid(
        ctx, w, h, 10, 6,
        `CH1: mMEP Subcortical (${isCathode ? "CÁTODO −" : "ÁNODO + SUBÓPTIMO"}) | CH2: dcMEP Tira | CH3: ECoG`,
        `Medido: ${apparentMa} mA · Dist. real: ~${realDistMm} mm`
      );

      const split1 = Math.round(h * 0.34);
      const split2 = Math.round(h * 0.68);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.32)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, split1 + 0.5); ctx.lineTo(w, split1 + 0.5);
      ctx.moveTo(0, split2 + 0.5); ctx.lineTo(w, split2 + 0.5);
      ctx.stroke();

      // --- CH1: mMEP Focal Subcortical (Taniguchi 5 pulsos) ---
      const y1 = h * 0.18;
      ctx.fillStyle = "#94a3b8";
      ctx.font = "700 10.5px Consolas, monospace";
      ctx.fillText(
        `CH1 · mMEP Subcortical APB/FDI (${isCathode ? "Cátodo − Correcto: 1 mA ≈ 1 mm" : "ÁNODO + ERRÓNEO: Umbral falsamente elevado"})`,
        12, 16
      );

      // Artefacto tren 5 pulsos
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let p = 0; p < 5; p++) {
        const px = ((3 + p * 2.5) / 100) * w;
        ctx.moveTo(px, y1 - 11); ctx.lineTo(px, y1 + 11);
      }
      ctx.stroke();

      const mAmp = realDistMm <= 3 ? 1.0 : realDistMm <= 5 ? 0.72 : realDistMm <= 9 ? 0.38 : 0.12;
      const mColor = !isCathode ? "#fbbf24" : realDistMm <= 3 ? "#f87171" : realDistMm <= 5 ? "#fbbf24" : "#34d399";

      ctx.save();
      ctx.strokeStyle = mColor;
      ctx.lineWidth = 2.2;
      ctx.shadowColor = mColor;
      ctx.shadowBlur = 6;
      ctx.beginPath();
      for (let px = 0; px <= w; px += 2) {
        const t = (px / w) * 100;
        let v = 0;
        if (t > 20 && t < 54) {
          const env = Math.exp(-Math.pow((t - 31) / 6.2, 2));
          v = mAmp * env * (Math.sin((t - 22) * 1.05) + 0.4 * Math.sin((t - 24) * 2.1));
        }
        const y = y1 + v * (h * 0.11);
        if (px === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
      }
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = mColor;
      ctx.font = "700 11px Consolas, monospace";
      ctx.fillText(
        isCathode
          ? `Umbral ${apparentMa} mA → ~${realDistMm} mm al TCE`
          : `Umbral ${apparentMa} mA (¡Falso margen! Real: ~${realDistMm} mm)`,
        w * 0.50,
        y1 - 14
      );

      // --- CH2: dcMEP Continuo desde Tira Subdural (Giro Precentral) ---
      const y2 = h * 0.52;
      const dcAmp = dcsIschemia ? 0.28 : 1.0;
      const dcColor = dcsIschemia ? "#f87171" : "#38bdf8";
      ctx.fillStyle = "#94a3b8";
      ctx.font = "700 10.5px Consolas, monospace";
      ctx.fillText(
        dcsIschemia
          ? "CH2 · dcMEP Tira Subdural — CAÍDA > 70% (ISQUEMIA ARTERIA PERFORANTE)"
          : "CH2 · dcMEP Continuo Tira Subdural (Giro Precentral · 100% basal)",
        12,
        split1 + 15
      );

      // Basal dcMEP punteado
      ctx.save();
      ctx.strokeStyle = "rgba(148,163,184,0.42)";
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let px = 0; px <= w; px += 2) {
        const t = (px / w) * 100;
        let v = 0;
        if (t > 24 && t < 60) {
          const env = Math.exp(-Math.pow((t - 38) / 7.2, 2));
          v = env * (Math.sin((t - 27) * 0.95) + 0.42 * Math.sin((t - 29) * 1.9));
        }
        const y = y2 + v * (h * 0.11);
        if (px === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
      }
      ctx.stroke();
      ctx.restore();

      // Vivo dcMEP
      ctx.save();
      ctx.strokeStyle = dcColor;
      ctx.lineWidth = 2.2;
      ctx.shadowColor = dcColor;
      ctx.shadowBlur = 6;
      ctx.beginPath();
      for (let px = 0; px <= w; px += 2) {
        const t = (px / w) * 100;
        let v = 0;
        if (t > 24 && t < 60) {
          const env = Math.exp(-Math.pow((t - 38) / 7.2, 2));
          v = dcAmp * env * (Math.sin((t - 27) * 0.95) + 0.42 * Math.sin((t - 29) * 1.9));
        }
        const y = y2 + v * (h * 0.11);
        if (px === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
      }
      ctx.stroke();
      ctx.restore();

      // --- CH3: ECoG Cortical Continuo ---
      const y3 = h * 0.84;
      const ecogColor = dcsAfterdischarge ? "#f87171" : "#a78bfa";
      ctx.fillStyle = "#94a3b8";
      ctx.font = "700 10.5px Consolas, monospace";
      ctx.fillText(
        dcsAfterdischarge
          ? "CH3 · ECoG Cortical — POSTDESCARGAS (AFTERDISCHARGES) ACTIVAS"
          : "CH3 · ECoG Cortical (1–70 Hz) — Basal Estable (Sin postdescargas)",
        12,
        split2 + 15
      );

      ctx.save();
      ctx.strokeStyle = ecogColor;
      ctx.lineWidth = dcsAfterdischarge ? 2.1 : 1.6;
      ctx.beginPath();
      for (let px = 0; px <= w; px += 2) {
        const u = px / w;
        let v;
        if (dcsAfterdischarge) {
          const spike = Math.pow(Math.abs(Math.sin(u * 48)), 5) * Math.sign(Math.sin(u * 48));
          v = spike * 1.05 + 0.32 * Math.sin(u * 24);
        } else {
          v = 0.22 * Math.sin(u * 42) + 0.16 * Math.sin(u * 95) + 0.12 * Math.cos(u * 19);
        }
        const y = y3 + v * (h * 0.11);
        if (px === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
      }
      ctx.stroke();
      ctx.restore();

      // Semáforo integrado de los 3 canales
      if (dcsAfterdischarge) {
        statusBadge.className = "status-badge status-alarm";
        statusBadge.textContent = "POSTDESCARGAS EN ECoG — IRRIGAR SALINO FRÍO";
        interp.textContent = "Postdescargas epileptiformes en CH3 (ECoG): DETENER estimulación de inmediato e irrigar corteza expuesta con solución salina fría (4 °C) hasta normalizar el trazo.";
      } else if (dcsIschemia) {
        statusBadge.className = "status-badge status-alarm";
        statusBadge.textContent = "ALARMA dcMEP (>50% CAÍDA) — ISQUEMIA PERFORANTE";
        interp.textContent = `Aunque la sonda subcortical mida margen (~${realDistMm} mm), la caída >50 % del dcMEP en CH2 indica isquemia vascular (arterias lenticuloestriadas o coroidea anterior) o retracción excesiva. Detener resección, liberar retractores y elevar PAM (>85–90 mmHg).`;
      } else if (!isCathode) {
        statusBadge.className = "status-badge status-warn";
        statusBadge.textContent = `POLARIDAD ERRÓNEA (ÁNODO +) — FALSO MARGEN (${apparentMa} mA vs ~${realDistMm} mm)`;
        interp.textContent = `¡Error técnico frecuente! Dejar la sonda en ÁNODO (+) dentro de sustancia blanca eleva el umbral a ${apparentMa} mA cuando el TCE está realmente a ~${realDistMm} mm. Invierta a CÁTODO (−) para subcorteza.`;
      } else if (realDistMm <= 3) {
        statusBadge.className = "status-badge status-alarm";
        statusBadge.textContent = `LÍMITE CRÍTICO SUBCORTICAL (${realDistMm} mA ≈ ${realDistMm} mm)`;
        interp.textContent = "Umbral motor catódico ≤ 3 mA (≈ ≤ 3 mm del TCE): margen de seguridad límite. Detener la resección en esta pared tumoral (especialmente en cápsula interna) y confirmar integridad de dcMEP.";
      } else if (realDistMm <= 5) {
        statusBadge.className = "status-badge status-warn";
        statusBadge.textContent = `PRECAUCIÓN SUBCORTICAL (${realDistMm} mA ≈ ${realDistMm} mm)`;
        interp.textContent = "Proximidad alta al tracto corticoespinal (4–5 mm). Reducir potencia de aspiración, evitar coagulación bipolar adyacente y aumentar frecuencia de control de dcMEP.";
      } else {
        statusBadge.className = "status-badge status-ok";
        statusBadge.textContent = `MARGEN SEGURO (${realDistMm} mA ≈ ${realDistMm} mm · dcMEP 100%)`;
        interp.textContent = "Polaridad catódica (−) correcta, margen seguro respecto al TCE (> 5 mm), dcMEP estable y ECoG libre de postdescargas.";
      }
    }

    function renderBCR() {
      const { ctx, w, h } = setupHiDPICanvas(canvas);
      const tag = bcrState === "alarm" ? "ALARMA BCR (>70% CAÍDA)" : bcrState === "halogen" ? "EFECTO HALOGENADO" : "TIVA · S2–S4 ÍNTEGRO";
      drawScopeGrid(ctx, w, h, 10, 6, "Reflejo Bulbocavernoso (BCR) · Tren 4–5p Pene/Clítoris → EAE (10 ms/div · 100 ms)", tag);

      const splitY = Math.round(h * 0.50);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, splitY + 0.5);
      ctx.lineTo(w, splitY + 0.5);
      ctx.stroke();

      const ampScale = bcrState === "baseline" ? 1.0 : bcrState === "halogen" ? 0.35 : 0.08;
      const color = bcrState === "baseline" ? "#34d399" : bcrState === "halogen" ? "#fbbf24" : "#f87171";

      function bcrWave(tMs, amp, seed) {
        if (tMs < 27 || tMs > 68) return 0;
        const env = Math.exp(-Math.pow((tMs - 40) / 9.5, 2));
        return amp * env * (Math.sin((tMs - 29 + seed) * 0.95) + 0.55 * Math.sin((tMs - 31) * 1.85));
      }

      const channels = [
        { y: h * 0.25, label: "CH1 · Esfínter Anal Externo Izquierdo (S2–S4)", seed: 0 },
        { y: h * 0.74, label: "CH2 · Esfínter Anal Externo Derecho (S2–S4)", seed: 1.4 }
      ];

      channels.forEach((ch) => {
        ctx.fillStyle = "#94a3b8";
        ctx.font = "700 11px Consolas, monospace";
        ctx.fillText(ch.label, 12, ch.y - h * 0.17);

        // Artefacto tren 5 pulsos (2..14 ms)
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let p = 0; p < 5; p++) {
          const px = ((3 + p * 3.0) / 100) * w;
          ctx.moveTo(px, ch.y - 12);
          ctx.lineTo(px, ch.y + 12);
        }
        ctx.stroke();

        // Basal punteado
        ctx.save();
        ctx.strokeStyle = "rgba(148,163,184,0.45)";
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let px = 0; px <= w; px += 2) {
          const t = (px / w) * 100;
          const py = ch.y + bcrWave(t, 1.0, ch.seed) * (h * 0.16);
          if (px === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();

        // Trazo vivo
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.4;
        ctx.shadowColor = color;
        ctx.shadowBlur = 7;
        ctx.beginPath();
        for (let px = 0; px <= w; px += 2) {
          const t = (px / w) * 100;
          const py = ch.y + bcrWave(t, ampScale, ch.seed) * (h * 0.16);
          if (px === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      });

      ctx.fillStyle = color;
      ctx.font = "700 11.5px Consolas, monospace";
      ctx.fillText(
        bcrState === "alarm" ? "BCR ABOLIDO (~35–45 ms)" : `BCR Bilateral (~36 ms · ${Math.round(ampScale * 100)}%)`,
        (36 / 100) * w,
        h * 0.11
      );

      statusBadge.className = "status-badge " + (bcrState === "baseline" ? "status-ok" : bcrState === "halogen" ? "status-warn" : "status-alarm");
      if (bcrState === "baseline") {
        statusBadge.textContent = "BCR PRESERVADO (Arco S2–S4 Íntegro)";
        interp.textContent = "Respuesta refleja polifásica bilateral estable en esfínter anal externo (~32–40 ms): alto valor predictivo negativo (>95 %) de preservación esfinteriana postoperatoria.";
      } else if (bcrState === "halogen") {
        statusBadge.textContent = "ATENUACIÓN ANESTÉSICA (Halogenado / BNM)";
        interp.textContent = "El BCR es muy sensible a sevoflurano/desflurano, N₂O y relajación neuromuscular. Confirmar TIVA estricta y TOF 4/4 antes de interpretar un compromiso quirúrgico del cono.";
      } else {
        statusBadge.textContent = "ALARMA BCR (Riesgo Disfunción Esfinteriana)";
        interp.textContent = "Pérdida o caída >70–80 % persistente del BCR bajo TIVA estable: notificar inmediatamente en cirugía de médula anclada, lipoma del cono o cola de caballo y liberar tracción sobre raíces S2–S4.";
      }
    }

    function renderOtherSpecial() {
      const { ctx, w, h } = setupHiDPICanvas(canvas);

      if (otherSub === "vep") {
        const tag = vepState === "optic" ? "ALARMA VÍA ÓPTICA" : vepState === "goggles" ? "FALLO GOGGLES (ERG ↓)" : "PEV + ERG ÍNTEGROS";
        drawScopeGrid(ctx, w, h, 10, 6, "PEV Flash LED (Oz–Fz · 250 ms) + Electrorretinograma (ERG Simultáneo)", tag);

        const splitY = Math.round(h * 0.54);
        ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, splitY + 0.5);
        ctx.lineTo(w, splitY + 0.5);
        ctx.stroke();

        const vepAmp = vepState === "baseline" ? 1.0 : 0.25;
        const ergAmp = vepState === "goggles" ? 0.12 : 1.0;
        const vepColor = vepState === "baseline" ? "#38bdf8" : vepState === "optic" ? "#f87171" : "#fbbf24";
        const ergColor = vepState === "goggles" ? "#fbbf24" : "#34d399";

        // CH1: PEV (N75 - P100 - N145)
        const y1 = h * 0.28;
        ctx.fillStyle = "#94a3b8";
        ctx.font = "700 11px Consolas, monospace";
        ctx.fillText("CH1 · PEV Cortical Occipital (Oz–Fz · Complejo N75–P100–N145)", 12, 18);

        function vepWave(tMs, amp) {
          return amp * (gaussian(tMs, 75, 10, -0.55) + gaussian(tMs, 105, 13, 1.05) + gaussian(tMs, 145, 16, -0.65));
        }
        ctx.save();
        ctx.strokeStyle = "rgba(148,163,184,0.45)";
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let px = 0; px <= w; px += 2) {
          const t = (px / w) * 250;
          const py = y1 + vepWave(t, 1.0) * (h * 0.18);
          if (px === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.strokeStyle = vepColor;
        ctx.lineWidth = 2.5;
        ctx.shadowColor = vepColor;
        ctx.shadowBlur = 7;
        ctx.beginPath();
        for (let px = 0; px <= w; px += 2) {
          const t = (px / w) * 250;
          const py = y1 + vepWave(t, vepAmp) * (h * 0.18);
          if (px === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = vepColor;
        ctx.font = "700 11.5px Consolas, monospace";
        ctx.fillText(`P100 (${Math.round(vepAmp * 100)}%)`, (105 / 250) * w - 16, y1 + h * 0.20);

        // CH2: ERG Periorbitario (Onda a / Onda b ~35–50 ms)
        const y2 = h * 0.77;
        ctx.fillStyle = "#94a3b8";
        ctx.font = "700 11px Consolas, monospace";
        ctx.fillText("CH2 · Electrorretinograma (ERG — Control de Estímulo Retiniano ~40 ms)", 12, splitY + 18);

        function ergWave(tMs, amp) {
          return amp * (gaussian(tMs, 26, 5, 0.35) + gaussian(tMs, 46, 8, -0.95));
        }
        ctx.save();
        ctx.strokeStyle = ergColor;
        ctx.lineWidth = 2.4;
        ctx.shadowColor = ergColor;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        for (let px = 0; px <= w; px += 2) {
          const t = (px / w) * 250;
          const py = y2 + ergWave(t, ergAmp) * (h * 0.16);
          if (px === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = ergColor;
        ctx.fillText(ergAmp < 0.3 ? "ERG AUSENTE (Revisar Goggles LED)" : "ERG Onda b Íntegra ✓", (52 / 250) * w, y2 - 14);

        statusBadge.className = "status-badge " + (vepState === "baseline" ? "status-ok" : vepState === "optic" ? "status-alarm" : "status-warn");
        if (vepState === "baseline") {
          statusBadge.textContent = "PEV + ERG ESTABLES (Vía Visual Íntegra)";
          interp.textContent = "Complejo N75–P100 occipital estable con ERG conservado bajo TIVA estricta.";
        } else if (vepState === "optic") {
          statusBadge.textContent = "ALARMA PEV (> 50% Caída con ERG Intacto)";
          interp.textContent = "Caída >50 % del P100 con ERG normal confirma que la luz llega a la retina: alerta real de compresión o isquemia del nervio óptico / quiasma.";
        } else {
          statusBadge.textContent = "FALLO TÉCNICO (ERG y PEV perdidos)";
          interp.textContent = "Pérdida simultánea del ERG y PEV: revisar posición y conexión de los goggles LED sobre los párpados antes de emitir una alarma quirúrgica.";
        }
      } else if (otherSub === "eeg") {
        drawScopeGrid(ctx, w, h, 10, 6, "EEG Carotídeo / Vascular (1–70 Hz · 30 mm/s)", eegClamped ? "ISQUEMIA HEMISFÉRICA IZQ." : "SIMÉTRICO BASAL");
        const splitY = Math.round(h * 0.50);
        ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, splitY + 0.5);
        ctx.lineTo(w, splitY + 0.5);
        ctx.stroke();

        // CH1: Hemisferio Izquierdo (afectado durante pinzamiento)
        const y1 = h * 0.25;
        const c1 = eegClamped ? "#f87171" : "#38bdf8";
        ctx.fillStyle = "#94a3b8";
        ctx.font = "700 11px Consolas, monospace";
        ctx.fillText(
          eegClamped ? "CH1 · Hemisferio Izq. (Fp1–C3–O1) — PÉRDIDA ALFA/BETA + DELTA LENTO" : "CH1 · Hemisferio Izq. (Fp1–C3–O1) — Actividad Rápida Alfa/Beta",
          12, 18
        );
        ctx.save();
        ctx.strokeStyle = c1;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        for (let px = 0; px <= w; px += 2) {
          const u = px / w;
          const v = eegClamped
            ? 0.92 * Math.sin(u * 14) + 0.38 * Math.sin(u * 23) // Ondas Delta lentas de gran amplitud
            : 0.42 * Math.sin(u * 78) + 0.28 * Math.sin(u * 124) + 0.18 * Math.cos(u * 42); // Alfa/Beta rápido
          const py = y1 + v * (h * 0.15);
          if (px === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();

        // CH2: Hemisferio Derecho (Control contralateral)
        const y2 = h * 0.74;
        ctx.fillStyle = "#94a3b8";
        ctx.fillText("CH2 · Hemisferio Der. (Fp2–C4–O2) — Control Contralateral Estable", 12, splitY + 18);
        ctx.save();
        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        for (let px = 0; px <= w; px += 2) {
          const u = px / w;
          const v = 0.42 * Math.sin(u * 76 + 1) + 0.28 * Math.sin(u * 120) + 0.18 * Math.cos(u * 40);
          const py = y2 + v * (h * 0.15);
          if (px === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();

        statusBadge.className = "status-badge " + (eegClamped ? "status-alarm" : "status-ok");
        statusBadge.textContent = eegClamped ? "ALARMA EEG CAROTÍDEO (Asimetría / Delta)" : "EEG SIMÉTRICO ESTABLE";
        interp.textContent = eegClamped
          ? "Caída >50 % de frecuencias rápidas alfa/beta y aparición de ondas delta polimorfas unilaterales tras el pinzamiento carotídeo: notificar de inmediato para elevar PAM y/o colocar shunt intraluminal."
          : "Actividad bioeléctrica simétrica en ambos hemisferios; adecuada perfusión colateral a través del polígono de Willis.";
      } else {
        // Mapeo Piso 4º Ventrículo (VII, IX-X, XII)
        drawScopeGrid(ctx, w, h, 10, 6, "Mapeo Piso 4º Ventrículo · Sonda Monopolar 0.2 mA · 200 µs (50 ms)", `Núcleo: ${fourthSite.toUpperCase()}`);
        const rows = [
          { id: "vii", y: h * 0.21, label: "CH1 · Par VII — Orbicular Labios (Colículo Facial)", color: "#38bdf8", lat: 7.5 },
          { id: "x", y: h * 0.51, label: "CH2 · Par IX–X — Cuerdas Vocales / Tubo EMG (Trígono Vago)", color: "#fbbf24", lat: 10.5 },
          { id: "xii", y: h * 0.81, label: "CH3 · Par XII — Hemilengua / Geniogloso (Trígono Hipogloso)", color: "#a78bfa", lat: 8.5 }
        ];

        rows.forEach((r) => {
          const active = r.id === fourthSite;
          ctx.fillStyle = active ? r.color : "#94a3b8";
          ctx.font = "700 11px Consolas, monospace";
          ctx.fillText(r.label + (active ? " ◀ RESPUESTA 0.2 mA" : ""), 12, r.y - 24);

          ctx.save();
          ctx.strokeStyle = active ? r.color : "rgba(148,163,184,0.4)";
          ctx.lineWidth = active ? 2.5 : 1.4;
          if (active) { ctx.shadowColor = r.color; ctx.shadowBlur = 7; }
          ctx.beginPath();
          for (let px = 0; px <= w; px += 2) {
            const t = (px / w) * 50;
            let v = 0;
            if (active) {
              v = gaussian(t, r.lat, 1.1, -1.0) + gaussian(t, r.lat + 2.4, 1.5, 0.82);
            }
            const py = r.y + v * (h * 0.11);
            if (px === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
          ctx.restore();
        });

        statusBadge.className = "status-badge status-warn";
        statusBadge.textContent = fourthSite === "vii" ? "COLÍCULO FACIAL (VII) LOCALIZADO" : fourthSite === "x" ? "TRÍGONO VAGAL (IX–X) LOCALIZADO" : "TRÍGONO HIPOGLOSO (XII) LOCALIZADO";
        interp.textContent = "Respuesta CMAP selectiva a baja intensidad (≤ 0.2–0.5 mA) identifica el núcleo motor intacto desplazado por el tumor en el piso del 4º ventrículo: buscar una zona silente (> 1–2 mA) para la incisión de entrada.";
      }
    }

    const scopeMeta = {
      phase: { title: "Inversión de Fase (Surco Central N20/P20)", sub: "Tira subdural de 6 contactos perpendicular al surco de Rolando con estímulo de nervio mediano contralateral" },
      dcs: { title: "Mapeo Cortical / Subcortical (Taniguchi + ECoG)", sub: "Regla práctica subcortical 1 mA ≈ 1 mm al tracto corticoespinal y vigilancia simultánea de postdescargas en ECoG" },
      baep: { title: "PEATC / BAEP — Vía Auditiva (Ondas I–V)", sub: "Latencia y amplitud de Onda V en ángulo pontocerebeloso (alerta temprana ≥ 0.5 ms, alarma crítica ≥ 1.0 ms)" },
      bcr: { title: "Reflejo Bulbocavernoso (BCR — Arco Sacro S2–S4)", sub: "Registro bilateral en esfínter anal externo tras tren multipulso pudendo bajo TIVA estricta" },
      lsr: { title: "Lateral Spread (LSR / AMR — Espasmo Hemifacial)", sub: "Monitor bicanal: control directo en orbicular de los ojos (~3.5 ms) y onda propagada LSR en mentoniano (~10.5 ms)" },
      late: { title: "Respuestas Tardías (Reflejo H y Onda F)", sub: "Curva de reclutamiento y colisión antidrómica del Reflejo H (S1) y cascada de 6 barridos de Ondas F" },
      other: { title: "PEV + ERG · EEG Carotídeo · Piso del 4º Ventrículo", sub: "Selección rápida de trazados especializados para vía visual, perfusión cerebral y núcleos del tronco" }
    };

    function renderActiveSpecial() {
      if (activeSim === "phase") renderPhase();
      else if (activeSim === "dcs") renderDCS();
      else if (activeSim === "baep") renderBAEP();
      else if (activeSim === "bcr") renderBCR();
      else if (activeSim === "lsr") renderLSR();
      else if (activeSim === "late") renderLateResponses();
      else renderOtherSpecial();
    }

    function updateControls() {
      const meta = scopeMeta[activeSim] || scopeMeta.phase;
      if (titleEl) titleEl.textContent = "Visualizador de Trazados — " + meta.title;
      if (subtitleEl) subtitleEl.textContent = meta.sub;

      if (activeSim === "phase") {
        ctrlWrap.innerHTML = `<span style="font-size:0.8rem;color:var(--text-secondary);">Visualización de tira subdural de 6 contactos perpendicular al Surco de Rolando (P20 precentral vs. N20 postcentral).</span>`;
        renderPhase();
      } else if (activeSim === "dcs") {
        ctrlWrap.innerHTML = `
          <div class="slider-wrap" style="max-width:270px;">
            <label><span>Distancia real al TCE</span><strong id="dcsMaVal" class="mono">${dcsMa} mm (${dcsPolarity === "cathode" ? dcsMa : Math.round(dcsMa * 1.45)} mA)</strong></label>
            <input id="dcsMaSlider" type="range" min="1" max="15" step="1" value="${dcsMa}" />
          </div>
          <div class="pill-group">
            <button class="pill-btn ${dcsPolarity === "cathode" ? "active" : ""}" data-dcs-pol="cathode">Cátodo (−) Subcortical</button>
            <button class="pill-btn ${dcsPolarity === "anode" ? "active pill-warn" : ""}" data-dcs-pol="anode">Ánodo (+) Erróneo</button>
            <button class="pill-btn ${dcsIschemia ? "active pill-danger" : ""}" id="btnDcsIsch">${dcsIschemia ? "dcMEP: Isquemia ACTIVA" : "Simular Caída dcMEP"}</button>
            <button class="pill-btn ${dcsAfterdischarge ? "active pill-danger" : ""}" id="btnDcsAfter">${dcsAfterdischarge ? "ECoG: Postdescargas" : "Simular Postdescargas"}</button>
          </div>`;
        const s = ctrlWrap.querySelector("#dcsMaSlider");
        const v = ctrlWrap.querySelector("#dcsMaVal");
        s.addEventListener("input", () => {
          dcsMa = Number(s.value);
          v.textContent = `${dcsMa} mm (${dcsPolarity === "cathode" ? dcsMa : Math.round(dcsMa * 1.45)} mA)`;
          renderDCS();
        });
        ctrlWrap.querySelectorAll("[data-dcs-pol]").forEach((b) => {
          b.addEventListener("click", () => { dcsPolarity = b.dataset.dcsPol; updateControls(); });
        });
        ctrlWrap.querySelector("#btnDcsIsch").addEventListener("click", () => {
          dcsIschemia = !dcsIschemia;
          updateControls();
        });
        ctrlWrap.querySelector("#btnDcsAfter").addEventListener("click", () => {
          dcsAfterdischarge = !dcsAfterdischarge;
          updateControls();
        });
        renderDCS();
      } else if (activeSim === "baep") {
        ctrlWrap.innerHTML = `
          <div class="slider-wrap" style="max-width:340px;">
            <label><span>Retraso Onda V (tracción VIII par)</span><strong id="baepDelayVal" class="mono">+${baepDelay.toFixed(1)} ms</strong></label>
            <input id="baepDelaySlider" type="range" min="0" max="1.6" step="0.1" value="${baepDelay}" />
          </div>`;
        const s = ctrlWrap.querySelector("#baepDelaySlider");
        const v = ctrlWrap.querySelector("#baepDelayVal");
        s.addEventListener("input", () => {
          baepDelay = Number(s.value);
          v.textContent = "+" + baepDelay.toFixed(1) + " ms";
          renderBAEP();
        });
        renderBAEP();
      } else if (activeSim === "bcr") {
        ctrlWrap.innerHTML = `
          <div class="pill-group">
            <button class="pill-btn ${bcrState === "baseline" ? "active" : ""}" data-bcr-st="baseline">Basal Íntegro (TIVA)</button>
            <button class="pill-btn ${bcrState === "halogen" ? "active pill-warn" : ""}" data-bcr-st="halogen">Efecto Halogenado (&gt;0.5 MAC)</button>
            <button class="pill-btn ${bcrState === "alarm" ? "active pill-danger" : ""}" data-bcr-st="alarm">Alarma BCR (Pérdida S2–S4)</button>
          </div>`;
        ctrlWrap.querySelectorAll("[data-bcr-st]").forEach((b) => {
          b.addEventListener("click", () => { bcrState = b.dataset.bcrSt; updateControls(); });
        });
        renderBCR();
      } else if (activeSim === "lsr") {
        ctrlWrap.innerHTML = `
          <div class="pill-group">
            <button class="pill-btn ${lsrStage === "pre" ? "active pill-danger" : ""}" data-lsr-st="pre">Pre-descompresión (LSR activa)</button>
            <button class="pill-btn ${lsrStage === "csf" ? "active pill-warn" : ""}" data-lsr-st="csf">Drenaje LCR (Atenuación transitoria)</button>
            <button class="pill-btn ${lsrStage === "post" ? "active" : ""}" data-lsr-st="post">Post-Teflón (LSR abolida ✓)</button>
          </div>`;
        ctrlWrap.querySelectorAll("[data-lsr-st]").forEach((b) => {
          b.addEventListener("click", () => { lsrStage = b.dataset.lsrSt; updateControls(); });
        });
        renderLSR();
      } else if (activeSim === "late") {
        ctrlWrap.innerHTML = `
          <div class="pill-group">
            <button class="pill-btn ${lateType === "hreflex" ? "active" : ""}" data-late-type="hreflex">Reflejo H (Curva reclutamiento S1)</button>
            <button class="pill-btn ${lateType === "fwave" ? "active" : ""}" data-late-type="fwave">Onda F (Cascada 6 barridos)</button>
            <button class="pill-btn ${lateImpaired ? "active pill-danger" : ""}" id="btnLateImpair">${lateImpaired ? "Estado: Alarma Radicular/Espinal" : "Simular Alarma S1 / Raíz"}</button>
          </div>
          ${lateType === "hreflex" ? `
            <div class="slider-wrap" style="max-width:300px;">
              <label><span>Intensidad estímulo poplíteo</span><strong id="hStimVal" class="mono">${hStimMa} mA</strong></label>
              <input id="hStimSlider" type="range" min="2" max="32" step="1" value="${hStimMa}" />
            </div>
          ` : ""}`;
        ctrlWrap.querySelectorAll("[data-late-type]").forEach((b) => {
          b.addEventListener("click", () => { lateType = b.dataset.lateType; updateControls(); });
        });
        ctrlWrap.querySelector("#btnLateImpair").addEventListener("click", () => {
          lateImpaired = !lateImpaired;
          updateControls();
        });
        const hs = ctrlWrap.querySelector("#hStimSlider");
        if (hs) {
          const hv = ctrlWrap.querySelector("#hStimVal");
          hs.addEventListener("input", () => {
            hStimMa = Number(hs.value);
            hv.textContent = hStimMa + " mA";
            renderLateResponses();
          });
        }
        renderLateResponses();
      } else {
        let extraBtns = "";
        if (otherSub === "vep") {
          extraBtns = `
            <div class="pill-group">
              <button class="pill-btn ${vepState === "baseline" ? "active" : ""}" data-vep-st="baseline">Basal</button>
              <button class="pill-btn ${vepState === "optic" ? "active pill-danger" : ""}" data-vep-st="optic">Alarma Vía Óptica</button>
              <button class="pill-btn ${vepState === "goggles" ? "active pill-warn" : ""}" data-vep-st="goggles">Goggles Desplazados</button>
            </div>`;
        } else if (otherSub === "eeg") {
          extraBtns = `
            <div class="pill-group">
              <button class="pill-btn ${!eegClamped ? "active" : ""}" data-eeg-cl="0">Pre-pinzamiento</button>
              <button class="pill-btn ${eegClamped ? "active pill-danger" : ""}" data-eeg-cl="1">Isquemia Carotídea (Delta)</button>
            </div>`;
        } else {
          extraBtns = `
            <div class="pill-group">
              <button class="pill-btn ${fourthSite === "vii" ? "active" : ""}" data-f4="vii">Colículo VII</button>
              <button class="pill-btn ${fourthSite === "x" ? "active" : ""}" data-f4="x">Trígono IX–X</button>
              <button class="pill-btn ${fourthSite === "xii" ? "active" : ""}" data-f4="xii">Trígono XII</button>
            </div>`;
        }

        ctrlWrap.innerHTML = `
          <div class="pill-group">
            <button class="pill-btn ${otherSub === "vep" ? "active" : ""}" data-other-sub="vep">PEV + ERG</button>
            <button class="pill-btn ${otherSub === "eeg" ? "active" : ""}" data-other-sub="eeg">EEG Carotídeo</button>
            <button class="pill-btn ${otherSub === "fourth" ? "active" : ""}" data-other-sub="fourth">Piso 4º Ventrículo</button>
          </div>
          ${extraBtns}`;

        ctrlWrap.querySelectorAll("[data-other-sub]").forEach((b) => {
          b.addEventListener("click", () => { otherSub = b.dataset.otherSub; updateControls(); });
        });
        ctrlWrap.querySelectorAll("[data-vep-st]").forEach((b) => {
          b.addEventListener("click", () => { vepState = b.dataset.vepSt; updateControls(); });
        });
        ctrlWrap.querySelectorAll("[data-eeg-cl]").forEach((b) => {
          b.addEventListener("click", () => { eegClamped = b.dataset.eegCl === "1"; updateControls(); });
        });
        ctrlWrap.querySelectorAll("[data-f4]").forEach((b) => {
          b.addEventListener("click", () => { fourthSite = b.dataset.f4; updateControls(); });
        });
        renderOtherSpecial();
      }
    }

    function setMode(mode) {
      activeSim = mode || "phase";
      updateControls();
    }

    registerResize(renderActiveSpecial);
    updateControls();
    return { setMode };
  }

  return {
    stopAnimations,
    initSSEP,
    initMEP,
    initTEMG,
    initFEMG,
    initSpecial
  };
})();
