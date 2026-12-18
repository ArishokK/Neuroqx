/* ==========================================================================
   BASE DE DATOS CLÍNICA MNIO — Referencia Neurofisiológica Intraoperatoria
   Contenido basado en guías ACNS, ASNM e ISIN.
   ========================================================================== */

window.MNIO_DATA = {
  /* ------------------------------------------------------------------------
     1. POTENCIALES EVOCADOS SOMATOSENSORIALES (PESS / SSEP)
     ------------------------------------------------------------------------ */
  ssep: {
    id: "ssep",
    badge: "PESS / SSEP",
    title: "Potenciales Evocados Somatosensoriales (PESS)",
    subtitle: "Vía cordonal posterior – lemnisco medial. Vigilancia continua de la integridad somatosensorial periférica, medular posterior, troncoencefálica y cortical.",
    image: "assets/ssep-pathway.jpg",
    plateCaption: "Lámina 1 — Vía cordonal posterior–lemnisco medial (nervio mediano y tibial posterior) con decusación bulbar y proyección talámico-cortical S1.",
    kpis: [
      { label: "Vía Evaluada", value: "Cordones Post. / S1" },
      { label: "Alarma Amplitud", value: "Caída > 50%" },
      { label: "Alarma Latencia", value: "Aumento > 10%" },
      { label: "Frecuencia Estím.", value: "2.1 – 4.7 Hz" }
    ],
    pins: [
      {
        num: 1, x: 27, y: 74, kind: "pin-sensory",
        title: "Estimulación Nervio Mediano (Muñeca)",
        tag: "C6–T1 · 20–35 mA · 200–300 µs",
        desc: "Cátodo proximal entre tendones del palmar largo y flexor radial del carpo. Evalúa fibras sensitivas Ia/II de miembro superior. Alternativa: nervio cubital (C8–T1) en cirugías cervicales bajas."
      },
      {
        num: 2, x: 73, y: 80, kind: "pin-sensory",
        title: "Estimulación Nervio Tibial Posterior (Tobillo)",
        tag: "L4–S2 · 30–50 mA · 200–300 µs",
        desc: "Cátodo proximal posterior al maléolo medial. Permite monitorizar toda la médula espinal (lumbar, torácica y cervical) y corteza parasagital (territorio ACA)."
      },
      {
        num: 3, x: 52, y: 82, kind: "pin-sensory",
        title: "Fascículo Grácil (Médula Lumbar)",
        tag: "Generador LP / N22",
        desc: "Las fibras de miembros inferiores ingresan por la raíz dorsal y ascienden ipsilateralmente en posición medial (fascículo grácil). Control periférico/lumbar en T12–L1."
      },
      {
        num: 4, x: 47, y: 65, kind: "pin-sensory",
        title: "Fascículo Cuneiforme y Asta Dorsal Cervical",
        tag: "Generador N13 (C5S–Fz)",
        desc: "Las fibras de miembros superiores ascienden ipsilateralmente en posición lateral (fascículo cuneiforme). El canal C5S–Fz registra el potencial postsináptico cervical (N13) y subcortical."
      },
      {
        num: 5, x: 50, y: 50, kind: "pin-teal",
        title: "Núcleos Grácil/Cuneiforme y Decusación Lemniscal",
        tag: "Bulbo Caudal · Generador P14 / P31",
        desc: "Segunda neurona en núcleos de la columna dorsal; sus fibras arqueadas internas decusan la línea media y ascienden como lemnisco medial contralateral (potencial de campo lejano P14 MS / P31 MI)."
      },
      {
        num: 6, x: 54, y: 31, kind: "pin-teal",
        title: "Núcleo Ventral Posterolateral (VPL) del Tálamo",
        tag: "Tercera Neurona · Relevo Talámico",
        desc: "Sinapsis de las fibras del lemnisco medial hacia la cápsula interna (brazo posterior) y radiaciones talamocorticales. Sensible a isquemia talámica y depresores anestésicos."
      },
      {
        num: 7, x: 59, y: 21, kind: "pin-sensory",
        title: "Corteza S1 Lateral — Área de la Mano (N20)",
        tag: "Giro Postcentral · Territorio ACM",
        desc: "Proyección contralateral del nervio mediano registrada en CP3/CP4 (2 cm posterior a C3/C4). El pico N20–P25 es el marcador principal en cirugía cervical, carotídea y supratentorial."
      },
      {
        num: 8, x: 48, y: 15, kind: "pin-sensory",
        title: "Corteza S1 Mesial — Área del Pie (P37/N45)",
        tag: "Fisura Interhemisférica · Territorio ACA",
        desc: "Debido a la orientación oblicua del dipolo cortical en la pared medial del hemisferio, el P37 suele proyectarse paradójicamente con mayor amplitud sobre el electrodo ipsilateral (CPi) o CPz."
      },
      {
        num: 9, x: 56, y: 7, kind: "pin-warn",
        title: "Electrodos Corticales (Sistema 10-20 Modificado)",
        tag: "CP3, CP4, CPz, Fz · Aguja Subdérmica",
        desc: "Montajes recomendados: MS (CPc–Fz, CPc–CPi, C5S–Fz, EPi–EPc) y MI (CPz–Fz, CPi–CPc, FPz–C5S, Fosa Poplítea). Impedancias < 5 kΩ y equilibradas."
      }
    ],
    parameters: [
      { param: "Tipo de estímulo", ms: "Pulso cuadrado monofásico, corriente constante", mi: "Pulso cuadrado monofásico, corriente constante" },
      { param: "Duración de pulso", ms: "200 – 300 µs (0.2 – 0.3 ms)", mi: "200 – 300 µs (hasta 500 µs si neuropatía)" },
      { param: "Intensidad", ms: "20 – 35 mA (supramáxima; twitch pulgar sin BNM)", mi: "30 – 50 mA (flexión plantar 1er dedo sin BNM)" },
      { param: "Frecuencia (tasa)", ms: "2.1 – 4.7 Hz (evitar submúltiplos de 50/60 Hz)", mi: "2.1 – 4.7 Hz (menor frecuencia si señal débil)" },
      { param: "Filtros (bandpass)", ms: "30 – 500 Hz (cortical) / 30 – 1500 Hz (perif.)", mi: "30 – 500 Hz (cortical) / 30 – 1500 Hz (perif.)" },
      { param: "Base de tiempo", ms: "50 ms (5 ms/div)", mi: "100 ms (10 ms/div)" },
      { param: "Promediaciones", ms: "100 – 300 sweeps (rápida actualización)", mi: "150 – 500 sweeps" },
      { param: "Montajes estándar", ms: "CPc–Fz, CPc–CPi, C5S–Fz, EPi–EPc", mi: "CPz–Fz, CPi–CPc, C5S–Fz (subcort.), PF" }
    ],
    waves: [
      { nervio: "Mediano (MS)", onda: "N9", latencia: "~9 – 10 ms", montaje: "EPi – EPc (Punto de Erb)", generador: "Troncos del plexo braquial (control periférico; detecta malposición del brazo)" },
      { nervio: "Mediano (MS)", onda: "N13", latencia: "~13 ms", montaje: "C5S – Fz (o AC)", generador: "Interneuronas del asta dorsal cervical (C5–C6)" },
      { nervio: "Mediano (MS)", onda: "P14 / N18", latencia: "14 / 18 ms", montaje: "CPi – Fz / C5S – Fz", generador: "P14: lemnisco medial caudal (campo lejano); N18: tallo cerebral / núcleo cuneiforme" },
      { nervio: "Mediano (MS)", onda: "N20 / P25", latencia: "19 – 21 ms", montaje: "CPc – Fz / CPc – CPi", generador: "Corteza somatosensorial primaria S1 (área 3b, giro postcentral contralateral)" },
      { nervio: "Tibial Post. (MI)", onda: "PF (N8)", latencia: "~8 – 9 ms", montaje: "Fosa Poplítea", generador: "Nervio tibial en hueco poplíteo (control técnico de estimulación periférica)" },
      { nervio: "Tibial Post. (MI)", onda: "LP / N22", latencia: "~20 – 22 ms", montaje: "T12S / L1S – Cresta Ilíaca", generador: "Potencial postsináptico del cono medular / asta dorsal lumbar" },
      { nervio: "Tibial Post. (MI)", onda: "P31 / N34", latencia: "31 / 34 ms", montaje: "C5S – Fz / Fpz – C5S", generador: "Lemnisco medial caudal / tallo cerebral (resistente a anestésicos)" },
      { nervio: "Tibial Post. (MI)", onda: "P37 / N45", latencia: "37 – 42 ms", montaje: "CPz – Fz / CPi – CPc", generador: "Corteza S1 mesial (lobulillo paracentral); localización paradójica ipsilateral frecuente" }
    ],
    alarmRules: [
      "Criterio clásico 50/10 (ACNS/ASNM): Disminución de amplitud > 50% (pico a pico) y/o prolongación de latencia > 10% respecto a la línea basal post-posicionamiento, sostenida en al menos 2 promedios consecutivos.",
      "Diferenciación topográfica inmediata: Si caen N20 y P37 bilateralmente con preservación de P14/P31 → sospechar causa sistémica/anestésica (bolo propofol, aumento de halogenado, hipotensión o hipotermia).",
      "Si cae el N9 (Erb) en un solo brazo → sospechar tracción del plexo braquial o compresión axilar/cubital por posicionamiento (descartar antes de atribuir a lesión medular).",
      "Si se preservan PESS de MS pero caen PESS de MI bilateralmente → lesión probable en médula torácica (tracción por corrección de escoliosis, isquemia o compresión)."
    ]
  },

  /* ------------------------------------------------------------------------
     2. POTENCIALES EVOCADOS MOTORES (PEM / tcMEP y Onda D)
     ------------------------------------------------------------------------ */
  mep: {
    id: "mep",
    badge: "PEM / tcMEP",
    title: "Potenciales Evocados Motores (PEM) y Onda D",
    subtitle: "Vía corticoespinal descendente. Evaluación directa y en tiempo real de la integridad funcional motora desde la corteza precentral hasta el músculo efector.",
    image: "assets/mep-pathway.jpg",
    plateCaption: "Lámina 2 — Tracto corticoespinal (estimulación eléctrica transcraneal multipulso, decusación piramidal, electrodo epidural de Onda D y registro mMEP).",
    kpis: [
      { label: "Estímulo", value: "Tren 5–7 pulsos" },
      { label: "ISI / Frec.", value: "2–4 ms (250–500 Hz)" },
      { label: "Anestesia", value: "TIVA · TOF 4/4" },
      { label: "Alarma Onda D", value: "Caída > 50%" }
    ],
    pins: [
      {
        num: 1, x: 60, y: 13, kind: "pin-motor",
        title: "Electrodos en Sacacorchos (Corkscrew C1/C2 o C3/C4)",
        tag: "Estimulación Anódica Transcraneal",
        desc: "C1–C2 (1–2 cm anterior a C1/C2, montaje M1/M2) genera menor movimiento corporal y es ideal para MI; C3–C4 (M3/M4) ofrece mayor reclutamiento de MS y cara. El ánodo despolariza preferentemente la corteza subyacente."
      },
      {
        num: 2, x: 57, y: 19, kind: "pin-motor",
        title: "Corteza Motora Primaria (Giro Precentral, Área 4)",
        tag: "Células Piramidales de Betz",
        desc: "Generación de ondas D (activación axonal directa en sustancia blanca subcortical) y ondas I (activación trans-sináptica). Los trenes multipulso permiten sumación temporal para vencer la inhibición anestésica."
      },
      {
        num: 3, x: 53, y: 32, kind: "pin-motor",
        title: "Corona Radiada y Brazo Posterior de Cápsula Interna",
        tag: "Vía Piramidal Profunda · ACM / A. Coroidea Ant.",
        desc: "Alta densidad de axones motores. A intensidades muy altas (>400–500 V) la corriente puede activar directamente axones en cápsula interna o tronco, generando falsos negativos en cirugías corticales."
      },
      {
        num: 4, x: 50, y: 55, kind: "pin-motor",
        title: "Decusación Piramidal (Bulbo Raquídeo)",
        tag: "85–90% Cruza al Tracto Corticoespinal Lateral",
        desc: "Cruce anatómico de las fibras motoras hacia el cordón lateral contralateral. Por ello, el ánodo en hemisferio derecho evoca mMEP predominantemente en hemicuerpo izquierdo."
      },
      {
        num: 5, x: 55, y: 73, kind: "pin-teal",
        title: "Electrodo Epidural de Onda D (D-Wave)",
        tag: "Registro Axonal Directo · Insensible a BNM",
        desc: "Catéter de 2–3 contactos colocado por el cirujano en espacio epidural/subdural caudal a la lesión (columna cervical/torácica). Se obtiene con pulso único (sin tren), NO produce movimiento y predice con alta precisión el pronóstico motor a largo plazo."
      },
      {
        num: 6, x: 47, y: 82, kind: "pin-motor",
        title: "Motoneurona Alfa en Asta Anterior Medular",
        tag: "Sinapsis Cortico-Motoneuronal · Sensible a Anestesia",
        desc: "Requiere sumación temporal de las ondas I y D para alcanzar el umbral de disparo. Es el sitio más vulnerable a gases halogenados, hipotensión medular (arteria espinal anterior) y bolos de propofol."
      },
      {
        num: 7, x: 25, y: 76, kind: "pin-warn",
        title: "Registro mMEP Miembro Superior (APB / FDI / ADM)",
        tag: "Eminencia Tenar (C8–T1) · Control MS",
        desc: "El abductor corto del pulgar (APB) y el primer interóseo dorsal poseen alta representación cortical, siendo músculos muy fiables para control en cirugía cervical, supratentorial y como control superior en columna torácica."
      },
      {
        num: 8, x: 78, y: 84, kind: "pin-warn",
        title: "Registro mMEP Miembro Inferior (AH / TA)",
        tag: "Abductor del Hallux (S1–S2) · Tibial Ant. (L4–L5)",
        desc: "El abductor del hallux (AH) presenta el umbral de estimulación más bajo en miembro inferior y alta reproducibilidad; siempre acompañarlo de tibial anterior (TA) y cuádriceps/gastrocnemio según nivel quirúrgico."
      }
    ],
    parameters: [
      { param: "Electrodos estimulación", mMep: "Corkscrew en C1–C2 / C3–C4 (o M3–M4, Cz–Fz)", dwave: "C1–C2 o C3–C4 (mismo montaje craneal)" },
      { param: "Tren de pulsos", mMep: "5 – 7 pulsos (rango 3 – 9 pulsos)", dwave: "Pulso único (1 pulso) a 0.5 – 2 Hz" },
      { param: "Duración de pulso", mMep: "50 – 75 µs (hasta 500 µs en equipos corriente cte.)", dwave: "50 – 500 µs" },
      { param: "Intervalo interpulso (ISI)", mMep: "2.0 – 4.0 ms (frecuencia interna 250 – 500 Hz)", dwave: "No aplica (pulso único)" },
      { param: "Intensidad", mMep: "100 – 600 V (o 80 – 200 mA); usar mínimo supramáximo", dwave: "100 – 300 V (promediar 5–20 barridos)" },
      { param: "Filtros y ventana", mMep: "30 – 1500 / 3000 Hz · Ventana 100 ms", dwave: "100 – 3000 Hz · Ventana 20 ms" },
      { param: "Bloqueo Neuromuscular", mMep: "Evitar tras intubación (verificar TOF 4/4)", dwave: "Insensible a BNM y anestésicos" }
    ],
    alarmMatrix: [
      {
        contexto: "Cirugía de Columna / Deformidad (Escoliosis)",
        criterio: "Pérdida completa ('todo o nada'), caída de amplitud ≥ 80% o aumento de umbral ≥ 100 V (sin causa anestésica/sistémica).",
        interpretacion: "Alto riesgo de isquemia de arteria espinal anterior o tracción medular. Elevar PAM (>85 mmHg), revisar corrección/implantes y verificar hemoglobina/anestesia."
      },
      {
        contexto: "Tumor Intramedular (mMEP + Onda D)",
        criterio: "mMEP ausente + Onda D > 50% basal → déficit motor transitorio probable (recuperable). Onda D < 50% basal → riesgo alto de paraplejía/déficit permanente.",
        interpretacion: "La combinación mMEP + Onda D es el estándar de oro en tumores intramedulares (Sala/Deletis): permite continuar resección si la Onda D permanece > 50%."
      },
      {
        contexto: "Cirugía Supratentorial / Vascular Cerebral",
        criterio: "Caída persistente de amplitud > 50% (con estimulación cercana al umbral) o pérdida completa de respuesta contralateral.",
        interpretacion: "Indica compromiso de arteria coroidea anterior, lenticuloestriadas o retracción sobre cápsula interna/corteza motora. Evitar voltajes excesivos que salten la corteza."
      }
    ],
    safety: [
      "Protector bucal blando bilateral (gasas enrolladas entre molares a ambos lados): la mordedura de lengua/labio es la complicación más frecuente (~0.2–0.6%). Nunca usar cánula de Guedel rígida sola.",
      "Contraindicaciones relativas (valorar riesgo-beneficio): epilepsia refractaria, marcapasos/DAI, estimulador cerebral profundo (DBS), implante coclear, defectos óseos craneales extensos o derivaciones bajo el electrodo.",
      "Coordinar siempre con el cirujano antes de disparar en microcirugía delicada (el disparo genera una sacudida muscular breve).",
      "Mantener plano anestésico estable con TIVA (propofol + remifentanilo); evitar bolos súbitos y mantener halogenados en 0 MAC (máximo < 0.3–0.5 MAC si imprescindible)."
    ]
  },

  /* ------------------------------------------------------------------------
     3. EMG ESTIMULADA / DESENCADENADA (tEMG)
     ------------------------------------------------------------------------ */
  temg: {
    id: "temg",
    badge: "tEMG",
    title: "Electromiografía Estimulada (tEMG / Triggered EMG)",
    subtitle: "Evaluación de la integridad de la pared cortical pedicular, mapeo de raíces nerviosas, plexo lumbar (XLIF) y nervios craneales mediante estimulación eléctrica directa.",
    image: "assets/temg-pedicle.jpg",
    plateCaption: "Lámina 3 — Comparativa axial vertebral en tEMG: tornillo pedicular izquierdo íntegro aislado por hueso cortical vs. brecha medial derecha con fuga de corriente a la raíz nerviosa y registro CMAP.",
    kpis: [
      { label: "Polaridad Sonda", value: "Monopolar Catódica (-)" },
      { label: "Pulso / Frec.", value: "100–200 µs · 1–3 Hz" },
      { label: "Umbral Lumbar", value: "> 10–12 mA Seguro" },
      { label: "Requisito BNM", value: "TOF 4/4 (Sin BNM)" }
    ],
    pins: [
      {
        num: 1, x: 39, y: 47, kind: "pin-teal",
        title: "Tornillo Pedicular Íntegro (Cortical Medial Intacta)",
        tag: "Alta Impedancia Ósea · Umbral > 10–12 mA",
        desc: "El hueso cortical sano ofrece alta resistencia eléctrica, aislando el tornillo de la raíz nerviosa. No se obtiene CMAP a intensidades bajas (típicamente >10–12 mA en lumbar)."
      },
      {
        num: 2, x: 60, y: 46, kind: "pin-motor",
        title: "Brecha de Cortical Medial del Pedículo",
        tag: "Baja Resistencia · Fuga de Corriente",
        desc: "La fractura o perforación de la pared medial/inferior crea una vía de baja impedancia. La corriente escapa directamente al espacio epidural y despolariza la raíz adyacente a baja intensidad (<6–8 mA)."
      },
      {
        num: 3, x: 69, y: 59, kind: "pin-warn",
        title: "Sonda de Estimulación Monopolar (Cátodo)",
        tag: "Punta Esférica · Corriente Constante (mA)",
        desc: "Se aplica sobre el vástago/cuerpo del tornillo (evitar cabezales poliaxiales de titanio anodizado de alta impedancia si no hay contacto directo; verificar siempre flujo de corriente en el monitor)."
      },
      {
        num: 4, x: 50, y: 50, kind: "pin-sensory",
        title: "Saco Dural y Raíces de Cola de Caballo",
        tag: "Canal Espinal Central",
        desc: "Contiene las raíces descendentes y el LCR. La presencia de líquido abundante o sangre sobre el tornillo puede derivar corriente (shunting) y producir falsos negativos si no se aspira el campo."
      },
      {
        num: 5, x: 66, y: 43, kind: "pin-warn",
        title: "Raíz Nerviosa Adyacente (Saliente / Descendente)",
        tag: "Despolarización Directa < 4–5 mA",
        desc: "Raíz en riesgo inmediato ante brecha medial o inferior del pedículo. En raíces con radiculopatía crónica severa el umbral real puede elevarse (>10 mA incluso con contacto directo → realizar control directo de raíz)."
      },
      {
        num: 6, x: 78, y: 72, kind: "pin-teal",
        title: "Músculo Diana del Miotoma (Registro CMAP)",
        tag: "Agujas Subdérmicas Pares · 10–3000 Hz",
        desc: "Registra el potencial de acción muscular compuesto (CMAP) desencadenado en el miotoma correspondiente al nivel vertebral probado (ej. L4 vasto medial/TA, L5 TA/EHL, S1 gastrocnemio)."
      }
    ],
    thresholds: [
      { region: "Tornillo Pedicular Lumbar (L1–S1)", seguro: "> 10 – 12 mA", precaucion: "6 – 10 mA (Palpar trayecto)", alerta: "< 6 mA (Brecha probable) / < 4 mA (Contacto directo)" },
      { region: "Tornillo Pedicular Torácico (T2–T12)", seguro: "> 6 – 10 mA", precaucion: "5 – 6 mA (Revisar fluoroscopia/palpación)", alerta: "< 5 – 6 mA (Alta sospecha brecha medial; registrar rectos abdominales/intercostales)" },
      { region: "Acceso Lateral Transpsoas (XLIF/LLIF)", seguro: "> 10 mA (Lejos del plexo)", precaucion: "5 – 10 mA (Proximidad al plexo lumbar)", alerta: "< 5 mA (Muy próximo a nervio femoral/L4 — reposicionar dilatador)" },
      { region: "Nervio Facial (VII) / Pares Craneales", seguro: "Umbral proximal ≤ 0.05–0.1 mA post-resección", precaucion: "Umbral 0.2–0.5 mA (Neuropraxia leve)", alerta: "Ausencia respuesta a > 0.5–1.0 mA o caída relación Proximal/Distal > 80%" },
      { region: "Raíces Sacras / Filum Terminale (Médula Anclada)", seguro: "Filum no evoca EMG a > 3–5 mA", precaucion: "Respuesta > 1–2 mA (Verificar propagación)", alerta: "Respuesta a 0.1–1.0 mA = Raíz funcional (NO seccionar)" }
    ],
    pitfalls: [
      { tipo: "Falso Negativo (Umbral falsamente alto)", causas: "Bloqueo neuromuscular residual (TOF < 4/4), radiculopatía crónica severa o neuropatía diabética, fuga de corriente por sangre/solución salina (shunting), contacto deficiente en cabeza poliaxial recubierta de óxido de titanio." },
      { tipo: "Falso Positivo (Umbral falsamente bajo)", causas: "Hueso severamente osteoporótico de baja resistencia eléctrica, pedículo muy estrecho con cortical delgada intacta, estimulación de rama dorsal sensitiva/muscular paravertebral." },
      { tipo: "Regla de Oro en tEMG", causas: "Verificar siempre que el equipo entregue realmente la corriente programada (mA entregados = mA solicitados) y comprobar TOF 4/4 antes de interpretar cualquier tornillo como 'seguro'." }
    ]
  },

  /* ------------------------------------------------------------------------
     4. EMG LIBRE / ESPONTÁNEA (fEMG)
     ------------------------------------------------------------------------ */
  femg: {
    id: "femg",
    badge: "fEMG",
    title: "Electromiografía Libre / Espontánea (fEMG)",
    subtitle: "Vigilancia continua en tiempo real de la irritación mecánica, térmica o isquémica de raíces espinales, nervios periféricos y pares craneales sin necesidad de estímulo externo.",
    image: "assets/femg-neurotonic.jpg",
    plateCaption: "Lámina 4 — Base neuroanatómica de la fEMG: compresión y tracción del nervio facial (VII) en ángulo pontocerebeloso (izq.) y unidad motora espinal bajo tracción radicular con registro intramuscular (der.).",
    kpis: [
      { label: "Filtros", value: "10–30 a 3000 Hz" },
      { label: "Sensibilidad", value: "50 – 200 µV/div" },
      { label: "Signo Crítico VII", value: "Trenes A (>10 s)" },
      { label: "Requisito BNM", value: "Sin BNM (TOF 4/4)" }
    ],
    pins: [
      {
        num: 1, x: 31, y: 30, kind: "pin-sensory",
        title: "Separador Cerebeloso en Ángulo Pontocerebeloso",
        tag: "Tracción Indirecta · Vigilancia Continua",
        desc: "La retracción prolongada del hemisferio cerebeloso puede estirar los pares VII y VIII en la cisterna pontocerebelosa, generando descargas sostenidas o cambios simultáneos en PEATC."
      },
      {
        num: 2, x: 34, y: 60, kind: "pin-motor",
        title: "Nervio Facial (VII) Comprimido / Irritado por Lesión",
        tag: "Zona de Alto Riesgo · Trenes A de Romstöck",
        desc: "En schwannomas vestibulares y tumores de APC, el VII par suele estar aplanado sobre la cápsula tumoral. La disección brusca o el calor del bipolar inducen trenes sinusoidales de alta frecuencia (60–210 Hz)."
      },
      {
        num: 3, x: 59, y: 33, kind: "pin-teal",
        title: "Motoneurona Alfa en Asta Anterior Medular",
        tag: "Origen de la Unidad Motora",
        desc: "Integra señales descendentes y mantiene la estabilidad de membrana del axón motor. En plano anestésico superficial pueden aparecer descargas rítmicas bilaterales difusas (NO focales)."
      },
      {
        num: 4, x: 74, y: 51, kind: "pin-warn",
        title: "Tracción Mecánica Axonal (Separador Radicular)",
        tag: "Despolarización Ectópica · Descargas Neurotónicas",
        desc: "La compresión, estiramiento, irrigación fría o calor abren canales de Na+ mecanosensibles en los nodos de Ranvier, disparando trenes ectópicos hacia el músculo. ¡Ojo!: una sección limpia con bisturí puede ser eléctricamente SILENTE."
      },
      {
        num: 5, x: 82, y: 74, kind: "pin-teal",
        title: "Placas Motoras (Unión Neuromuscular)",
        tag: "Sensible a Relajantes (BNM)",
        desc: "Cualquier relajante neuromuscular bloquea los receptores nicotínicos e impide detectar irritación radicular en la fEMG, enmascarando lesiones activas."
      },
      {
        num: 6, x: 88, y: 56, kind: "pin-sensory",
        title: "Electrodos Intramusculares Pares (Bipolar)",
        tag: "Registro Continuo + Audio en Quirófano",
        desc: "Electrodos de aguja subdérmica/intramuscular colocados a 1–2 cm de separación en cada músculo clave (orbicular ojos/labios/mentoniano para VII; miotomas específicos en columna). El audio permite retroalimentación instantánea al cirujano."
      }
    ],
    patterns: [
      {
        nombre: "Línea Basal Silente",
        morfologia: "Trazado isoeléctrico (< 20 µV de ruido térmico), sin potenciales de unidad motora.",
        significado: "Reposo fisiológico esperado bajo anestesia adecuada sin irritación nerviosa activa. Nota: también puede observarse tras sección nerviosa completa o bloqueo neuromuscular (confirmar siempre TOF y tEMG).",
        riesgo: "Bajo / Normal",
        clase: "impact-low"
      },
      {
        nombre: "Espigas Aisladas / Brotes Fásicos (Phasic Bursts)",
        morfologia: "Descargas breves (< 200–500 ms), sincrónicas con el contacto de instrumentos, irrigación fría o disección suave. Ceden al retirar el estímulo.",
        significado: "Indican cercanía al nervio/raíz ('aviso de proximidad'). Rara vez producen déficit postoperatorio si la maniobra es gentil.",
        riesgo: "Aviso de Proximidad",
        clase: "impact-info"
      },
      {
        nombre: "Descargas Neurotónicas Tónicas Sostenidas",
        morfologia: "Actividad de alta frecuencia y duración prolongada (> 1–2 segundos hasta varios minutos) que persiste tras cesar la manipulación.",
        significado: "Secundarias a tracción mantenida, compresión por retractor, calor de electrocauterio o isquemia local. Comunicar de inmediato al cirujano para liberar tracción e irrigar con solución salina tibia.",
        riesgo: "Alto Riesgo Neural",
        clase: "impact-mod"
      },
      {
        nombre: "Trenes A de Romstöck (A-Trains — Nervio Facial)",
        morfologia: "Trenes sinusoidales regulares de muy alta frecuencia (60–210 Hz), amplitud 100–200 µV, inicio y final súbitos (sonido metálico/de bombardero).",
        significado: "Predictor altamente específico de lesión del nervio facial en cirugía de ángulo pontocerebeloso. Un tiempo acumulado ('train time') > 10 segundos correlaciona fuertemente con paresia facial postoperatoria.",
        riesgo: "Crítico (Paresia VII)",
        clase: "impact-high"
      },
      {
        nombre: "Artefactos (Electrocauterio, 50/60 Hz, Plano Superficial)",
        morfologia: "Electrocauterio: saturación masiva simultánea en todos los canales. 60 Hz: onda sinusoidal fija. Plano superficial: actividad progresiva bilateral y simétrica no ligada a la maniobra quirúrgica.",
        significado: "No confundir con irritación focal. Verificar tierra (ground), cables trenzados, silenciador automático de cauterio (mute box) y profundidad anestésica.",
        riesgo: "No Neural / Técnico",
        clase: "impact-low"
      }
    ]
  },

  /* ------------------------------------------------------------------------
     5. PRUEBAS ESPECIALES EN MNIO (7 LÁMINAS INDIVIDUALES 1-A-1)
     ------------------------------------------------------------------------ */
  special: {
    id: "special",
    badge: "Pruebas Especiales",
    title: "Pruebas Especiales en MNIO",
    subtitle: "Técnicas neurofisiológicas especializadas para localización funcional cortical/subcortical, pares craneales, tronco encefálico, arco sacro y respuestas tardías. Cada prueba cuenta con su propia lámina anatómica y trazado sincronizado.",
    image: "assets/special-phase.jpg",
    kpis: [
      { label: "Surco Central", value: "Inversión N20/P20" },
      { label: "Subcortical TCE", value: "Cátodo (−) · 1 mA≈1 mm" },
      { label: "Alarma PEATC", value: "Onda V > 1.0 ms" },
      { label: "LSR / Tardías", value: "LSR · Onda F · Refl. H" }
    ],
    plates: {
      phase: {
        image: "assets/special-phase.jpg",
        title: "Inversión de Fase — Localización del Surco Central (N20 / P20)",
        plateCaption: "Lámina 5.1 — Tira subdural de 6 contactos perpendicular al surco central (contactos 1–3 sobre giro precentral P20; contactos 4–6 sobre giro postcentral N20) con estímulo del nervio mediano contralateral.",
        pins: [
          { num: 1, x: 27, y: 84, kind: "pin-sensory", title: "Estimulación Nervio Mediano Contralateral (Muñeca)", tag: "20–35 mA · 200–300 µs · 3.1–4.7 Hz", desc: "Se estimula el nervio mediano contralateral a la craneotomía para generar una respuesta somatosensorial cortical robusta de gran amplitud en el área de la mano (S1)." },
          { num: 2, x: 56, y: 74, kind: "pin-sensory", title: "Vía Somatosensorial Ascendente (Tálamo VPL → S1)", tag: "Llegada a Área 3b (~20 ms)", desc: "La aferencia sensitiva alcanza la pared posterior del surco central (área 3b de Brodmann), generando un dipolo eléctrico tangencial horizontal." },
          { num: 3, x: 61, y: 34, kind: "pin-motor", title: "Giro Precentral — Corteza Motora Primaria (P20)", tag: "Contactos 1–3 · Polaridad Positiva (Hacia abajo)", desc: "Los contactos situados por delante del surco central registran el polo positivo (P20/P22) del dipolo tangencial, identificando la corteza motora primaria." },
          { num: 4, x: 65, y: 38, kind: "pin-warn", title: "Surco Central de Rolando (Inversión de Fase)", tag: "Exactamente entre Contactos 3 y 4", desc: "El cambio abrupto de polaridad (de P20 a N20) entre dos contactos adyacentes marca con precisión milimétrica la ubicación funcional del surco central, incluso con distorsión tumoral." },
          { num: 5, x: 69, y: 40, kind: "pin-sensory", title: "Giro Postcentral — Corteza S1 Área 3b (N20)", tag: "Contactos 4–6 · Polaridad Negativa (Hacia arriba)", desc: "Los contactos posteriores al surco central registran el pico negativo clásico N20 (~19–21 ms) de máxima amplitud." },
          { num: 6, x: 73, y: 44, kind: "pin-teal", title: "Tira Subdural Translúcida de 6 Contactos", tag: "Referencia a Fz o Mastoides · 50–100 sweeps", desc: "Debe colocarse perpendicular al eje del surco central supuesto. Si no se observa inversión de fase, rotar la tira 90° o desplazarla 1–2 cm." }
        ]
      },
      dcs: {
        image: "assets/special-subcortical.jpg",
        title: "Mapeo Cortical y Subcortical — Motor (TCE) y Lenguaje",
        plateCaption: "Lámina 5.2 — Resección tumoral con tira subdural (dcMEP/ECoG), sonda/aspirador monopolar catódico (−) midiendo proximidad al tracto corticoespinal (1 mA ≈ 1 mm), fascículos del lenguaje (AF/SLF e IFOF) y registro mMEP contralateral.",
        pins: [
          { num: 1, x: 11, y: 29, kind: "pin-warn", title: "Electrodo de Retorno Remoto (Ánodo + en Subcorteza)", tag: "Aguja Subdérmica en Fz / Borde Frontal Contralateral", desc: "En estimulación monopolar subcortical, la sonda es CÁTODO (−) y esta aguja remota actúa como ÁNODO (+). Colocarlo en Fz o cuero cabelludo contralateral garantiza un campo radial limpio." },
          { num: 2, x: 41, y: 16, kind: "pin-sensory", title: "Tira Subdural Cortical (4 Contactos — dcMEP + ECoG)", tag: "Giro Precentral · Monitoreo Continuo e Isquemia", desc: "Tras localizar el giro precentral por inversión de fase, la tira queda fija para disparar dcMEP continuos (detecta isquemia de arterias perforantes) y registrar ECoG en vivo para alertar de postdescargas." },
          { num: 3, x: 29, y: 36, kind: "pin-warn", title: "Cavidad de Resección y Margen Tumoral Profundo", tag: "Brain Shift · Aspirar Sangre/LCR antes de Mapear", desc: "El desplazamiento cerebral intraoperatorio (brain shift) limita la neuronavegación; el mapeo subcortical en tiempo real define el límite funcional verdadero. Secar sangre/LCR evita shunting." },
          { num: 4, x: 35, y: 38, kind: "pin-motor", title: "Sonda / Aspirador Monopolar Catódico (−) y Halo Eléctrico", tag: "Taniguchi 5 pulsos · 0.5 ms · 250–500 Hz · 1 mA ≈ 1 mm", desc: "La sonda monopolar (o aspirador dinámico continuo a 1–2 Hz) genera una esfera de corriente isotrópica. Con polaridad catódica (−) despolariza nodos de Ranvier del TCE a razón aproximada de 1 mA ≈ 1 mm." },
          { num: 5, x: 46, y: 45, kind: "pin-motor", title: "Tracto Corticoespinal (Corona Radiada → Cápsula Interna)", tag: "Somatotopía: Medial (MI) · Medio (MS) · Lateral (Cara)", desc: "Las fibras convergen en embudo hacia el brazo posterior de la cápsula interna. En cápsula interna un umbral de 2–3 mA exige detener la resección por riesgo alto de hemiplejía." },
          { num: 6, x: 56, y: 44, kind: "pin-teal", title: "Fascículo Arqueado / SLF (Vía Dorsal del Lenguaje)", tag: "Bipolar 50/60 Hz Despierto · Fonología / Articulación", desc: "Conecta áreas temporales posteriores con corteza frontal inferior/premotora. Su estimulación bipolar (2–6 mA) en paciente despierto induce parafasias fonológicas, fallo de repetición o anartria." },
          { num: 7, x: 56, y: 58, kind: "pin-sensory", title: "Fascículo Fronto-Occipital Inferior — IFOF (Vía Ventral)", tag: "Bipolar 50/60 Hz Despierto · Red Semántica", desc: "Recorre la cápsula externa hacia el lóbulo frontal. Su estimulación provoca parafasias semánticas durante tareas de denominación de imágenes." },
          { num: 8, x: 70, y: 76, kind: "pin-teal", title: "Registro mMEP Miembro Superior (APB / FDI / Deltoides)", tag: "Contralateral · Agujas Subdérmicas Pares · TOF 4/4", desc: "APB y primer interóseo dorsal tienen la mayor representación motora y umbral más bajo; acompañar con músculos proximales y cara según somatotopía." },
          { num: 9, x: 91, y: 58, kind: "pin-teal", title: "Registro mMEP Miembro Inferior (Tibial Ant. / Abductor Hallux)", tag: "Fibras Mediales del TCE · Tumores Parasagitales", desc: "Esencial en lesiones frontoparietales mediales o parasagitales. Registrar cuádriceps, tibial anterior y abductor del hallux contralateral." }
        ]
      },
      baep: {
        image: "assets/special-baep.jpg",
        title: "PEATC / BAEP — Vía Auditiva de Tronco Encefálico (Ondas I–V)",
        plateCaption: "Lámina 5.3 — Estímulo acústico por auricular de inserción, cóclea, nervio vestibulococlear (VIII) y relevos auditivos de tronco encefálico hasta el colículo inferior con derivación A1/A2–Cz.",
        pins: [
          { num: 1, x: 18, y: 66, kind: "pin-warn", title: "Auricular de Inserción Acústico (Transductor)", tag: "Clicks 100 µs · 90–100 dB nHL · 11.1–33.1 Hz", desc: "Inserto de espuma en el conducto auditivo externo. Sellar con apósito impermeable para evitar entrada de antiséptico y comprobar que el tubo acústico no quede acodado." },
          { num: 2, x: 44, y: 58, kind: "pin-teal", title: "Cóclea y Porción Distal del VIII Par — Onda I", tag: "Latencia ~1.5–1.8 ms · Ipsilateral", desc: "Generador de la Onda I (potencial de acción compuesto del nervio auditivo distal). Su pérdida súbita indica isquemia coclear (arteria laberíntica) o problema técnico del auricular." },
          { num: 3, x: 56, y: 50, kind: "pin-teal", title: "Porción Proximal del VIII Par — Onda II", tag: "Ángulo Pontocerebeloso · Latencia ~2.7 ms", desc: "Zona altamente vulnerable a retracción cerebelosa o disección de schwannomas vestibulares y descompresión microvascular." },
          { num: 4, x: 71, y: 63, kind: "pin-sensory", title: "Núcleo Coclear y Complejo Olivar Superior — Onda III", tag: "Puente Caudal · Latencia ~3.7–3.9 ms", desc: "Primer relevo central y decusación en el cuerpo trapezoide. El intervalo interpico I–III vigila específicamente la porción cisternal del VIII par." },
          { num: 5, x: 80, y: 54, kind: "pin-sensory", title: "Lemnisco Lateral Ascendente — Onda IV", tag: "Puente Rostral · Latencia ~4.8–5.0 ms", desc: "Tracto auditivo ascendente hacia el mesencéfalo; frecuentemente fusionado como complejo IV–V." },
          { num: 6, x: 78, y: 39, kind: "pin-motor", title: "Colículo Inferior (Mesencéfalo Dorsal) — Onda V", tag: "Alarma Crítica: Retraso ≥ 1.0 ms o Caída ≥ 50 %", desc: "Onda más robusta y principal marcador de vigilancia intraoperatoria (latencia basal ~5.5–6.0 ms). Retraso ≥ 0.5 ms = alerta temprana para suavizar retracción." },
          { num: 7, x: 54, y: 12, kind: "pin-warn", title: "Electrodos de Registro Craneal (A1/A2 – Cz)", tag: "100–3000 Hz · 500–2000 promediaciones · 10–15 ms", desc: "Derivación de campo lejano entre lóbulo auricular/mastoides ipsilateral (A1/A2) y vértex (Cz), con enmascaramiento de ruido blanco contralateral a 60 dB." }
        ]
      },
      bcr: {
        image: "assets/special-bcr.jpg",
        title: "Reflejo Bulbocavernoso (BCR) — Integridad del Arco Sacro S2–S4",
        plateCaption: "Lámina 5.4 — Circuito sacro S2–S4 del BCR: estímulo aferente pudendo (azul) → sinapsis en cono medular (núcleo de Onuf) → eferente motor pudendo (carmesí) → registro bilateral en esfínter anal externo.",
        pins: [
          { num: 1, x: 50, y: 21, kind: "pin-warn", title: "Cono Medular y Núcleo de Onuf (Segmentos S2–S4)", tag: "Centro Integrador Reflejo · Muy Sensible a Halogenados", desc: "Integra la aferencia sensitiva pudenda con las motoneuronas somáticas esfinterianas. Requiere TIVA estricta (Propofol + Remifentanilo) sin bloqueadores neuromusculares." },
          { num: 2, x: 50, y: 47, kind: "pin-teal", title: "Cola de Caballo y Raíces Sacras S2–S4", tag: "Médula Anclada · Lipoma del Cono · Tumores Sacros", desc: "Las raíces sacras descienden por el conducto lumbosacro. Su tracción o lesión durante la liberación de médula anclada provoca caída o abolición inmediata del BCR." },
          { num: 3, x: 57, y: 63, kind: "pin-sensory", title: "Rama Aferente Sensitiva del Nervio Pudendo", tag: "N. Dorsal del Pene / Clítoris → Raíz Dorsal S2–S4", desc: "Conduce el tren de estímulos multipulso desde el electrodo perineal hasta el cono medular." },
          { num: 4, x: 43, y: 65, kind: "pin-motor", title: "Rama Eferente Motora Somática del Nervio Pudendo", tag: "Raíz Ventral S2–S4 → Piso Pélvico", desc: "Conduce la descarga refleja descendente hacia la musculatura estriada del esfínter anal externo y bulbocavernoso." },
          { num: 5, x: 50, y: 92, kind: "pin-sensory", title: "Electrodo Estimulador Dorsal (Pene / Clítoris)", tag: "Tren 4–5 pulsos · 0.5 ms · ISI 3 ms · 20–40 mA", desc: "Electrodos superficiales/anillo en dorso del pene o clítoris/labios mayores para evocar el reflejo de forma reproducible bajo anestesia." },
          { num: 6, x: 44, y: 84, kind: "pin-teal", title: "Esfínter Anal Externo (EAE) — Registro Bilateral", tag: "Latencia Basal 30–40 ms · Valor Predictivo Neg. >95 %", desc: "Agujas subdérmicas pares bilaterales (30–1500 Hz, ventana 100 ms). La preservación del BCR al final de la cirugía predice continencia esfinteriana intacta." }
        ]
      },
      lsr: {
        image: "assets/special-lsr.jpg",
        title: "Lateral Spread Response (LSR / AMR) — Espasmo Hemifacial",
        plateCaption: "Lámina 5.5 — Descompresión microvascular del VII par: compresión por asa de AICA en zona REZ, transmisión efáptica cruzada, estímulo en rama cigomática y registro bicanal (orbicular ojos + mentoniano).",
        pins: [
          { num: 1, x: 29, y: 44, kind: "pin-motor", title: "Conflicto Neurovascular en Zona REZ (AICA – VII Par)", tag: "Descompresión Microvascular (DMV)", desc: "Compresión pulsátil de la zona de entrada de la raíz (REZ) del nervio facial por un asa arterial (AICA, PICA o vertebral), causante de desmielinización focal y espasmo hemifacial." },
          { num: 2, x: 34, y: 46, kind: "pin-warn", title: "Transmisión Efáptica / Propagación Lateral Anormal", tag: "Efapsis en REZ + Hiperexcitabilidad Nuclear", desc: "El impulso eléctrico cruza anormalmente entre fibras de ramas distintas del VII par, originando la onda tardía propagada (LSR) a ~8–12 ms." },
          { num: 3, x: 56, y: 57, kind: "pin-teal", title: "Salida Estilomastoidea y Ramas del Nervio Facial", tag: "Control Técnico + fEMG y PEATC Simultáneos", desc: "Tronco facial dividiéndose en ramas periféricas. Debe vigilarse en paralelo la fEMG del VII par y los PEATC (VIII par) durante toda la cirugía de fosa posterior." },
          { num: 4, x: 65, y: 41, kind: "pin-sensory", title: "Estimulación Bipolar en Rama Cigomática", tag: "0.1–0.2 ms · 5–20 mA · 0.5–2 Hz · Sin BNM", desc: "Estímulo supramáximo en la rama cigomática/temporal (también se emplea el sentido inverso: estímulo en rama mandibular marginal → registro en orbicular de los ojos)." },
          { num: 5, x: 82, y: 41, kind: "pin-sensory", title: "Registro Directo Control — Orbicular de los Ojos", tag: "Latencia Directa ~3–4 ms (Debe permanecer intacto)", desc: "Confirma que el estímulo eléctrico se entrega correctamente en todo momento; si desaparece la LSR pero sigue intacto este canal, la abolición es real y no un fallo de estimulación." },
          { num: 6, x: 83, y: 81, kind: "pin-teal", title: "Registro LSR Propagada — Músculo Mentoniano", tag: "LSR ~8–12 ms → Abolición Sostenida Post-Teflón", desc: "Agujas subdérmicas pares registrando la respuesta anormal tardía. Su desaparición sostenida tras interponer teflón e irrigar con salino tibio predice resolución del espasmo." }
        ]
      },
      late: {
        image: "assets/special-late.jpg",
        title: "Respuestas Tardías — Onda F y Reflejo H (Circuito Tibial – Sóleo S1)",
        plateCaption: "Lámina 5.6 — Arco monosináptico S1 del Reflejo H (fibra aferente Ia azul → motoneurona alfa) y circuito motor antidrómico-ortodrómico de la Onda F con estimulación en fosa poplítea y registro en sóleo.",
        pins: [
          { num: 1, x: 31, y: 31, kind: "pin-warn", title: "Raíces Sacras S1 y Plexo Lumbosacro", tag: "Cirugía Lumbosacra · Cono Medular · SDR", desc: "Evalúa la continuidad proximal de las raíces S1 (dorsal y ventral en Reflejo H; ventral pura en Onda F), detectando compromiso radicular o shock espinal precoz." },
          { num: 2, x: 35, y: 70, kind: "pin-sensory", title: "Estimulación Nervio Tibial en Fosa Poplítea", tag: "Submáximo 1.0 ms (Reflejo H) vs. Supramáximo 0.2 ms (Onda F)", desc: "Cátodo proximal en hueco poplíteo. Para Reflejo H: pulso largo submáximo a 0.2–0.5 Hz (al subir a supramáximo desaparece por colisión antidrómica). Para Onda F: estímulo supramáximo." },
          { num: 3, x: 33, y: 84, kind: "pin-teal", title: "Registro EMG en Sóleo / Gastrocnemio Medial (S1)", tag: "Onda M (~5 ms) · Reflejo H (~30 ms) · Onda F (~48 ms)", desc: "Registra la onda M directa como control técnico y la respuesta tardía correspondiente. Caída >50 % en relación H/M máx. es alarma crítica de S1 o shock espinal." },
          { num: 4, x: 54, y: 24, kind: "pin-sensory", title: "Ganglio Dorsal y Fibra Aferente Ia (Arco Reflejo H)", tag: "Umbral Más Bajo que Fibras Motoras Alfa", desc: "Fibras mielinizadas gruesas del huso muscular que ingresan por la raíz dorsal S1. Son reclutadas selectivamente a bajas intensidades con pulsos de 0.5–1.0 ms." },
          { num: 5, x: 66, y: 34, kind: "pin-motor", title: "Sinapsis Monosináptica Ia → Motoneurona Alfa (Asta Anterior)", tag: "Centro Integrador de H y Rebote Antidrómico de F", desc: "Sitio de sinapsis del Reflejo H y de excitabilidad refleja modulada en Rizotomía Dorsal Selectiva (SDR). Sensible a anestesia profunda, halogenados y shock espinal." },
          { num: 6, x: 56, y: 41, kind: "pin-motor", title: "Raíz Ventral y Axón Motor (Circuito Onda F)", tag: "Motor Puro · Latencia y Morfología Variables", desc: "En la Onda F el estímulo supramáximo asciende antidrómicamente hasta el soma y rebota en 1–5 % de las motoneuronas; su persistencia y latencia vigilan el segmento proximal motor." }
        ]
      },
      other: {
        image: "assets/special-other.jpg",
        title: "PEV (Vía Visual + ERG) y Mapeo del Piso del 4º Ventrículo",
        plateCaption: "Lámina 5.7 — Vía visual completa con goggles LED, electrodos ERG periorbitarios y registro occipital O1/Oz/O2 (izq.), junto al mapeo monopolar de núcleos VII, IX–X y XII en la fosa romboidea (der.).",
        pins: [
          { num: 1, x: 38, y: 24, kind: "pin-warn", title: "Goggles LED Flash y Electrodos ERG Periorbitarios", tag: "Flash 1 Hz · ERG Obligatorio de Control Retiniano", desc: "Los goggles LED estimulan la retina a través de los párpados cerrados. El ERG confirma llegada luminosa: si caen PEV y ERG a la vez, se desplazaron los goggles (fallo técnico)." },
          { num: 2, x: 31, y: 49, kind: "pin-sensory", title: "Nervios Ópticos, Quiasma y Tractos Ópticos", tag: "Cirugía Selar / Hipofisaria / Base de Cráneo", desc: "Zona de máximo riesgo en adenomas hipofisarios, craneofaringiomas y meningiomas del tubérculo selar. Alarma PEV: caída >50 % de amplitud N75–P100 con ERG intacto." },
          { num: 3, x: 38, y: 65, kind: "pin-warn", title: "Radiaciones Ópticas (Asa de Meyer)", tag: "Cirugía Temporal / Parieto-Occipital", desc: "Fibras geniculocalcarinas que rodean el asta temporal y el atrio ventricular en su trayecto hacia la corteza visual." },
          { num: 4, x: 31, y: 89, kind: "pin-teal", title: "Corteza Calcarina y Electrodos Occipitales (O1, Oz, O2)", tag: "Montaje O1/Oz/O2 – Fz · TIVA Estricta", desc: "Registra el potencial cortical N75–P100–N145 (ventana 250 ms). Los PEV son extremadamente sensibles a halogenados → requieren TIVA estable." },
          { num: 5, x: 74, y: 52, kind: "pin-motor", title: "Colículo Facial (VII Par) y Sonda Monopolar", tag: "0.05–0.5 mA · 200 µs · 1–3 Hz", desc: "Las fibras del nervio facial rodean al núcleo del VI par en el piso pontino del 4º ventrículo. La sonda monopolar localiza el colículo desplazado por tumores del tronco antes de la incisión." },
          { num: 6, x: 73, y: 63, kind: "pin-teal", title: "Trígonos del Hipogloso (XII) y del Vago (IX–X)", tag: "Tubo Endotraqueal EMG (X) + Agujas Lengua (XII)", desc: "Ubicados en la fosa romboidea caudal (bulbo). Identificar sus núcleos con baja corriente (<0.5 mA) evita disfagia severa, parálisis cordal y disartria postoperatoria." }
        ]
      }
    },
    tests: [
      {
        id: "phase",
        name: "Inversión de Fase",
        short: "Surco Central (N20/P20)",
        indication: "Tumores perirolándicos, epilepsia lesional y malformaciones arteriovenosas cercanas a corteza sensitivomotora.",
        anatomy: "Dipolo tangencial en el área 3b de la pared posterior del surco central (giro postcentral): proyecta negatividad (N20) hacia posterior (corteza somatosensorial) y positividad (P20/P22) hacia anterior (corteza motora precentral).",
        params: [
          ["Electrodo", "Tira subdural de 4, 6 u 8 contactos (referencia a Fz o mastoides contralateral)"],
          ["Estímulo", "Nervio mediano contralateral (20–35 mA, 200–300 µs, 3.1–4.7 Hz)"],
          ["Filtros / Promedio", "30–500 Hz · Base de tiempo 50 ms · 50–100 promediaciones (muy rápido)"]
        ],
        criteria: "El surco central se sitúa exactamente entre el contacto con máxima negatividad a ~20 ms (N20, giro postcentral) y el contacto adyacente con máxima positividad a ~20 ms (P20, giro precentral). Confirmar siempre con estimulación motora directa.",
        pearl: "La distorsión tumoral puede desplazar el surco central varios centímetros; si la tira queda paralela al surco en lugar de perpendicular, NO se observará inversión de fase → rotar la tira 90°."
      },
      {
        id: "dcs",
        name: "Mapeo Cortical / Subcortical",
        short: "Taniguchi · Penfield · Mapeo Dinámico · ECoG",
        plate: "subcortical",
        indication: "Resección máxima segura de gliomas, cavernomas, metástasis y displasias en áreas motoras primarias, corona radiada, cápsula interna, ínsula y vías subcorticales del lenguaje (paciente dormido o despierto).",
        anatomy: "El tracto corticoespinal (TCE) desciende en abanico somatotópico desde el giro precentral (medial: miembro inferior; intermedio: mano/brazo; lateral: cara/lengua) por la corona radiada hasta concentrarse en el brazo posterior de la cápsula interna. En paralelo discurren los haces asociativos del lenguaje: vía dorsal fonológica-articulatoria (fascículo arqueado AF / SLF) y vía ventral semántica (fascículo fronto-occipital inferior IFOF).",
        params: [
          ["Monopolar Multipulso Subcortical (Taniguchi / Raabe)", "Polaridad CATÓDICA (−) en sonda/aspirador · Retorno ÁNODO (+) remoto en Fz · Tren de 5 pulsos (3–5), duración 0.5 ms (500 µs), ISI 2–4 ms (250–500 Hz), tasa 0.5–2 Hz · Corriente constante 1–20 mA (iniciar en 10–15 mA y bajar progresivamente)"],
          ["Monopolar Multipulso Cortical (Superficie)", "Polaridad ANÓDICA (+) en sonda/tira subdural · Retorno CÁTODO (−) en Fz · Tren 5 pulsos, 0.5 ms, 250–500 Hz · Ideal para confirmar giro precentral e instaurar dcMEP continuo"],
          ["Bipolar Baja Frecuencia (Penfield 50/60 Hz)", "Sonda bipolar (puntas separadas 5 mm) · Pulsos bifásicos 1 ms a 50–60 Hz durante 2–4 s · 1–6 mA en despierto (lenguaje subcortical AF/IFOF/SLF y corteza elocuente)"],
          ["Electrocorticografía (ECoG) y Registro mMEP", "ECoG continuo (1–70 Hz) desde tira subdural para vigilar postdescargas · mMEP en 8–12 músculos contralaterales (cara, MS, MI), filtros 30–3000 Hz, ventana 100 ms, TIVA estable y TOF 4/4 (SIN BNM)"]
        ],
        polarityGuide: [
          { zona: "Corteza Motora (Superficie)", polaridad: "ÁNODO (+) en sonda / tira", mecanismo: "Las células piramidales de Betz son perpendiculares a la piamadre: la corriente anódica saliente despolariza el segmento inicial axonal con menor umbral.", riesgo: "Menor riesgo de activación subcortical remota inespecífica." },
          { zona: "Sustancia Blanca Subcortical (TCE)", polaridad: "CÁTODO (−) en sonda / aspirador", mecanismo: "El cátodo despolariza directamente los nodos de Ranvier de los axones mielinizados del TCE generando un campo esférico proporcional (1 mA ≈ 1 mm).", riesgo: "ADVERTENCIA: Dejar la sonda en ÁNODO (+) en subcorteza eleva falsamente el umbral (~40–50 %), sobreestimando la distancia real al tracto." },
          { zona: "Vías del Lenguaje (AF / SLF / IFOF)", polaridad: "BIPOLAR (50/60 Hz bifásico)", mecanismo: "La sonda bipolar confina el campo eléctrico entre las dos puntas (5 mm), permitiendo una interrupción transitoria altamente focal de fascículos cognitivos.", riesgo: "Mayor riesgo epileptógeno que el multipulso → vigilar siempre ECoG y no superar el umbral de postdescargas." }
        ],
        montageSetup: [
          { bloque: "1. Estimulador Subcortical (Activo)", equipo: "Sonda monopolar esférica (1–2 mm) o aspirador/succión electrificada (mapeo dinámico continuo Raabe/Seidel)", detalle: "Conectar al polo NEGATIVO (− cátodo). Frecuencia 1–2 Hz durante aspiración activa en la pared tumoral profunda." },
          { bloque: "2. Retorno Monopolar (Indiferente)", equipo: "Aguja subdérmica o electrodo de corcho/superficie remoto", detalle: "Conectar al polo POSITIVO (+ ánodo) en Fz, Fpz o borde del colgajo frontal contralateral (evitar músculo temporal para no provocar artefacto/sacudida mandibular)." },
          { bloque: "3. Tira Subdural (dcMEP + ECoG)", equipo: "Tira subdural flexible de 4–6 contactos sobre giro precentral", detalle: "Contactos activos en corteza motora para dcMEP continuo (ánodo +, tren 5p) alternando con registro ECoG continuo (1–70 Hz) en los contactos adyacentes." },
          { bloque: "4. Músculos Diana Contralaterales (mMEP)", equipo: "Agujas subdérmicas pares (separación 1–2 cm), impedancia < 5 kΩ", detalle: "Cara: Orbicular ojos/labios, Mentoniano, Lengua · MS: Deltoides, Bíceps, Ext. dedos, APB, FDI · MI: Cuádriceps, Tibial Anterior, Gastrocnemio, Abductor Hallux (+ 1 músculo control ipsilateral)." },
          { bloque: "5. Referencia / Tierra y Anestesia", equipo: "Tierra en hombro/esternón · TIVA (Propofol + Remifentanilo) o Despierto", detalle: "SIN bloqueadores neuromusculares (TOF 4/4). En paciente despierto: suspender sedación 15–20 min antes del mapeo y mantener solución salina fría (4 °C) en la mesa." }
        ],
        distanceTable: [
          { umbral: "> 10 mA (sin mMEP)", dist: "> 10 mm", nivel: "Margen amplio", clase: "impact-low", conducta: "Zona segura para resección estándar. Repetir mapeo cada 3–5 mm de avance o mantener aspirador dinámico en 10 mA." },
          { umbral: "6 – 10 mA", dist: "6 – 10 mm", nivel: "Aproximación", clase: "impact-info", conducta: "El tracto corticoespinal se halla cerca de la pared de resección. Bajar el estimulador a 5–7 mA y verificar qué miotoma responde (orienta la somatotopía exacta)." },
          { umbral: "4 – 5 mA", dist: "4 – 5 mm", nivel: "Precaución alta", clase: "impact-mod", conducta: "Resección muy gentil (baja potencia de aspiración, evitar coagulación bipolar cerca de la pared). Aumentar frecuencia de control con dcMEP continuo en tira subdural." },
          { umbral: "2 – 3 mA", dist: "2 – 3 mm", nivel: "Límite crítico", clase: "impact-high", conducta: "Punto de detención habitual en tumores infiltrantes (especialmente en cápsula interna o si el dcMEP muestra inestabilidad). Valorar dejar lámina mínima residual." },
          { umbral: "≤ 1 mA o caída dcMEP > 50%", dist: "≤ 1 mm / Isquemia", nivel: "DETENER RESECCIÓN", clase: "impact-high", conducta: "ALTO RIESGO DE DÉFICIT MOTOR PERMANENTE. Detener resección de inmediato, liberar retractores, irrigar con salino tibio, elevar PAM (>85–90 mmHg) y revisar vasos perforantes." }
        ],
        examples: [
          {
            titulo: "Caso 1 — Glioma Frontoparietal Izquierdo (Paciente Dormido · Mapeo Dinámico Continuo)",
            contexto: "Varón de 52 años con astrocitoma frontal posterior izquierdo adyacente a la corona radiada. Anestesia TIVA (Propofol/Remifentanilo), TOF 4/4.",
            pasos: [
              "Paso 1 (Localización cortical): Tira de 6 contactos perpendicular al surco central → inversión de fase N20/P20 entre C3 y C4. Estimulación cortical anódica (+) en C2 a 6 mA evoca mMEP en APB y FDI derechos → se fija la tira en giro precentral para dcMEP continuo cada 15–30 s.",
              "Paso 2 (Resección inicial): Se conecta el aspirador monopolar en polaridad CATÓDICA (−) con retorno en Fz a 12 mA (1 Hz). Se reseca el núcleo tumoral sin respuestas mMEP (>12 mm del TCE).",
              "Paso 3 (Detección de pared posterior): Al profundizar, aparecen CMAP reproducibles en APB/FDI derechos a 7 mA (≈ 7 mm del fascículo de la mano). Se baja la intensidad a 5 mA y se avanza con cautela.",
              "Paso 4 (Límite funcional): A 3 mA persisten respuestas limpias en APB y extensores de dedos; el dcMEP cortical sigue al 100 %. Se detiene la resección en la pared posterior a 3 mm del TCE, logrando >95 % de resección sin déficit motor postoperatorio."
            ]
          },
          {
            titulo: "Caso 2 — Glioma Fronto-Insular Izquierdo (Paciente Despierto · Lenguaje + Motor Subcortical)",
            contexto: "Mujer de 38 años con oligodendroglioma insular-frontal dominante. Protocolo dormido–despierto–dormido; evaluación neuropsicológica en vivo (DO-80, repetición, movimiento alternante).",
            pasos: [
              "Paso 1 (Mapeo cortical de lenguaje): Con sonda bipolar Penfield (50 Hz, 1 ms, 2.5 mA) sobre el opérculo frontal (pars opercularis) se produce arresto del habla reproducible sin postdescargas en ECoG → se marca con etiqueta estéril 'A'.",
              "Paso 2 (Mapeo subcortical vía ventral — IFOF): En el límite profundo anteroinferior (cápsula externa), el estímulo bipolar a 3 mA durante denominación provoca parafasias semánticas ('tenedor' por 'cuchillo') → límite funcional ventral (IFOF) respetado.",
              "Paso 3 (Mapeo subcortical vía dorsal — AF/SLF): En el margen posterosuperior, el estímulo bipolar a 3 mA induce errores fonémicos y fallo de repetición → límite funcional dorsal (fascículo arqueado).",
              "Paso 4 (Borde motor profundo — Cápsula Interna): Se cambia a sonda monopolar CATÓDICA (−) multipulso Taniguchi (5 pulsos) en el margen medial profundo: a 4 mA aparece mMEP en orbicular de los labios y APB derechos (brazo posterior de cápsula interna) → se finaliza la resección preservando lenguaje y fuerza."
            ]
          }
        ],
        pitfalls: [
          "Invertir polaridad obligatoriamente: olvidar cambiar de ÁNODO (+) en corteza a CÁTODO (−) en subcorteza eleva artificialmente los umbrales y crea una falsa sensación de distancia segura.",
          "Sangre o LCR en la cavidad (Shunting): el líquido disipa la corriente por las paredes del lecho y puede ocultar un TCE a 2–3 mm; aspirar/secar antes de probar puntos críticos.",
          "Isquemia vascular silenciosa: el mapeo subcortical mide distancia mecánica al TCE, NO perfusión. Una arteria lenticuloestriada o coroidea anterior coagulada puede causar hemiplejía aun con umbral > 6 mA → combinar SIEMPRE con dcMEP/tcMEP continuo.",
          "Falso negativo por postdescargas o fatiga: si aparecen postdescargas en ECoG, detener la estimulación e irrigar con solución salina fría (4 °C) antes de volver a mapear para evitar crisis tónico-clónicas intraoperatorias."
        ],
        criteria: "Regla práctica subcortical (sonda monopolar catódica Taniguchi): 1 mA ≈ 1 mm de distancia al tracto corticoespinal. Detener la resección cerca de 2–3 mA (y siempre si el dcMEP cortical cae >50 %). En lenguaje subcortical (bipolar 50/60 Hz): dos fallos reproducibles sobre tres ensayos en el mismo punto definen límite funcional absoluto.",
        pearl: "El mapeo dinámico continuo (aspirador electrificado a 1–2 Hz en polaridad catódica) reduce tiempos muertos y evita resecar a ciegas entre pruebas puntuales; acompáñelo siempre de dcMEP continuo en tira subdural para detectar isquemia de arterias perforantes en tiempo real."
      },
      {
        id: "baep",
        name: "PEATC / BAEP",
        short: "Vía Auditiva (Ondas I–V)",
        indication: "Schwannoma vestibular, descompresión microvascular (DMV), tumores de ángulo pontocerebeloso (APC) y fosa posterior.",
        anatomy: "Onda I: porción distal VIII par · Onda II: porción proximal VIII / núcleo coclear · Onda III: complejo olivar superior · Onda IV: lemnisco lateral · Onda V: colículo inferior.",
        params: [
          ["Estímulo", "Clicks de rarefacción/alternantes 100 µs, 90–100 dB nHL (enmascaramiento ruido blanco contralateral 60 dB)"],
          ["Tasa / Promedios", "11.1 – 33.1 Hz (evitar múltiplos de 50/60 Hz) · 500 – 2000 sweeps"],
          ["Montaje / Filtros", "A1–Cz y A2–Cz (electrodos auriculares/preauriculares) · 100–3000 Hz · Ventana 10–15 ms"]
        ],
        criteria: "Alerta temprana: retraso de Onda V ≥ 0.5 ms. Criterio de alarma mayor: prolongación de latencia de Onda V ≥ 1.0 ms y/o caída de amplitud de Onda V ≥ 50% (o pérdida súbita de Onda I por isquemia coclear).",
        pearl: "Verificar siempre que el tubo acústico del auricular de inserción no esté acodado ni lleno de líquido de preparación quirúrgica antes de declarar una pérdida de ondas."
      },
      {
        id: "bcr",
        name: "Reflejo Bulbocavernoso",
        short: "Arco Sacro S2–S4 (BCR)",
        indication: "Médula anclada, lipomas del cono, tumores de cola de caballo/sacro y cirugía pélvica radical.",
        anatomy: "Aferente: nervio dorsal del pene/clítoris (pudendo S2–S4) → Interneuronas del cono medular (núcleo de Onuf, S2–S4) → Eferente: nervio pudendo motor → Esfínter anal externo (EAE).",
        params: [
          ["Estímulo", "Electrodos superficiales/anillo en dorso del pene o clítoris; tren 4–5 pulsos, 0.5 ms, ISI 3 ms, 20–40 mA"],
          ["Registro", "Agujas subdérmicas bilaterales en esfínter anal externo (y/o bulbocavernoso)"],
          ["Filtros / Ventana", "30–1500 Hz · Ventana 100 ms · Latencia basal esperada: 30–40 ms"]
        ],
        criteria: "Pérdida persistente del BCR o caída severa (>70–80%) con TIVA estable sugiere alto riesgo de disfunción vesical/esfinteriana postoperatoria. Su preservación tiene un altísimo valor predictivo negativo (>95%).",
        pearl: "El BCR es extremadamente sensible a anestésicos halogenados y óxido nitroso; requiere TIVA estricta sin relajación neuromuscular."
      },
      {
        id: "lsr",
        name: "Lateral Spread (LSR)",
        short: "AMR · Espasmo Hemifacial",
        plate: "lsrLate",
        indication: "Descompresión microvascular (DMV) del nervio facial (VII) por espasmo hemifacial primario.",
        anatomy: "La compresión pulsátil de un vaso (AICA, PICA o arteria vertebral) sobre la zona de entrada de la raíz (REZ) del VII par produce transmisión efáptica cruzada entre ramas faciales y/o hiperexcitabilidad del núcleo motor facial en el puente.",
        params: [
          ["Montaje Bidireccional", "Estímulo rama cigomática/temporal → registro mentoniano (LSR) + orbicular ojos (directo). Alternativo/simultáneo: estímulo rama mandibular marginal → registro orbicular de los ojos"],
          ["Estímulo", "Pulso monofásico 0.1 – 0.2 ms, corriente constante supramáxima (5 – 20 mA), tasa 0.5 – 2 Hz (evitar trenes rápidos que fatigan la LSR)"],
          ["Registro y Filtros", "Agujas subdérmicas pares · Filtros 30 – 3000 Hz · Ventana 50 ms · Latencia directa ~3–4 ms, LSR anormal ~8–12 ms (ocasionalmente hasta 15 ms)"],
          ["Anestesia y BNM", "TIVA estricta y TOF 4/4 (SIN bloqueadores neuromusculares); monitorizar simultáneamente fEMG del VII par y PEATC (VIII par)"]
        ],
        criteria: "La abolición completa y sostenida de la LSR tras separar el vaso conflictivo e interponer teflón predice resolución clínica postoperatoria (>85–90 % de éxito). Si la LSR persiste tras colocar el teflón, debe buscarse un segundo vaso compresivo (p. ej. rama perforante o compresión distal/proximal en REZ).",
        pearl: "Atención a la 'falsa desaparición' tras la apertura dural y drenaje de LCR (el desplazamiento cerebral alivia temporalmente el contacto): confirme siempre que la LSR no reaparezca tras irrigar la fosa posterior con solución salina tibia antes de cerrar."
      },
      {
        id: "late",
        name: "Respuestas Tardías (F / H)",
        short: "Onda F y Reflejo H",
        plate: "lsrLate",
        indication: "Cirugía de raíz S1 y lumbosacra, plexo braquial/lumbosacro, tumores de cono medular, deformidad espinal (shock espinal agudo) y Rizotomía Dorsal Selectiva (SDR) en espasticidad.",
        anatomy: "Onda F: circuito puramente motor (impulso antidrómico por axón motor → rebote en motoneurona alfa del asta anterior → retorno ortodrómico al músculo). Reflejo H: arco reflejo monosináptico verdadero (fibra aferente Ia del huso muscular → raíz dorsal S1 → sinapsis en asta anterior → motoneurona alfa → raíz ventral → músculo sóleo).",
        params: [
          ["Onda F — Estímulo y Registro", "Estímulo SUPRAMÁXIMO (+25–30 % sobre M máx.), 0.2 ms, 0.5–1 Hz, cátodo proximal. Nervio mediano/cubital → APB/ADM (latencia ~25–32 ms); nervio tibial → Abductor del Hallux (latencia ~45–56 ms). Ganancia 200–500 µV/div, 20–3000 Hz, 10–20 barridos"],
          ["Reflejo H — Estímulo y Registro", "Estímulo SUBMÁXIMO de pulso LARGO (0.5 – 1.0 ms) a baja tasa (0.2 – 0.5 Hz para evitar depresión post-activación), cátodo proximal en fosa poplítea (N. tibial) → registro en músculo sóleo (latencia ~28–34 ms; relación H/M máx.)"],
          ["Fenómeno de Colisión (Reflejo H)", "Al subir gradualmente la intensidad: aparece primero H (umbral más bajo de fibras Ia), alcanza H máxima con M pequeña, y al llegar a intensidad supramáxima H DESAPARECE por colisión antidrómica en el axón motor"],
          ["Anestesia y BNM", "Extremadamente sensibles a bloqueo neuromuscular (requiere TOF 4/4) y moderadamente sensibles a anestésicos profundos/halogenados (preferir TIVA estable; la Onda F reduce su persistencia con propofol alto)"]
        ],
        comparison: [
          { aspecto: "Arco fisiológico", fwave: "Puramente motor (antidrómico → asta anterior → ortodrómico)", hreflex: "Reflejo monosináptico real (aferente Ia → sinapsis → motoneurona alfa)" },
          { aspecto: "Estímulo requerido", fwave: "Supramáximo · Pulso corto (0.1–0.2 ms)", hreflex: "Submáximo · Pulso largo (0.5–1.0 ms)" },
          { aspecto: "Al aumentar intensidad", fwave: "Persiste y se estabiliza", hreflex: "Desaparece (colisión antidrómica)" },
          { aspecto: "Morfología y latencia", fwave: "Variable barrido a barrido (distintas motoneuronas)", hreflex: "Constante y reproducible en forma y latencia" },
          { aspecto: "Sitios principales MNIO", fwave: "C8–T1 (Mediano/Cubital) · L5–S1 (Tibial/Peroneo)", hreflex: "S1 (Tibial → Sóleo) · C6–C7 (Mediano → FRC)" },
          { aspecto: "Alarma / Utilidad clave", fwave: "Caída brusca de persistencia o ↑latencia (>2 ms); recuperación tras descompresión radicular", hreflex: "Caída >50 % relación H/M máx. o abolición súbita (lesión S1 / shock espinal precoz / control SDR)" }
        ],
        criteria: "Reflejo H: pérdida súbita o reducción >50 % de amplitud (H/M máxima) sugiere compromiso de raíz S1, cono medular o shock espinal agudo (a menudo más precoz que cambios en PESS). Onda F: caída marcada de persistencia o prolongación de latencia mínima (>2 ms) indica lesión proximal/radicular; su reaparición inmediata tras foraminotomía confirma descompresión exitosa.",
        pearl: "En cirugía de escoliosis o médula espinal, la desaparición abrupta del Reflejo H puede anunciar un cuadro de shock espinal o isquemia medular incluso minutos antes de que caigan los PESS; en Rizotomía Dorsal Selectiva (SDR), la reducción controlada del cociente H/M guía qué raicillas dorsales seccionar."
      },
      {
        id: "other",
        name: "PEV, 4º Ventrículo y EEG",
        short: "Visual · Tronco · Carótida",
        indication: "Cirugía selar/occipital (PEV), tumores de 4º ventrículo (mapeo de núcleos craneales) y endarterectomía carotídea / clipaje aneurismático (EEG).",
        anatomy: "Vía visual (retina → quiasma → corteza calcarina O1/Oz/O2), piso del 4º ventrículo (colículo facial VII, trígono IX–X y XII) y corteza hemisférica vascularizada por ACM/ACA.",
        params: [
          ["PEV (Visual)", "Goggles LED rojos flash (1 Hz) + electrorretinograma (ERG) simultáneo para verificar llegada retiniana; registro O1/Oz/O2–Fz (TIVA estricta)"],
          ["Mapeo Piso 4º Ventrículo", "Sonda monopolar 0.05–0.5 mA (200 µs, 1–3 Hz) registrando VII (cara), IX–X (tubo endotraqueal/paladar) y XII (lengua)"],
          ["EEG Carotídeo / Vascular", "8–16 canales 10-20, 1–70 Hz; alerta si caída > 50% de frecuencias rápidas (alfa/beta) o aparición de ondas delta focales/hemisféricas"]
        ],
        criteria: "PEV: caída > 50% de amplitud N75–P100 con ERG intacto. 4º Ventrículo: respetar zonas con respuesta < 0.2–0.5 mA (núcleos intactos). EEG carotídeo: asimetría/enlentecimiento tras pinzamiento → indicar shunt o subir PAM.",
        pearl: "En PEV intraoperatorio, el electrorretinograma (ERG) es indispensable: si se pierden simultáneamente PEV y ERG, el problema suele ser desplazamiento de los goggles LED y no una lesión del nervio óptico."
      }
    ]
  },

  /* ------------------------------------------------------------------------
     HERRAMIENTA 1: PROTOCOLO DE ALERTA INTRAOPERATORIA (CHECKLIST)
     ------------------------------------------------------------------------ */
  alertProtocol: [
    {
      fase: "1. Confirmación y Comunicación Inmediata",
      titulo: "Verificar reproducibilidad y notificar al cirujano y anestesiólogo",
      desc: "Repetir 1–2 adquisiciones rápidas para confirmar que el cambio persiste. Comunicar en voz clara y precisa: qué modalidad cambió, lateralidad, magnitud (% amplitud / ms latencia) y momento exacto."
    },
    {
      fase: "2. Revisión Técnica (30 segundos)",
      titulo: "Descartar fallo de electrodos, cables, impedancias o estimulador",
      desc: "Comprobar respuestas periféricas de control (N9 Erb, fosa poplítea, ERG, flujo real de mA en tEMG), integridad del cableado, ausencia de interferencia por electrocauterio y correcta conexión del cabezal."
    },
    {
      fase: "3. Revisión Hemodinámica y Sistémica",
      titulo: "Evaluar PAM, temperatura, oxigenación y hemoglobina",
      desc: "Asegurar perfusión medular/cerebral adecuada (elevar PAM a > 80–90 mmHg en columna/vascular), corregir hipotermia (< 35 °C prolonga latencias), anemia aguda (Hb < 8 g/dL), hipoxia o hiper/hipocapnia extrema."
    },
    {
      fase: "4. Revisión Anestésica",
      titulo: "Descartar bolos recientes, aumento de halogenados o BNM",
      desc: "Confirmar si hubo bolo reciente de propofol, inicio/incremento de sevoflurano/desflurano o N₂O, o administración inadvertida de relajante neuromuscular (verificar Tren de Cuatro TOF 4/4)."
    },
    {
      fase: "5. Revisión Posicional",
      titulo: "Comprobar extremidades, cuello y puntos de presión",
      desc: "Si la pérdida es unilateral en MS (con caída de N9) o tras posicionar cuello/hombros, revisar abducción braquial (< 90°), tracción de hombros y flexión/extensión cervical excesiva."
    },
    {
      fase: "6. Acción Quirúrgica Correctiva",
      titulo: "Pausa quirúrgica y reversión de la última maniobra",
      desc: "Detener disección/corrección; liberar retractores o tracción de distracción/derrotación; revisar tornillos, injertos o clips vasculares; irrigar con solución salina tibia; valorar esteroides/prueba de despertar (Stagnara) si procede."
    }
  ],

  /* ------------------------------------------------------------------------
     HERRAMIENTA 2: MATRIZ DE PROCEDIMIENTOS QUIRÚRGICOS
     ------------------------------------------------------------------------ */
  procedures: [
    {
      cirugia: "Escoliosis y Deformidad Espinal",
      modalidades: ["PESS (MS + MI)", "PEM (tcMEP)", "tEMG (Tornillos)", "fEMG"],
      anestesia: "TIVA estricta (Propofol + Remifentanilo), TOF 4/4",
      riesgos: "Tracción medular durante distracción/derrotación, isquemia de arteria espinal anterior, malposición pedicular.",
      clave: "Mantener PAM > 80–85 mmHg en maniobras correctivas. Los PEM detectan isquemia motora mucho antes que los PESS."
    },
    {
      cirugia: "Mielopatía Cervical / Corpectomía / Artrodesis",
      modalidades: ["PESS (MS + MI)", "PEM (tcMEP)", "fEMG (C5–T1)"],
      anestesia: "TIVA estricta (sin halogenados si PEM basal débil)",
      riesgos: "Lesión medular al posicionar (hiperextensión), parálisis de raíz C5 (deltoides/bíceps).",
      clave: "Obtener PESS/PEM pre-posicionamiento si hay inestabilidad severa. Incluir siempre deltoides y bíceps para vigilar C5."
    },
    {
      cirugia: "Tumor Intramedular Espinal",
      modalidades: ["PEM (mMEP)", "Onda D Epidural", "PESS", "Mapeo Cordones Post."],
      anestesia: "TIVA estricta (Onda D insensible, mMEP muy sensible)",
      riesgos: "Daño tracto corticoespinal y pérdida de sensibilidad propioceptiva al realizar mielotomía media.",
      clave: "Regla Deletis/Sala: si mMEP cae pero Onda D > 50%, el déficit motor suele ser transitorio; detener si Onda D cae > 50%."
    },
    {
      cirugia: "Fijación Lumbar / Tornillos Pediculares / XLIF",
      modalidades: ["tEMG (Umbrales)", "fEMG (L2–S1)", "PESS (MI)", "PEM (opcional)"],
      anestesia: "TIVA o balanceada baja (<0.5 MAC); SIN BNM (TOF 4/4)",
      riesgos: "Brecha cortical medial/inferior del pedículo, compresión del plexo lumbar/nervio femoral en XLIF.",
      clave: "Confirmar TOF 4/4 antes de probar tornillos. Lumbar >10–12 mA seguro; <6 mA revisar trayecto. XLIF <5 mA reposicionar."
    },
    {
      cirugia: "Médula Anclada / Tumor Cono y Cola de Caballo",
      modalidades: ["tEMG (Mapeo raíces/filum)", "BCR (S2–S4)", "fEMG (incl. EAE)", "PESS + PEM"],
      anestesia: "TIVA estricta (BCR muy sensible a halogenados)",
      riesgos: "Sección inadvertida de raíz funcional adherida al filum, vejiga neurogénica o incontinencia.",
      clave: "Estimular cualquier estructura antes de cortar (raíz responde <1 mA; filum silente >3–5 mA). Preservar BCR."
    },
    {
      cirugia: "Tumor Cerebral en Área Elocuente (Glioma)",
      modalidades: ["Inversión de Fase", "Mapeo Cortical/Subcortical", "PEM continuo", "ECoG"],
      anestesia: "TIVA o paciente despierto (lenguaje)",
      riesgos: "Lesión corteza motora, tracto corticoespinal subcortical, áreas del lenguaje o crisis intraoperatorias.",
      clave: "Regla 1 mA ≈ 1 mm en mapeo subcortical Taniguchi. Tener solución salina fría lista para abortar postdescargas en ECoG."
    },
    {
      cirugia: "Schwannoma Vestibular / Ángulo Pontocerebeloso",
      modalidades: ["fEMG (VII)", "tEMG (Mapeo VII)", "PEATC / BAEP (VIII)", "Pares IX–X–XI"],
      anestesia: "TIVA preferida; SIN relajantes neuromusculares",
      riesgos: "Paresia facial (VII), hipoacusia/anacusia (VIII), disfagia si lesión de pares bajos.",
      clave: "Vigilar tiempo acumulado de Trenes A (>10 s = alto riesgo VII) y retraso de Onda V (>1.0 ms en PEATC)."
    },
    {
      cirugia: "Descompresión Microvascular (Espasmo Hemifacial)",
      modalidades: ["LSR / AMR", "fEMG (VII)", "PEATC / BAEP (VIII)"],
      anestesia: "TIVA estricta sin BNM",
      riesgos: "Hipoacusia por retracción cerebelosa del VIII par, persistencia de espasmo si descompresión incompleta.",
      clave: "La desaparición de la LSR tras colocar el teflón confirma alivio del conflicto neurovascular. Vigilar Onda V continuamente."
    },
    {
      cirugia: "Endarterectomía Carotídea / Aneurisma Cerebral",
      modalidades: ["EEG Multicanal", "PESS (Mediano/Tibial)", "PEM (si clipaje ACM/AChA)"],
      anestesia: "Anestesia estable sin cambios durante el pinzamiento",
      riesgos: "Isquemia hemisférica durante pinzamiento carotídeo o clipaje de arteria coroidea anterior / perforantes.",
      clave: "En carótida, caída >50% de actividad rápida EEG o N20 tras clampaje indica necesidad de elevar PAM o colocar shunt."
    },
    {
      cirugia: "Cirugía de Tiroides / Paratiroides / Cuello",
      modalidades: ["fEMG + tEMG Nervio Laríngeo Recurrente (X)", "Nervio Vago"],
      anestesia: "TIVA o balanceada; SIN BNM tras intubación (tubo EMG)",
      riesgos: "Lesión del nervio laríngeo recurrente (disfonía / parálisis cordal).",
      clave: "Confirmar posición correcta del tubo endotraqueal con electrodos en cuerdas vocales mediante señal de vago (V1–R1–R2–V2)."
    }
  ],

  /* ------------------------------------------------------------------------
     HERRAMIENTA 3: GUÍA DE ANESTESIA EN MNIO
     ------------------------------------------------------------------------ */
  anesthesia: [
    {
      farmaco: "Propofol (Infusión TIVA)",
      pess: "Leve (dosis-dependiente)", pessCls: "impact-low",
      pem: "Moderado en bolos (estable en infusión)", pemCls: "impact-mod",
      emg: "Ninguno", emgCls: "impact-low",
      peatc: "Ninguno", peatcCls: "impact-low",
      nota: "Base estándar de TIVA en MNIO. Evitar bolos rápidos durante fases críticas; mantener concentración diana estable."
    },
    {
      farmaco: "Remifentanilo / Sufentanilo / Fentanilo",
      pess: "Mínimo", pessCls: "impact-low",
      pem: "Mínimo", pemCls: "impact-low",
      emg: "Ninguno", emgCls: "impact-low",
      peatc: "Ninguno", peatcCls: "impact-low",
      nota: "Analgésicos ideales en MNIO. Permiten reducir la dosis de propofol y preservar amplitudes óptimas de PEM y PESS."
    },
    {
      farmaco: "Ketamina (Dosis bajas adyuvante)",
      pess: "Aumenta amplitud cortical", pessCls: "impact-info",
      pem: "Preserva / facilita ligeramente", pemCls: "impact-info",
      emg: "Ninguno", emgCls: "impact-low",
      peatc: "Ninguno", peatcCls: "impact-low",
      nota: "Excelente coadyuvante analgésico cuando se requieren dosis altas de anestésicos o existen señales basales débiles."
    },
    {
      farmaco: "Dexmedetomidina",
      pess: "Mínimo", pessCls: "impact-low",
      pem: "Moderado a dosis altas (>0.5 µg/kg/h)", pemCls: "impact-mod",
      emg: "Ninguno", emgCls: "impact-low",
      peatc: "Ninguno", peatcCls: "impact-low",
      nota: "Usar con cautela en cirugía de columna con PEM frágiles; dosis altas pueden atenuar mMEP. Evitar bolos de carga."
    },
    {
      farmaco: "Halogenados (Sevoflurano / Desflurano / Isoflurano)",
      pess: "Alto (>0.5–1.0 MAC ↓amp, ↑lat)", pessCls: "impact-high",
      pem: "Severo (suprime mMEP >0.5 MAC)", pemCls: "impact-high",
      emg: "Ninguno", emgCls: "impact-low",
      peatc: "Mínimo", peatcCls: "impact-low",
      nota: "Evitar en PEM, BCR y PEV. Deprimen fuertemente las ondas I corticales y la excitabilidad del asta anterior medular."
    },
    {
      farmaco: "Óxido Nitroso (N₂O)",
      pess: "Alto (↓amplitud cortical)", pessCls: "impact-high",
      pem: "Alto (efecto sinérgico depresor)", pemCls: "impact-high",
      emg: "Ninguno", emgCls: "impact-low",
      peatc: "Ninguno", peatcCls: "impact-low",
      nota: "Evitar en protocolos con PESS, PEM o BCR, especialmente combinado con halogenados o propofol."
    },
    {
      farmaco: "Bloqueadores Neuromusculares (Rocuronio / Cisatracurio)",
      pess: "Ninguno (mejora relación señal/ruido)", pessCls: "impact-info",
      pem: "Elimina mMEP (NO afecta Onda D)", pemCls: "impact-high",
      emg: "Elimina fEMG y eleva umbrales tEMG", emgCls: "impact-high",
      peatc: "Ninguno", peatcCls: "impact-low",
      nota: "Usar acción corta solo para intubación (o revertir con sugammadex si es necesario). Verificar TOF 4/4 antes de PEM, tEMG y fEMG."
    }
  ],

  /* ------------------------------------------------------------------------
     HERRAMIENTA 4: MIOTOMAS ESPINALES Y PARES CRANEALES
     ------------------------------------------------------------------------ */
  myotomes: [
    { raiz: "C3 – C4", principal: "Trapecio superior", alternativo: "Diafragma (frénico)", nervio: "Espinal accesorio (XI) / Plexo cervical" },
    { raiz: "C5", principal: "Deltoides", alternativo: "Bíceps braquial / Infraespinoso", nervio: "Axilar / Musculocutáneo" },
    { raiz: "C6", principal: "Bíceps braquial", alternativo: "Braquiorradial / Extensor radial carpo", nervio: "Musculocutáneo / Radial" },
    { raiz: "C7", principal: "Tríceps braquial", alternativo: "Flexor radial del carpo / Extensor dedos", nervio: "Radial / Mediano" },
    { raiz: "C8 – T1", principal: "Abductor corto pulgar (APB)", alternativo: "Primer interóseo dorsal (FDI) / ADM", nervio: "Mediano (APB) / Cubital (FDI, ADM)" },
    { raiz: "T6 – T12", principal: "Recto abdominal (sup./med./inf.)", alternativo: "Oblicuo externo / Intercostales", nervio: "Nervios intercostales / toracoabdominales" },
    { raiz: "L2", principal: "Iliopsoas / Aductor largo", alternativo: "Vasto medial (parcial)", nervio: "Femoral / Obturador" },
    { raiz: "L3 – L4", principal: "Cuádriceps (Vasto medial / Recto fem.)", alternativo: "Tibial anterior (L4)", nervio: "Femoral (L2–L4)" },
    { raiz: "L5", principal: "Tibial anterior / Extensor largo hallux", alternativo: "Peroneo largo / Glúteo medio", nervio: "Peroneo profundo / superficial" },
    { raiz: "S1", principal: "Gastrocnemio medial / Sóleo", alternativo: "Bíceps femoral / Abductor hallux", nervio: "Tibial (Ciático)" },
    { raiz: "S2 – S4", principal: "Esfínter anal externo (EAE)", alternativo: "Esfínter uretral / Bulbocavernoso", nervio: "Pudendo (Núcleo de Onuf)" }
  ],

  cranialNerves: [
    { par: "III (Oculomotor)", musculo: "Recto medial / Recto inferior", tecnica: "Aguja periorbitaria delicada (evitar globo)", cirugia: "Seno cavernoso, fosa interpeduncular" },
    { par: "IV (Troclear)", musculo: "Oblicuo superior", tecnica: "Aguja superomedial órbita (especializada)", cirugia: "Borde tentorial, pineal, seno cavernoso" },
    { par: "V (Trigémino motor)", musculo: "Masetero y Temporal", tecnica: "Agujas subdérmicas/intramusculares", cirugia: "APC, petroclival, fosa media" },
    { par: "VI (Abducens)", musculo: "Recto lateral", tecnica: "Aguja lateral orbitaria", cirugia: "Clivus, petroclival, seno cavernoso" },
    { par: "VII (Facial)", musculo: "Orbicular ojos, Orbicular labios, Mentoniano, Frontal", tecnica: "Agujas pares en 2–4 ramas (estándar APC)", cirugia: "Schwannoma vestibular, parótida, DMV" },
    { par: "IX (Glosofaríngeo)", musculo: "Estilofaríngeo / Paladar blando posterior", tecnica: "Agujas gancho o electrodo faríngeo", cirugia: "Foramen yugular, fosa posterior" },
    { par: "X (Vago / Laríngeo Rec.)", musculo: "Cuerdas vocales (tiroaritenoideo)", tecnica: "Tubo endotraqueal con electrodos integrados", cirugia: "Tiroides, cuello, foramen yugular, tronco" },
    { par: "XI (Accesorio)", musculo: "Trapecio superior / ECM", tecnica: "Agujas subdérmicas pares", cirugia: "Foramen yugular, triángulo posterior cuello" },
    { par: "XII (Hipogloso)", musculo: "Hemilengua ipsilateral (geniogloso)", tecnica: "Agujas en borde lateral de lengua", cirugia: "Foramen magno, piso 4º ventrículo, clivus" }
  ],

  /* ------------------------------------------------------------------------
     HERRAMIENTA 5: MAPA AXIAL DEL SISTEMA INTERNACIONAL 10-20 Y MONTAJES MNIO
     Coordenadas calibradas sobre assets/axial-1020-head.jpg (viewBox 1000x1000)
     ------------------------------------------------------------------------ */
  map1020: {
    image: "assets/axial-1020-head.jpg",
    title: "Mapa Axial de Montajes — Sistema Internacional 10-20 y 10-10 MNIO",
    subtitle: "Vista superior craneal con proyección cortical del giro precentral (motor) y giro postcentral (somatosensorial). Seleccione un protocolo para resaltar los canales activos o pulse cualquier electrodo.",
    electrodes: [
      // Línea Media Sagital
      { id: "Fpz", alt: "10% Nz", x: 500, y: 256, group: "standard", cortex: "Polo frontal medial (Línea media)", measure: "10% posterior al Nasión (Nz) sobre la línea sagital media.", use: "Referencia frontal común en PESS (Fpz–C5S subcortical P31) y tierra/referencia en PEM/EEG." },
      { id: "Fz", alt: "30% Nz", x: 500, y: 404, group: "standard", cortex: "Corteza frontal superior medial (AMS)", measure: "30% posterior al Nasión (20% detrás de Fpz).", use: "Referencia estándar en PESS (CPc–Fz, CPz–Fz, C5S–Fz), PEV (Oz–Fz) y alternativa de cátodo en PEM (Cz–Fz)." },
      { id: "Cz", alt: "Vértex (50%)", x: 500, y: 550, group: "standard", cortex: "Vértex — Unión interhemisférica rolándica", measure: "Punto medio exacto (50%) entre Nasión–Inión y entre A1–A2.", use: "Referencia central para PEATC/BAEP (A1–Cz, A2–Cz), ánodo en PEM línea media (Cz–Fz) y pivote de medición para C1/C2/CPz." },
      { id: "CPz", alt: "Cz' (60%)", x: 500, y: 624, group: "mnio-sensory", cortex: "Giro postcentral mesial (S1 — área pie/pierna)", measure: "2 cm posterior a Cz (10% detrás de Cz hacia Pz).", use: "Electrodo cortical primario para PESS de nervio tibial posterior (P37/N45 en canal CPz–Fz)." },
      { id: "Pz", alt: "70% Nz", x: 500, y: 696, group: "standard", cortex: "Corteza parietal superior medial", measure: "20% posterior a Cz (30% anterior al Inión).", use: "Referencia anatómica para localizar CPz y registro de EEG parietal." },
      { id: "Oz", alt: "90% Nz", x: 500, y: 844, group: "standard", cortex: "Corteza visual primaria (Calcarina / Área 17)", measure: "10% superior al Inión (Iz) en la línea media.", use: "Electrodo principal de registro en Potenciales Evocados Visuales (PEV: Oz–Fz)." },
      { id: "C5S", alt: "Espina C5", x: 500, y: 964, group: "ref", cortex: "Médula cervical (Asta dorsal C5–C6)", measure: "Apófisis espinosa C5 en región cervical posterior (caudal al Inión).", use: "Registro subcortical de PESS: capta N13 (mediano) y P31/N34 (tibial) resistentes a anestésicos." },

      // Hemisferio Izquierdo — Circunferencia Externa (10%)
      { id: "Fp1", alt: "Frontal Polar Izq.", x: 414, y: 270, group: "standard", cortex: "Polo frontal izquierdo", measure: "10% lateral izquierdo desde Fpz sobre la circunferencia 10%.", use: "EEG intraoperatorio (carótida/vascular y profundidad anestésica) y cadena bipolar anterior izquierda." },
      { id: "F7", alt: "Frontal Inf. Izq.", x: 302, y: 378, group: "standard", cortex: "Giro frontal inferior izq. (Área de Broca)", measure: "20% posterior a Fp1 sobre circunferencia lateral izquierda.", use: "EEG multicanal y vigilancia temporal anterior izquierda." },
      { id: "T3", alt: "T7 (Temporal Izq.)", x: 256, y: 550, group: "standard", cortex: "Giro temporal medio/superior izquierdo", measure: "10% superior al punto preauricular izquierdo (A1) en línea coronal.", use: "EEG intraoperatorio temporal izquierdo (territorio ACM)." },
      { id: "T5", alt: "P7 (Temp-Post Izq.)", x: 302, y: 724, group: "standard", cortex: "Región temporoparietal posterior izquierda", measure: "20% posterior a T3 sobre circunferencia lateral izquierda.", use: "EEG multicanal en cirugía vascular/epilepsia." },
      { id: "O1", alt: "Occipital Izq.", x: 414, y: 834, group: "standard", cortex: "Corteza visual occipital izquierda", measure: "10% lateral izquierdo desde Oz sobre circunferencia 10%.", use: "PEV hemisférico izquierdo (O1–Fz) y cadena posterior de EEG (C3–O1)." },
      { id: "A1", alt: "Auricular Izq.", x: 184, y: 550, group: "ref", cortex: "Referencia extracefálica / Mastoides-Lóbulo Izq.", measure: "Lóbulo auricular, trago o mastoides izquierdo.", use: "Electrodo activo en PEATC/BAEP del oído izquierdo (A1–Cz) y referencia alternativa en PESS/EEG." },

      // Hemisferio Izquierdo — Parasagital y MNIO (Motor / Sensitivo)
      { id: "F3", alt: "Frontal Med. Izq.", x: 382, y: 404, group: "standard", cortex: "Giro frontal medio izquierdo", measure: "Punto medio entre Fz y F7 en el plano frontal.", use: "EEG intraoperatorio frontal izquierdo y control de simetría hemisférica." },
      { id: "M3", alt: "C3+1.5cm (Motor)", x: 360, y: 496, group: "mnio-motor", cortex: "Giro precentral izquierdo (Área motora MS/cara)", measure: "1–2 cm anterior a C3 (montaje modificado tcMEP).", use: "Estimulación eléctrica transcraneal (M3–M4): óptimo reclutamiento motor de miembro superior derecho y nervios craneales." },
      { id: "M1", alt: "C1+1.5cm (Motor)", x: 432, y: 506, group: "mnio-motor", cortex: "Giro precentral paramediano izquierdo (MI/tronco)", measure: "1–2 cm anterior a C1 (montaje modificado tcMEP).", use: "Estimulación transcraneal focal (M1–M2): menor movimiento corporal del paciente, ideal en cirugía de columna y MI." },
      { id: "C3", alt: "Central Izq. (30%)", x: 362, y: 550, group: "standard", cortex: "Región rolándica izquierda (Surco central)", measure: "20% lateral a Cz (30% sobre A1) en línea coronal.", use: "Montaje clásico de estimulación tcMEP (C3–C4) y cadena central de EEG carotídeo (Fp1–C3–O1)." },
      { id: "C1", alt: "Central Med. Izq.", x: 432, y: 550, group: "mnio-motor", cortex: "Corteza central paramediana izquierda", measure: "10% lateral a Cz (punto medio entre Cz y C3).", use: "Montaje tcMEP C1–C2 con electrodos en sacacorchos (alta selectividad con mínima sacudida quirúrgica)." },
      { id: "CP3", alt: "C3' (Sensitivo S1)", x: 365, y: 606, group: "mnio-sensory", cortex: "Giro postcentral izquierdo (S1 — Mano derecha)", measure: "2 cm posterior a C3 (punto medio C3–P3).", use: "Registro cortical primario de PESS de nervio mediano/cubital derecho (N20/P25 en CP3–Fz y CP3–CP4) y canal CPi–CPc tibial." },
      { id: "P3", alt: "Parietal Izq.", x: 382, y: 696, group: "standard", cortex: "Lóbulo parietal inferior/superior izquierdo", measure: "Punto medio entre Pz y T5.", use: "Referencia para localizar CP3 y EEG parietal izquierdo." },

      // Hemisferio Derecho — Circunferencia Externa (10%)
      { id: "Fp2", alt: "Frontal Polar Der.", x: 586, y: 270, group: "standard", cortex: "Polo frontal derecho", measure: "10% lateral derecho desde Fpz sobre la circunferencia 10%.", use: "EEG intraoperatorio derecho (carótida/vascular) y vigilancia de simetría." },
      { id: "F8", alt: "Frontal Inf. Der.", x: 698, y: 378, group: "standard", cortex: "Giro frontal inferior derecho", measure: "20% posterior a Fp2 sobre circunferencia lateral derecha.", use: "EEG multicanal y vigilancia frontotemporal derecha." },
      { id: "T4", alt: "T8 (Temporal Der.)", x: 744, y: 550, group: "standard", cortex: "Giro temporal medio/superior derecho", measure: "10% superior al punto preauricular derecho (A2) en línea coronal.", use: "EEG intraoperatorio temporal derecho (territorio ACM derecha)." },
      { id: "T6", alt: "P8 (Temp-Post Der.)", x: 698, y: 724, group: "standard", cortex: "Región temporoparietal posterior derecha", measure: "20% posterior a T4 sobre circunferencia lateral derecha.", use: "EEG multicanal posterior derecho." },
      { id: "O2", alt: "Occipital Der.", x: 586, y: 834, group: "standard", cortex: "Corteza visual occipital derecha", measure: "10% lateral derecho desde Oz sobre circunferencia 10%.", use: "PEV hemisférico derecho (O2–Fz) y cadena posterior de EEG (C4–O2)." },
      { id: "A2", alt: "Auricular Der.", x: 816, y: 550, group: "ref", cortex: "Referencia extracefálica / Mastoides-Lóbulo Der.", measure: "Lóbulo auricular, trago o mastoides derecho.", use: "Electrodo activo en PEATC/BAEP del oído derecho (A2–Cz) y referencia alternativa en PESS/EEG." },

      // Hemisferio Derecho — Parasagital y MNIO (Motor / Sensitivo)
      { id: "F4", alt: "Frontal Med. Der.", x: 618, y: 404, group: "standard", cortex: "Giro frontal medio derecho", measure: "Punto medio entre Fz y F8 en el plano frontal.", use: "EEG intraoperatorio frontal derecho." },
      { id: "M4", alt: "C4+1.5cm (Motor)", x: 640, y: 496, group: "mnio-motor", cortex: "Giro precentral derecho (Área motora MS/cara)", measure: "1–2 cm anterior a C4 (montaje modificado tcMEP).", use: "Estimulación eléctrica transcraneal (M4–M3): ánodo derecho evoca mMEP en miembro superior izquierdo y cara." },
      { id: "M2", alt: "C2+1.5cm (Motor)", x: 568, y: 506, group: "mnio-motor", cortex: "Giro precentral paramediano derecho (MI/tronco)", measure: "1–2 cm anterior a C2 (montaje modificado tcMEP).", use: "Estimulación transcraneal (M2–M1): excelente activación de miembro inferior izquierdo con mínima sacudida." },
      { id: "C4", alt: "Central Der. (30%)", x: 638, y: 550, group: "standard", cortex: "Región rolándica derecha (Surco central)", measure: "20% lateral a Cz (30% sobre A2) en línea coronal.", use: "Montaje clásico tcMEP (C4–C3) y cadena central de EEG carotídeo (Fp2–C4–O2)." },
      { id: "C2", alt: "Central Med. Der.", x: 568, y: 550, group: "mnio-motor", cortex: "Corteza central paramediana derecha", measure: "10% lateral a Cz (punto medio entre Cz y C4).", use: "Montaje tcMEP C2–C1 en sacacorchos para vigilancia motora espinal." },
      { id: "CP4", alt: "C4' (Sensitivo S1)", x: 635, y: 606, group: "mnio-sensory", cortex: "Giro postcentral derecho (S1 — Mano izquierda)", measure: "2 cm posterior a C4 (punto medio C4–P4).", use: "Registro cortical primario de PESS de nervio mediano/cubital izquierdo (N20/P25 en CP4–Fz y CP4–CP3)." },
      { id: "P4", alt: "Parietal Der.", x: 618, y: 696, group: "standard", cortex: "Lóbulo parietal inferior/superior derecho", measure: "Punto medio entre Pz y T6.", use: "Referencia para localizar CP4 y EEG parietal derecho." }
    ],
    presets: [
      {
        id: "all",
        name: "Mapa Completo 10-20 + MNIO",
        badge: "General",
        summary: "Muestra todos los electrodos del Sistema Internacional 10-20 (azul oscuro) junto con las posiciones modificadas 10-10 esenciales en MNIO: fila motora anterior (M1–M4 / C1–C2 en rojo) sobre el giro precentral y fila sensitiva posterior (CP3–CPz–CP4 en azul cian) sobre el giro postcentral.",
        highlight: [],
        connections: []
      },
      {
        id: "ssep_ms",
        name: "PESS Mediano / Cubital",
        badge: "SSEP MS",
        summary: "El estímulo del nervio mediano proyecta al giro postcentral contralateral (N20). Se combinan derivaciones corticales (CPc–Fz y CPc–CPi) con derivación cervical subcortical (C5S–Fz para N13) y control periférico en punto de Erb.",
        highlight: ["CP3", "CP4", "Fz", "C5S"],
        connections: [
          { from: "CP3", to: "Fz", label: "CP3–Fz (N20 Med. Der.)", color: "#0284c7", curve: -22 },
          { from: "CP4", to: "Fz", label: "CP4–Fz (N20 Med. Izq.)", color: "#0284c7", curve: 22 },
          { from: "CP3", to: "CP4", label: "CPc–CPi (Transcortical)", color: "#0d9488", curve: 34 },
          { from: "C5S", to: "Fz", label: "C5S–Fz (N13 / P14)", color: "#6366f1", curve: -55, dashed: true }
        ]
      },
      {
        id: "ssep_mi",
        name: "PESS Tibial Posterior",
        badge: "SSEP MI",
        summary: "La corteza S1 del pie se ubica en la fisura interhemisférica (CPz), proyectando el dipolo P37 de forma paradójica hacia el hemisferio ipsilateral (CPi–CPc). El canal Fpz–C5S registra el P31 subcortical resistente a anestésicos.",
        highlight: ["CPz", "Fz", "CP3", "CP4", "Fpz", "C5S"],
        connections: [
          { from: "CPz", to: "Fz", label: "CPz–Fz (P37 Línea Media)", color: "#0284c7", curve: 0 },
          { from: "CP3", to: "CP4", label: "CPi–CPc (Dipolo Paradójico)", color: "#0d9488", curve: 34 },
          { from: "Fpz", to: "C5S", label: "Fpz–C5S (Subcortical P31)", color: "#6366f1", curve: 70, dashed: true }
        ]
      },
      {
        id: "mep",
        name: "PEM Transcraneal (tcMEP)",
        badge: "tcMEP",
        summary: "Electrodos en sacacorchos sobre corteza motora primaria (giro precentral). El ánodo (+) despolariza el hemisferio subyacente evocando mMEP contralateral. M1–M2 / C1–C2 reduce el movimiento del paciente; M3–M4 / C3–C4 ofrece mayor reclutamiento.",
        highlight: ["M1", "M2", "M3", "M4", "C1", "C2", "C3", "C4", "Cz", "Fz"],
        connections: [
          { from: "M1", to: "M2", label: "M1–M2 (Óptimo Columna/MI)", color: "#dc2626", curve: -26 },
          { from: "M3", to: "M4", label: "M3–M4 (Alto Reclutamiento MS)", color: "#ea580c", curve: -52 },
          { from: "C1", to: "C2", label: "C1–C2 (Estándar)", color: "#b91c1c", curve: 22, dashed: true },
          { from: "Cz", to: "Fz", label: "Cz–Fz (Alternativa Línea Media)", color: "#f59e0b", curve: 0, dashed: true }
        ]
      },
      {
        id: "baep",
        name: "PEATC / BAEP (Auditivo)",
        badge: "BAEP",
        summary: "Registro de campo lejano del nervio auditivo y tronco encefálico (Ondas I a V) entre el electrodo auricular/preauricular ipsilateral (A1 o A2) y el vértex (Cz). La Onda I es máxima en el canal ipsilateral.",
        highlight: ["A1", "A2", "Cz"],
        connections: [
          { from: "A1", to: "Cz", label: "A1–Cz (Oído Izq. · Ondas I–V)", color: "#0d9488", curve: -28 },
          { from: "A2", to: "Cz", label: "A2–Cz (Oído Der. · Ondas I–V)", color: "#0284c7", curve: 28 }
        ]
      },
      {
        id: "vep",
        name: "PEV (Potenciales Visuales)",
        badge: "VEP",
        summary: "Registro occipital sobre la corteza calcarina (O1, Oz, O2) referenciado a Fz (o A1+A2 ligados) tras estímulo LED flash bilateral. Acompañar siempre de electrorretinograma (ERG) periorbitario.",
        highlight: ["O1", "Oz", "O2", "Fz"],
        connections: [
          { from: "Oz", to: "Fz", label: "Oz–Fz (Canal Visual Central)", color: "#7c3aed", curve: 0 },
          { from: "O1", to: "Fz", label: "O1–Fz (Hemisferio Izq.)", color: "#8b5cf6", curve: -40, dashed: true },
          { from: "O2", to: "Fz", label: "O2–Fz (Hemisferio Der.)", color: "#8b5cf6", curve: 40, dashed: true }
        ]
      },
      {
        id: "eeg",
        name: "EEG Carotídeo / Vascular",
        badge: "EEG OR",
        summary: "Montaje bipolar longitudinal de quirófano (doble banana reducida) para detectar asimetrías hemisféricas, pérdida de frecuencias rápidas alfa/beta o enlentecimiento delta durante pinzamiento carotídeo o clipaje aneurismático.",
        highlight: ["Fp1", "Fp2", "C3", "C4", "T3", "T4", "O1", "O2"],
        connections: [
          { from: "Fp1", to: "C3", label: "Fp1–C3", color: "#0284c7", curve: -12 },
          { from: "C3", to: "O1", label: "C3–O1", color: "#0284c7", curve: -12 },
          { from: "Fp1", to: "T3", label: "Fp1–T3", color: "#0d9488", curve: -20, dashed: true },
          { from: "T3", to: "O1", label: "T3–O1", color: "#0d9488", curve: -20, dashed: true },
          { from: "Fp2", to: "C4", label: "Fp2–C4", color: "#dc2626", curve: 12 },
          { from: "C4", to: "O2", label: "C4–O2", color: "#dc2626", curve: 12 },
          { from: "Fp2", to: "T4", label: "Fp2–T4", color: "#f59e0b", curve: 20, dashed: true },
          { from: "T4", to: "O2", label: "T4–O2", color: "#f59e0b", curve: 20, dashed: true }
        ]
      }
    ],
    measurementSteps: [
      { paso: "1. Línea Sagital (Nz – Iz)", desc: "Mida desde el Nasión (puente nasal) hasta el Inión (protuberancia occipital externa). El 50 % marca Cz; 10 % desde Nz es Fpz; 30 % es Fz; 70 % es Pz y 90 % es Oz." },
      { paso: "2. Línea Coronal (A1 – A2)", desc: "Mida entre ambos puntos preauriculares pasando por Cz. El 10 % arriba de A1/A2 son T3/T4; el 30 % (20 % lateral a Cz) son C3/C4; el punto medio Cz–C3/C4 son C1/C2." },
      { paso: "3. Electrodos PESS (CP3, CPz, CP4)", desc: "Retroceda exactamente 2 cm (o 10 %) hacia posterior desde C3, Cz y C4 para situarse sobre el giro postcentral somatosensorial (S1)." },
      { paso: "4. Electrodos PEM (M1–M4 / C1–C4)", desc: "Avance 1–2 cm hacia anterior desde C1/C2 y C3/C4 para proyectarse directamente sobre el giro precentral (corteza motora primaria) con menor umbral eléctrico." }
    ],
    craniotomies: [
      {
        id: "none",
        name: "Sin craneotomía (Estándar)",
        sided: false,
        short: "Columna / Posición canónica",
        summary: "Todos los electrodos 10-20 y 10-10 MNIO permanecen en sus ubicaciones estándar sin interferencia de campo estéril.",
        patch3d: null,
        patch2d: null,
        conflictL: [], conflictR: [],
        altL: [], altR: [],
        camL: { yaw: -0.58, pitch: 0.54 }, camR: { yaw: 0.58, pitch: 0.54 },
        rules: []
      },
      {
        id: "pterional",
        name: "Pterional / Frontotemporal",
        sided: true,
        short: "Aneurisma ACM · Ínsula · Ala Esfenoidal",
        summary: "El colgajo frontotemporal invade la región anterior-lateral ipsilateral (Fp1/F7/F3/T3 en izquierda o Fp2/F8/F4/T4 en derecha) y roza el borde anterior de M3/C3 (o M4/C4).",
        patch3d: { thetaDeg: 62, phiDeg: -50, radTheta: 24, radPhi: 32 },
        patch2d: { cx: 335, cy: 390, rx: 78, ry: 118, rot: -26 },
        conflictL: ["Fp1", "F7", "F3", "T3", "M3"],
        conflictR: ["Fp2", "F8", "F4", "T4", "M4"],
        altL: ["M1", "M2", "C1", "C2", "CP3", "CP4", "Fp2", "Cz"],
        altR: ["M1", "M2", "C1", "C2", "CP3", "CP4", "Fp1", "Cz"],
        camL: { yaw: -0.95, pitch: 0.34 },
        camR: { yaw: 0.95, pitch: 0.34 },
        rules: [
          { mod: "PEM (tcMEP / TCS-9)", accion: "Sustituir M3–M4 / C3–C4 por montaje paramediano M1–M2 o C1–C2 (o Cz–Fz) bien alejado del colgajo; en aneurismas/ínsula complementar con tira subdural dcMEP." },
          { mod: "PESS Mediano (N20)", accion: "CP3 y CP4 suelen quedar libres por detrás de la incisión. Si Fz queda cerca del borde estéril, referenciar a Fp contralateral (Fp2 o Fp1) o mastoides contralateral." },
          { mod: "EEG Vascular / Carótida", accion: "Desplazar el electrodo frontopolar ipsilateral hacia Fpz y utilizar canales centrales/posteriores (C–O) y contralaterales como control de simetría." }
        ]
      },
      {
        id: "frontoparietal",
        name: "Frontoparietal / Perirolándico",
        sided: true,
        short: "Glioma Motor/Sensitivo · Cavernoma",
        summary: "La craneotomía expone directamente la convexidad rolándica ipsilateral, ocupando F3, M3, C3, CP3 y P3 (o sus pares derechos).",
        patch3d: { thetaDeg: 40, phiDeg: -92, radTheta: 22, radPhi: 34 },
        patch2d: { cx: 365, cy: 550, rx: 72, ry: 128, rot: 0 },
        conflictL: ["F3", "M3", "C3", "CP3", "P3"],
        conflictR: ["F4", "M4", "C4", "CP4", "P4"],
        altL: ["Cz", "CPz", "C2", "M2", "CP4", "Fz", "O1"],
        altR: ["Cz", "CPz", "C1", "M1", "CP3", "Fz", "O2"],
        camL: { yaw: -1.48, pitch: 0.56 },
        camR: { yaw: 1.48, pitch: 0.56 },
        rules: [
          { mod: "PESS Mediano / Surco Central", accion: "CP ipsilateral queda dentro de la craneotomía: usar tira subdural directa sobre corteza (Inversión de Fase N20/P20) en el lado operado y mantener CP contralateral + C5S–Fz." },
          { mod: "PEM (Motor)", accion: "El estándar de oro es colocar tira subdural fija sobre giro precentral (dcMEP continuo). Como respaldo transcraneal en TCS-9, emplear par Cz–M contralateral o C1–C2 si la incisión es lateral." },
          { mod: "Mapeo Subcortical + ECoG", accion: "El retorno anódico (+) de la sonda monopolar catódica (−) debe colocarse en Fz o borde frontal contralateral, completamente fuera del colgajo." }
        ]
      },
      {
        id: "parasagital",
        name: "Parasagital / Interhemisférico",
        sided: true,
        short: "Meningioma Falcino · AMS · Calloso",
        summary: "El abordaje cruza o bordea la línea media superior (Fz, Cz, CPz, M1/C1 o M2/C2 y Pz), impidiendo colocar electrodos centrales sagitales.",
        patch3d: { thetaDeg: 16, phiDeg: -90, radTheta: 22, radPhi: 55 },
        patch2d: { cx: 468, cy: 545, rx: 68, ry: 145, rot: 0 },
        conflictL: ["Fz", "Cz", "CPz", "M1", "C1", "Pz"],
        conflictR: ["Fz", "Cz", "CPz", "M2", "C2", "Pz"],
        altL: ["M3", "M4", "C3", "C4", "CP3", "CP4", "Fpz", "C5S", "A2"],
        altR: ["M3", "M4", "C3", "C4", "CP3", "CP4", "Fpz", "C5S", "A1"],
        camL: { yaw: -2.6, pitch: 1.15 },
        camR: { yaw: 2.6, pitch: 1.15 },
        rules: [
          { mod: "PESS Tibial Posterior (P37)", accion: "Sin CPz ni Fz: utilizar derivación transcortical CP3–CP4 (CPi–CPc, excelente para el dipolo paradójico de P37) y canal subcortical Fpz–C5S (P31, 100 % fuera del campo)." },
          { mod: "PESS Mediano (N20)", accion: "Referenciar CP3 y CP4 entre sí (CPc–CPi) y hacia Fpz o referencia auricular contralateral (A1/A2) en lugar de Fz." },
          { mod: "PEM (tcMEP / TCS-9)", accion: "Usar montaje lateral M3–M4 o C3–C4 (bien alejados de la línea media) y complementar con tira subdural interhemisférica para el área motora del pie." }
        ]
      },
      {
        id: "retrosigmoid",
        name: "Suboccipital Retrosigmoideo (APC)",
        sided: true,
        short: "Schwannoma Vestibular · DMV Facial",
        summary: "Incisión retromastoidea ipsilateral que ocupa la mastoides (A1/A2 posterior), T5/T6 y el borde lateral de O1/O2; deja completamente libres todos los electrodos centrales y frontales.",
        patch3d: { thetaDeg: 74, phiDeg: -136, radTheta: 20, radPhi: 26 },
        patch2d: { cx: 312, cy: 735, rx: 66, ry: 82, rot: 35 },
        conflictL: ["A1", "T5", "O1"],
        conflictR: ["A2", "T6", "O2"],
        altL: ["Cz", "A2", "CP3", "CP4", "M1", "M2", "C5S"],
        altR: ["Cz", "A1", "CP3", "CP4", "M1", "M2", "C5S"],
        camL: { yaw: -2.25, pitch: 0.22 },
        camR: { yaw: 2.25, pitch: 0.22 },
        rules: [
          { mod: "PEATC / BAEP (VIII Par)", accion: "NO colocar electrodo en mastoides ipsilateral (está en la incisión): mover A1/A2 hacia el trago o lóbulo auricular anterior (o usar electrodo de conducto tiptrode) sellado con apósito impermeable." },
          { mod: "PESS y PEM", accion: "CP3, CP4, CPz, Fz, M1–M2 y M3–M4 quedan 100 % libres. Si la incisión baja cerca de C5S, desplazar el electrodo cervical a C7S o usar Fpz–A contralateral." },
          { mod: "fEMG / LSR (VII Par)", accion: "Colocar agujas faciales (orbicular ojos, labios, mentoniano) en la cara anterior antes de cubrir con campos estériles y verificar impedancias antes de fijar la cabeza en Mayfield." }
        ]
      },
      {
        id: "midline_post",
        name: "Suboccipital Línea Media (Fosa Post.)",
        sided: false,
        short: "4º Ventrículo · Foramen Magno · Chiari",
        summary: "Abordaje posterior medio desde el Inión hacia la nuca cervical: ocupa directamente C5S y el polo occipital inferior (Oz, borde de O1/O2).",
        patch3d: { thetaDeg: 94, phiDeg: 180, radTheta: 25, radPhi: 28 },
        patch2d: { cx: 500, cy: 878, rx: 86, ry: 72, rot: 0 },
        conflictL: ["C5S", "Oz", "O1", "O2"],
        conflictR: ["C5S", "Oz", "O1", "O2"],
        altL: ["CP3", "CP4", "CPz", "Fz", "Cz", "A1", "A2", "M1", "M2"],
        altR: ["CP3", "CP4", "CPz", "Fz", "Cz", "A1", "A2", "M1", "M2"],
        camL: { yaw: Math.PI, pitch: 0.08 },
        camR: { yaw: Math.PI, pitch: 0.08 },
        rules: [
          { mod: "PESS Subcortical (N13 / P31)", accion: "C5S cae sobre la incisión: sustituir C5S por electrodo cervical anterior (AC / hueco supraesternal) o usar derivación Fpz–A1/A2 (mastoides/lóbulo) manteniendo CPc–Fz y CPz–Fz intactos." },
          { mod: "PEATC y PEM", accion: "Cz, A1/A2 (trago/lóbulo), M1–M2 y M3–M4 están completamente despejados. Fijar muy bien los corkscrew y protector bucal si el paciente va en decúbito prono." },
          { mod: "Mapeo Piso 4º Ventrículo", accion: "Preparar tubo endotraqueal EMG (par X), agujas en lengua (XII) y cara (VII) antes de girar a prono." }
        ]
      },
      {
        id: "bifrontal",
        name: "Bifrontal / Bicoronal",
        sided: false,
        short: "Surco Olfatorio · Selar · Base Anterior",
        summary: "Incisión bicoronal y colgajo bifrontal que ocupan toda la región frontal bilateral (Fpz, Fp1, Fp2, Fz, F3, F4).",
        patch3d: { thetaDeg: 58, phiDeg: 0, radTheta: 25, radPhi: 52 },
        patch2d: { cx: 500, cy: 338, rx: 145, ry: 88, rot: 0 },
        conflictL: ["Fpz", "Fp1", "Fp2", "Fz", "F3", "F4"],
        conflictR: ["Fpz", "Fp1", "Fp2", "Fz", "F3", "F4"],
        altL: ["CP3", "CP4", "CPz", "C1", "C2", "C3", "C4", "A1", "A2", "O1", "Oz", "O2", "C5S"],
        altR: ["CP3", "CP4", "CPz", "C1", "C2", "C3", "C4", "A1", "A2", "O1", "Oz", "O2", "C5S"],
        camL: { yaw: 0, pitch: 0.42 },
        camR: { yaw: 0, pitch: 0.42 },
        rules: [
          { mod: "PESS (Sin Fz ni Fpz)", accion: "Usar CP3–CP4 (transcortical) y referenciar CP3, CP4 y CPz hacia auriculares ligados (A1+A2) o mastoides; registrar subcortical en C5S–A1/A2." },
          { mod: "PEV (Vía Visual / Quiasma)", accion: "O1, Oz y O2 quedan totalmente libres: referenciarlos a A1+A2 ligados o Cz (en lugar de Fz). Proteger bien los goggles LED y electrodos ERG bajo el colgajo frontal." },
          { mod: "PEM (tcMEP / TCS-9)", accion: "Colocar electrodos en C1–C2 o C3–C4 (detrás de la incisión bicoronal; si el colgajo es muy posterior, desplazar 1 cm hacia posterior y comprobar umbral)." }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------------
     HERRAMIENTA 6: PAUTAS DE CONFIGURACIÓN — CADWELL CASCADE IOMAX (CSS)
     ------------------------------------------------------------------------ */
  iomax: {
    title: "Pautas de Configuración — Cadwell Cascade® IOMAX®",
    subtitle: "Guía práctica paso a paso para parametrización de hardware modular (Base, Cortical + TCS-9, Limb Modules) y ventanas de adquisición en software Cascade Surgical Studio (CSS).",
    modules: [
      {
        nombre: "IOMAX Base Module",
        ubicacion: "Carro / Estación de trabajo (cable único SafeT®)",
        funcion: "Alimenta los módulos en cadena, gestiona la comunicación con Cascade Surgical Studio (CSS), detección de cauterio/ESU y puertos Trigger In/Out."
      },
      {
        nombre: "Cortical Module ('Cortex' + TCS-9)",
        ubicacion: "Cabecera del paciente (cerca del cráneo)",
        funcion: "16 canales de registro cortical/subcortical/pares craneales, estimulador transcraneal TCS-9 (9 pines con conmutación dinámica de montajes en CSS hasta 1000 V), Low-Current Stimulator y salidas Auditiva (BAEP) / Visual LED (VEP)."
      },
      {
        nombre: "Limb Modules ('Limb' × 1 a 4)",
        ubicacion: "Junto a miembros superiores e inferiores",
        funcion: "8 canales de registro EMG/periférico por módulo + salidas E-Stim de corriente constante (PESS mediano/tibial, TOF, Onda F / Reflejo H y tEMG) + SpO₂/FC opcional."
      }
    ],
    preFlight: [
      { paso: "1. Plantilla en CSS", desc: "Abrir Cascade Surgical Studio → seleccionar protocolo base (Spine, Craniotomy, CPA, Tethered Cord) y verificar asignación lógica de cada módulo Cortex/Limb en Hardware Setup." },
      { paso: "2. Tierra Única y Trenzado", desc: "Colocar una sola tierra (Ground) de baja impedancia (hombro/esternón) y trenzar cables de registro para maximizar rechazo en modo común (CMRR) y evitar ruido de 50/60 Hz." },
      { paso: "3. Impedance Check", desc: "Ejecutar Impedance Check en CSS: objetivo < 5 kΩ y balanceado entre pares de registro; < 1–2 kΩ en electrodos de estimulación TCS-9 y E-Stim." },
      { paso: "4. Control TOF (Limb E-Stim)", desc: "Antes de adquirir PEM, tEMG o fEMG, disparar Train-of-Four (TOF) en nervio cubital/tibial o facial y confirmar 4/4 respuestas (relación T4/T1 > 90 %)." },
      { paso: "5. ESU / Artifact Reject", desc: "Activar detección automática de electrocauterio (ESU Pause / Audio Mute) y ajustar Artifact Rejection por modalidad (evitar rechazos excesivamente bajos que congelen promedios)." },
      { paso: "6. Basales y Tendencias", desc: "Adquirir y fijar (Lock Baseline) tras el posicionamiento final del paciente; habilitar ventanas Stack/Waterfall y gráficas Trend de amplitud (%) y latencia (ms) con alertas 50/10." }
    ],
    protocols: [
      {
        id: "ssep",
        name: "PESS (SSEP)",
        short: "Mediano / Cubital y Tibial Post.",
        hardware: "Estímulo: Limb Module (E-Stim 1–4, corriente constante) · Registro: Cortical Module (CP3, CP4, CPz, Fz, Fpz, C5S) + Limb Module (Punto de Erb / Fosa Poplítea).",
        stim: [
          ["Modo / Polaridad", "Corriente Constante (CC) · Pulso cuadrado monofásico · Cátodo proximal (−)"],
          ["Duración de pulso", "200 – 300 µs (hasta 500 µs en neuropatía diabética o edema)"],
          ["Intensidad", "MS: 20 – 35 mA (supramáxima) · MI: 30 – 50 mA (verificar flujo real en CSS)"],
          ["Frecuencia (Rate)", "2.1 – 4.7 Hz (típico 2.79 o 3.17 Hz — nunca divisor exacto de 50/60 Hz); usar interleaving MS/MI"]
        ],
        amp: [
          ["Montajes CSS", "MS: CPc–Fz, CPc–CPi, C5S–Fz, EPi–EPc · MI: CPz–Fz, CPi–CPc, Fpz–C5S, PF"],
          ["Filtros (HPF – LPF)", "Cortical: 30 – 500 Hz · Subcortical/Periférico: 30 – 1500 Hz · Notch: OFF (solo ON si persiste 60 Hz)"],
          ["Timebase / Gain", "MS: 5 ms/div (50 ms) · MI: 10 ms/div (100 ms) · Ganancia: 0.5 – 2 µV/div"],
          ["Sweeps / Artifact Rej.", "100 – 300 promedios (MS) / 200 – 500 (MI) · Artifact Reject: 25 – 50 µV"]
        ],
        cssTips: "Activar 'Auto-Repeat' alternando extremidades (interleaving) para no solapar artefactos. Fijar cursores automáticos en N20/P25 y P37/N45 y habilitar la pestaña Trend (alerta automática en −50 % amplitud / +10 % latencia). Usar 'Lock Baseline' solo tras el posicionamiento definitivo."
      },
      {
        id: "mep",
        name: "PEM (tcMEP)",
        short: "TCS-9 Transcraneal Multipulso",
        hardware: "Estímulo: Cortical Module — Estimulador TCS-9 (electrodos corkscrew en M1/M2, M3/M4, C1/C2, C3/C4, Cz/Fz) · Registro: Limb Modules (canales EMG musculares bilaterales).",
        stim: [
          ["Modo TCS-9", "Voltaje Constante (CV) · Conmutación dinámica por software entre pares (ej. M3–M4 ↔ M1–M2 ↔ Cz–Fz) sin desconectar cables"],
          ["Tren de pulsos", "5 – 7 pulsos (rango 3 – 9 pulsos en TCS-9) · Duración de pulso: 50 – 75 µs (hasta 500 µs en modo CC)"],
          ["Intervalo (ISI)", "2.0 – 4.0 ms (250 – 500 Hz; iniciar en 2.5–3.0 ms y ajustar si hay poca facilitación)"],
          ["Intensidad", "100 – 600 V (máx. equipo 1000 V; usar mínimo supramáximo + 10–20 %; activar botón Arm/Safety antes de disparar)"]
        ],
        amp: [
          ["Canales EMG CSS", "MS: Deltoides, Bíceps, Ext. dedos, APB/FDI · MI: Cuádriceps, TA, Gastrocnemio, Abductor Hallux"],
          ["Filtros (HPF – LPF)", "30 – 1500 Hz (o 30 – 3000 Hz) · Notch: OFF"],
          ["Timebase / Gain", "10 ms/div (ventana 100 ms) · Ganancia: 50 – 500 µV/div (ajustar por músculo)"],
          ["Promediación / Rej.", "1 barrido (Single Sweep — NO promediar) · Artifact Reject: OFF (para no bloquear el CMAP)"]
        ],
        cssTips: "Programar en CSS montajes TCS-9 por hemisferio (Ánodo Izq → registra Der; Ánodo Der → registra Izq) y habilitar 'Double Train' (doble tren con ISI corto) solo si los basales son débiles bajo TIVA. Confirmar protector bucal bilateral y TOF 4/4 antes de presionar 'Stimulate'."
      },
      {
        id: "dwave",
        name: "Onda D Epidural",
        short: "TCS-9 Pulso Único + Catéter",
        hardware: "Estímulo: Cortical Module TCS-9 (C1–C2 / C3–C4) · Registro: Canal dedicado en Cortical o Limb Module conectado a catéter epidural bipolar (2–3 contactos caudal y opcional rostral).",
        stim: [
          ["Modo / Tren", "TCS-9 en PULSO ÚNICO (1 pulso — NO tren multipulso) para evitar contracción muscular"],
          ["Duración de pulso", "50 – 500 µs (típico 500 µs a voltaje/corriente constante)"],
          ["Frecuencia (Rate)", "0.5 – 2.0 Hz (disparo continuo suave durante resección intramedular)"],
          ["Intensidad", "100 – 350 V (supramáxima para Onda D estable; suele ser menor que el umbral mMEP)"]
        ],
        amp: [
          ["Montaje CSS", "Contacto epidural caudal (activo) vs. contacto adyacente (referencia) — bipolar estrecho para reducir artefacto"],
          ["Filtros (HPF – LPF)", "100 – 3000 Hz (o 30 – 3000 Hz) · Notch: OFF"],
          ["Timebase / Gain", "2 ms/div (ventana rápida 20 ms) · Ganancia: 2 – 10 µV/div"],
          ["Sweeps / Rej.", "5 – 20 promedios rápidos · Artifact Reject: 50 – 100 µV (evitar saturación por artefacto de estímulo)"]
        ],
        cssTips: "La Onda D es insensible a BNM y anestésicos: configurarla en ventana independiente con cursor pico-a-pico en ~3–6 ms (según nivel cervical/torácico) y línea de alarma en −50 % de amplitud respecto al basal."
      },
      {
        id: "temg",
        name: "tEMG (Pedicular / XLIF)",
        short: "Sonda Monopolar / Bipolar",
        hardware: "Estímulo: Low-Current Stimulator (Cortex) o salida E-Stim dedicada (Limb) con sonda estéril monopolar (cátodo −) + aguja retorno anódica (+) en músculo paravertebral/borde · Registro: Limb Modules.",
        stim: [
          ["Modo / Polaridad", "Corriente Constante (CC) · Monopolar CATÓDICA (−) en sonda/tornillo · Ánodo (+) remoto"],
          ["Duración de pulso", "100 – 200 µs (0.1 – 0.2 ms)"],
          ["Frecuencia (Rate)", "1.0 – 3.0 Hz (típico 2.1 o 3.0 Hz para barrido ágil)"],
          ["Rango de Intensidad", "Tornillos: rampa 0 → 20 mA (hasta 30 mA) · Raíces/Pares craneales: 0.05 – 2.0 mA"]
        ],
        amp: [
          ["Canales EMG CSS", "Miotomas según nivel (L2–S1 en lumbar, rectos/intercostales en torácico, VII/IX–XII en cráneo)"],
          ["Filtros (HPF – LPF)", "10 – 30 Hz a 3000 Hz (o 10 – 5000 Hz) · Notch: OFF"],
          ["Timebase / Gain", "5 ms/div (50 ms; 2 ms/div en nervio facial) · Ganancia: 50 – 200 µV/div"],
          ["Verificación Corriente", "Activar indicador 'Delivered Current (mA)' en CSS para confirmar que no hay circuito abierto ni shunting"]
        ],
        cssTips: "En CSS usar la ventana 'Triggered EMG / Pedicle Screw' que grafica automáticamente el umbral mínimo (mA) por nivel/lado (L4-L, L4-R, L5-L...) con semáforo configurable (>10 mA verde, 6–10 mA amarillo, <6 mA rojo) y lo guarda directo en el reporte quirúrgico."
      },
      {
        id: "femg",
        name: "fEMG (EMG Libre)",
        short: "Vigilancia Continua + Audio",
        hardware: "Sin estimulador · Registro continuo simultáneo en Cortical Module (pares craneales III–XII) y Limb Modules (miotomas espinales C5–S4).",
        stim: [
          ["Estimulación", "Ninguna (registro espontáneo continuo en tiempo real)"],
          ["Control Previo", "Verificar TOF 4/4 antes de iniciar vigilancia (cualquier BNM silencia falsamente la fEMG)"],
          ["ESU / Cauterio", "Activar 'ESU Audio Mute' en CSS para silenciar automáticamente el altavoz durante uso de bisturí eléctrico"],
          ["Impedancias", "Mantener < 5 kΩ y cables trenzados para distinguir descargas neurotónicas de ruido de 50/60 Hz"]
        ],
        amp: [
          ["Canales EMG CSS", "Hasta 8–16 canales continuos visibles en pantalla dividida (ej. 4 ramas VII par o 6–8 miotomas)"],
          ["Filtros (HPF – LPF)", "10 – 30 Hz a 3000 Hz (en ruido de línea leve, HPF 30 Hz limpia deriva basal)"],
          ["Timebase / Gain", "100 – 200 ms/div (ventana 1 – 2 s continua) · Sensibilidad: 50 – 100 µV/div (200 µV si mucha actividad)"],
          ["Audio / Marcadores", "Audio asignado a canales críticos (especialmente VII par y raíces en descompresión) + botón rápido 'Event Marker'"]
        ],
        cssTips: "Activar el registro continuo (Continuous Save / Snapshot) para documentar brotes fásicos, descargas tónicas sostenidas y contabilizar el tiempo acumulado de Trenes A de Romstöck en cirugía de ángulo pontocerebeloso."
      },
      {
        id: "tof",
        name: "TOF (Tren de Cuatro)",
        short: "Control Relajación Muscular",
        hardware: "Estímulo: Limb Module (E-Stim en nervio cubital muñeca, tibial posterior tobillo o rama facial) · Registro: 1 canal EMG en ADM/APB, AH o músculo facial.",
        stim: [
          ["Modo / Tren", "Corriente Constante (CC) · Tren exacto de 4 pulsos"],
          ["Duración de pulso", "200 µs (0.2 ms)"],
          ["Frecuencia interna", "2.0 Hz (intervalo exacto de 500 ms entre cada pulso del tren)"],
          ["Intensidad", "Supramáxima (30 – 50 mA en extremidad; 15 – 25 mA en cara); repetir cada 15–30 min o tras cambio anestésico"]
        ],
        amp: [
          ["Registro CSS", "Canal único EMG (ADM para cubital / AH para tibial) en pestaña TOF dedicada"],
          ["Filtros (HPF – LPF)", "10 – 30 Hz a 3000 Hz"],
          ["Timebase / Gain", "200 – 250 ms/div (ventana 2.0 – 2.5 s para ver los 4 CMAP completos) · Gain: 1 – 5 mV/div"],
          ["Cálculo Automático", "CSS calcula automáticamente conteo (0/4 a 4/4) y relación T4/T1 (%)"]
        ],
        cssTips: "Realizar siempre el TOF en el lado NO parético del paciente y documentarlo en el Event Log de CSS antes de iniciar pruebas de tornillos (tEMG) o declarar pérdida de PEM."
      },
      {
        id: "phase",
        name: "Inversión de Fase",
        short: "Tira Subdural N20 / P20",
        hardware: "Estímulo: Limb Module E-Stim (nervio mediano contralateral) · Registro: Cortical Module (contactos 1–6 u 8 de tira subdural referenciados a Fz o mastoides contralateral).",
        stim: [
          ["Modo / Polaridad", "Corriente Constante (CC) · Nervio mediano contralateral a la craneotomía · Cátodo proximal (−)"],
          ["Duración de pulso", "200 – 300 µs"],
          ["Intensidad", "20 – 35 mA (supramáxima estable)"],
          ["Frecuencia (Rate)", "3.1 – 4.7 Hz (alta velocidad de adquisición para respuesta en 15–25 segundos)"]
        ],
        amp: [
          ["Montaje CSS", "Referencial: C1–Ref, C2–Ref, C3–Ref, C4–Ref, C5–Ref, C6–Ref (Ref en Fz o A contralateral)"],
          ["Filtros (HPF – LPF)", "30 – 500 Hz (o 30 – 1500 Hz) · Notch: OFF"],
          ["Timebase / Gain", "5 ms/div (ventana 50 ms) · Ganancia: 20 – 50 µV/div (señal cortical directa es 10–30× mayor que en scalp)"],
          ["Sweeps / Rej.", "50 – 100 promedios · Artifact Reject: 100 – 200 µV"]
        ],
        cssTips: "Al ser registro cortical directo, la amplitud es muy alta (20–100 µV): si la ventana se satura, subir la escala de ganancia a 50 µV/div y subir Artifact Reject. Colocar cursor vertical en ~20 ms para señalar de inmediato entre qué contactos ocurre el cruce P20 ↔ N20."
      },
      {
        id: "dcs",
        name: "Mapeo Cortical / Subcortical",
        short: "Taniguchi · Penfield · ECoG",
        hardware: "Estímulo: Cortical Module Low-Current Stimulator (sonda monopolar/aspirador dinámico o bipolar Penfield) + retorno anódico remoto en Fz · Registro: Limb Modules (mMEP 8–12 músculos) + Cortical Module (tira subdural para dcMEP y ECoG).",
        stim: [
          ["Taniguchi Subcortical", "Monopolar CÁTODO (−) en sonda/aspirador · Retorno ÁNODO (+) en Fz · Tren 5 pulsos, 500 µs (0.5 ms), ISI 2–4 ms (250–500 Hz), 1–2 Hz, 1–20 mA (1 mA ≈ 1 mm)"],
          ["Taniguchi Cortical / dcMEP", "Monopolar ÁNODO (+) en sonda o contacto de tira subdural · Retorno CÁTODO (−) en Fz · Tren 5 pulsos, 500 µs, ISI 3–4 ms, 2–20 mA"],
          ["Penfield (Lenguaje/Despierto)", "Sonda Bipolar (5 mm) · Pulsos bifásicos 1 ms a 50–60 Hz · Tren 2–4 s · 1–6 mA en despierto (máx. 10–15 mA dormido)"],
          ["Seguridad ECoG", "Vigilar ECoG en pantalla contigua tras cada disparo; tener solución salina a 4 °C lista ante postdescargas"]
        ],
        amp: [
          ["mMEP (Limb)", "8–12 músculos contralaterales (cara, MS, MI) · 30–3000 Hz · 10 ms/div (100 ms) · 50–200 µV/div · Single Sweep"],
          ["ECoG (Cortical)", "4–8 canales bipolares adyacentes de tira subdural (1–2, 2–3, 3–4...) · Filtros: 1 – 70 Hz · 1 s/div · 200–500 µV/div"],
          ["Notch / Artifact", "Notch 50/60 Hz solo si es necesario en ECoG; Artifact Reject OFF en mMEP"],
          ["dcMEP Continuo", "Configurar protocolo separado en CSS para alternar disparo automático de tira subdural cada 15–30 s durante la resección"]
        ],
        cssTips: "Crear en CSS dos botones de estímulo preconfigurados y etiquetados con color distinto: 'CORTICAL (+ Anodic)' y 'SUBCORTICAL (− Cathodic)' para evitar jamás el error de olvidar invertir la polaridad al profundizar en sustancia blanca."
      },
      {
        id: "baep",
        name: "PEATC / BAEP",
        short: "Módulo Auditivo Cortex",
        hardware: "Estímulo: Salida Auditiva del Cortical Module con transductores de inserción de espuma · Registro: Cortical Module (A1–Cz, A2–Cz y A1–A2 opcional).",
        stim: [
          ["Tipo de estímulo", "Clicks de 100 µs · Polaridad: Rarefacción o Alternante (alternante cancela artefacto y microfónica coclear)"],
          ["Intensidad / Masking", "90 – 100 dB nHL (o ~120 dB peSPL) en oído evaluado · Ruido blanco contralateral de enmascaramiento 60 dB"],
          ["Frecuencia (Rate)", "11.1 – 33.1 Hz (típico 11.1 o 19.3 Hz; si señal es buena, 21.1–27.7 Hz acelera actualización)"],
          ["Retardo Acústico", "Compensar ~0.8–0.9 ms del tubo plástico en el protocolo CSS (o medir latencia relativa al basal del paciente)"]
        ],
        amp: [
          ["Montajes CSS", "Ipsilateral: Ai–Cz (principal para Ondas I–V) · Contralateral: Ac–Cz (separa complejo IV–V)"],
          ["Filtros (HPF – LPF)", "100 – 3000 Hz (o 150 – 3000 Hz si hay ruido de baja frecuencia) · Notch: OFF"],
          ["Timebase / Gain", "1 – 1.5 ms/div (ventana 10 – 15 ms) · Ganancia: 0.1 – 0.5 µV/div"],
          ["Sweeps / Rej.", "500 – 2000 promedios (1000 estándar) · Artifact Reject: 10 – 25 µV"]
        ],
        cssTips: "Usar 'Waterfall / Stack' con superposición directa de la línea basal y colocar cursores en Ondas I, III y V. Configurar alerta visual en Trend de Onda V a +0.5 ms (amarillo) y +1.0 ms o −50 % amplitud (rojo)."
      },
      {
        id: "bcr",
        name: "Reflejo Bulbocavernoso",
        short: "Arco Sacro S2–S4 (BCR)",
        hardware: "Estímulo: Limb Module E-Stim (electrodos anillo/superficie en dorso de pene o clítoris) · Registro: Limb Module (agujas subdérmicas pares bilaterales en Esfínter Anal Externo).",
        stim: [
          ["Modo / Tren", "Corriente Constante (CC) · Tren multipulso de 4 – 5 pulsos (supera inhibición anestésica)"],
          ["Duración / ISI", "Pulso: 500 µs (0.5 ms) · Intervalo interpulso (ISI): 3.0 ms"],
          ["Frecuencia de tren", "0.5 – 2.3 Hz (evitar tasas altas que habitúen el reflejo)"],
          ["Intensidad", "20 – 40 mA (supramáxima estable; confirmar ausencia de halogenados y TOF 4/4)"]
        ],
        amp: [
          ["Montaje CSS", "2 canales: EAE Izquierdo y EAE Derecho (electrodos pares intramusculares/subdérmicos)"],
          ["Filtros (HPF – LPF)", "30 – 1500 Hz (o 30 – 3000 Hz) · Notch: OFF"],
          ["Timebase / Gain", "10 ms/div (ventana 100 ms) · Ganancia: 20 – 100 µV/div"],
          ["Promedios / Rej.", "1 a 5 barridos (puede verse en single sweep o en promedio corto de 3–5 trazos para estabilizar morfología)"]
        ],
        cssTips: "Si la señal basal es tenue, confirmar TIVA estricta (0 MAC halogenado) y probar doble tren de 4+4 pulsos o aumentar duración de pulso a 0.5 ms. Fijar basal bilateral antes de abrir la duramadre en médula anclada."
      },
      {
        id: "lsr_late",
        name: "LSR y Respuestas Tardías",
        short: "LSR · Onda F · Reflejo H",
        hardware: "LSR: Low-Current Stim (Cortex) en rama cigomática/mandibular + registro Cortical Module (Orbicular Ojos + Mentoniano). Onda F / Reflejo H: Limb Module E-Stim (fosa poplítea / muñeca) + registro Limb Module (Sóleo / AH / APB).",
        stim: [
          ["LSR (Espasmo VII)", "CC · Pulso 100 – 200 µs · 0.5 – 2.0 Hz · 5 – 20 mA (supramáximo sobre rama cigomática o mandibular)"],
          ["Reflejo H (Sóleo S1)", "CC · Pulso LARGO 500 – 1000 µs (1.0 ms) · Tasa LENTA 0.2 – 0.5 Hz · Submáximo (rampa 2 → 25 mA buscando H máx. antes de colisión)"],
          ["Onda F (Motor puro)", "CC · Pulso 200 µs · 0.5 – 1.0 Hz · SUPRAMÁXIMO (+25–30 % sobre M máx.), cátodo proximal"],
          ["Requisito común", "Sin relajación neuromuscular (TOF 4/4); TIVA ligera/estable para Onda F y Reflejo H"]
        ],
        amp: [
          ["LSR en CSS", "2 canales simultáneos (Directo Orbicular ~3.5 ms + LSR Mentoniano ~10 ms) · 30–3000 Hz · 5 ms/div (50 ms) · 50–200 µV/div"],
          ["Reflejo H en CSS", "Sóleo/Gastrocnemio · 20–3000 Hz · 5–10 ms/div (50–100 ms) · Gain 500 µV–2 mV/div · Single Sweep o 3–5 promedios"],
          ["Onda F en CSS", "Ventana Raster/Cascade de 10–20 barridos · 20–3000 Hz · 5 ms/div (MS) / 10 ms/div (MI) · Gain 200–500 µV/div"],
          ["Artifact Reject", "OFF en single sweep; en LSR confirmar siempre respuesta directa intacta en CH1"]
        ],
        cssTips: "En LSR usar la vista 'Waterfall / Cascade' para documentar el instante exacto de desaparición al colocar el teflón y confirmar tras irrigación tibia. En Onda F usar vista 'Raster' de 10–20 barridos para leer persistencia (%) y latencia mínima."
      },
      {
        id: "other",
        name: "PEV, 4º Ventrículo y EEG",
        short: "Visual LED · Tronco · Carótida",
        hardware: "PEV: Salida Visual LED del Cortical Module + registro O1/Oz/O2 y ERG en Cortical Module. 4º Ventrículo: Low-Current Stim (monopolar) + Cortical/Limb EMG (VII, tubo X, XII). EEG: 8–16 canales en Cortical Module.",
        stim: [
          ["PEV (Goggles LED)", "Flash LED rojo bilateral/alternante · Duración 10–20 ms · Tasa 1.0 – 1.5 Hz (nunca >2 Hz)"],
          ["4º Ventrículo", "Sonda monopolar CATÓDICA (−) · Pulso 200 µs · 1 – 3 Hz · 0.05 – 0.5 mA (iniciar 0.1–0.2 mA, máx. 1–2 mA)"],
          ["EEG Carotídeo", "Sin estímulo · Registro continuo simétrico bilateral 10-20 (Fp1–C3–O1, Fp1–T3–O1 y homólogos derechos)"],
          ["Anestesia PEV/EEG", "PEV exige TIVA estricta (0 MAC halogenado); EEG exige plano estable sin bolos durante pinzamiento"]
        ],
        amp: [
          ["PEV + ERG en CSS", "O1/Oz/O2–Fz + ERG periorbitario · 1 – 100 Hz (o 2–100 Hz) · 25 ms/div (250 ms) · 50–100 promedios · 2–5 µV/div"],
          ["4º Ventrículo en CSS", "VII (cara), IX–X (tubo endotraqueal EMG), XII (lengua) · 30–3000 Hz · 5 ms/div (50 ms) · 50–200 µV/div"],
          ["EEG en CSS", "1 – 70 Hz (LFF 1 Hz, HFF 70 Hz) · 30 mm/s (10 s/pantalla) · 7 µV/mm (50–70 µV/div) + DSA/CSA (espectrograma)"],
          ["Notch / Control", "Activar DSA/Spectral Edge Frequency (SEF95) en CSS para detectar asimetría carotídea de un vistazo"]
        ],
        cssTips: "En PEV configurar SIEMPRE el canal ERG justo debajo de Oz–Fz: si ambos desaparecen, revisar los goggles. En EEG carotídeo abrir la ventana CSA/DSA bilateral (Compressed Spectral Array) para detectar caída de frecuencias alfa/beta en segundos."
      }
    ]
  }
};


