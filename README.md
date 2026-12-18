# Atlas Clínico MNIO — Monitoreo Neurofisiológico Intraoperatorio

Aplicación web clínica interactiva de referencia rápida en **Monitoreo Neurofisiológico Intraoperatorio (MNIO / IONM)** diseñada para consulta en quirófano, tablets (iPad / Android) y docencia. Funciona **100 % sin conexión** y no requiere procesos de compilación.

## Contenido Clínico e Interactivo

1. **Potenciales Evocados Somatosensoriales (PESS / SSEP)**
   - Lámina anatómica realista interactiva de la vía cordonal posterior–lemnisco medial (Mediano y Tibial Posterior).
   - Simulador interactivo de onda N20 / P37 con línea basal, escenarios clínicos y evaluación automática de la **regla 50/10**.
2. **Potenciales Evocados Motores (PEM / tcMEP y Onda D)**
   - Lámina realista del tracto corticoespinal y catéter epidural de Onda D.
   - Simulador dual mMEP + Onda D (criterio Sala/Deletis), criterios por cirugía y lista de seguridad.
3. **EMG Estimulada / Desencadenada (tEMG)**
   - Lámina axial vertebral comparativa (pedículo íntegro vs. brecha cortical medial).
   - Evaluador interactivo de umbrales (mA) para tornillos lumbares, torácicos, acceso lateral XLIF y nervio facial (VII).
4. **EMG Libre / Espontánea (fEMG)**
   - Lámina combinada de ángulo pontocerebeloso (VII/VIII) y unidad motora espinal.
   - Monitor multicanal animado en tiempo real (brotes fásicos, descargas neurotónicas sostenidas, **Trenes A de Romstöck** con *Train Time* y artefactos).
5. **Pruebas Especiales (7 modalidades + 3 láminas anatómicas sincronizadas + simulador 7/7)**
   - Inversión de Fase (`N20/P20` en surco central).
   - **Mapeo Cortical y Subcortical** (biofísica Ánodo `+` cortical vs. Cátodo `−` subcortical, montaje completo, regla `1 mA ≈ 1 mm`, 2 casos clínicos paso a paso y simulador de 3 canales `mMEP + dcMEP + ECoG`).
   - PEATC / BAEP (Ondas I–V).
   - Reflejo Bulbocavernoso (`BCR` S2–S4).
   - Lateral Spread (`LSR / AMR` bicanal en espasmo hemifacial).
   - Respuestas Tardías (**Onda F** en cascada y **Reflejo H** con colisión antidrómica).
   - PEV + ERG simultáneo, EEG carotídeo y mapeo del piso del 4º ventrículo.
6. **Guías Transversales de Quirófano**
   - **Mapa Axial Interactivo 10-20 y 10-10 MNIO** (33 posiciones calibradas sobre corteza axial y 7 montajes).
   - Protocolo de Alerta Intraoperatoria (lista de verificación interactiva), Matriz de 10 Cirugías, Guía de Anestesia/Fisiología y Mapa de Miotomas (C3–S4) y Pares Craneales (III–XII).

## Uso en Tablet (iPad / Android) y GitHub Pages

- **Desde GitHub Pages (Recomendado para iPad/Android):**
  1. Activa **Settings → Pages → Deploy from a branch (`main` / root)** en este repositorio.
  2. Abre la URL HTTPS en Safari (iPad) o Chrome (Android).
  3. Toca **Compartir → Añadir a pantalla de inicio** (iPad) o **Instalar aplicación** (Android). Gracias al Service Worker (`sw.js`), la app y todas las láminas quedan almacenadas en caché para uso offline en quirófano.
- **Archivo único portable offline:** También se incluye `mnio-atlas-tablet.html` (generable con `build-tablet.ps1`) con todos los estilos, scripts y láminas anatómicas embebidos en un solo archivo.

> *Aviso:* Material de apoyo docente y referencia rápida basado en consensos ACNS, ASNM e ISIN. No sustituye el juicio clínico ni los protocolos institucionales de cada centro.
