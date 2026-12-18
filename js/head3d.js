/* ==========================================================================
   MOTOR 3D ANATÓMICO CRANEAL — Sistema Internacional 10-20 y 10-10 MNIO
   Renderizador Canvas 3D nativo (zero-dependency, 100% offline, táctil 60fps)
   Coordenadas anatómicas reales:
     +X Izquierda del paciente (Impares: Fp1, C3, T3, A1)
     -X Derecha del paciente   (Pares:   Fp2, C4, T4, A2)
     +Y Superior / Vértex (Cz)
     +Z Anterior / Nariz / Nasión
   ========================================================================== */

window.MNIOHead3D = (function () {
  // Geometría del cráneo elipsoidal anatómico
  const RX = 0.85;
  const RY = 1.00;
  const RZ = 1.03;

  // Mapeo geodésico exacto de los 33 electrodos 10-20 + 10-10 MNIO
  // thetaDeg: ángulo desde el vértex (0° = Cz, 72° = circunferencia 10%, 90° = plano Nz-Iz)
  // phiDeg: azimut anatómico (0° = +Z anterior/Nasión, -90° = Izq. paciente/+X, +90° = Der. paciente/-X, 180° = -Z posterior/Inión)
  function sphericalToSkull(thetaDeg, phiDeg, extraScale) {
    const t = (thetaDeg * Math.PI) / 180;
    const p = (phiDeg * Math.PI) / 180;
    const s = extraScale || 1.015;
    const sinT = Math.sin(t);
    const cosT = Math.cos(t);
    // Perfil craneal ligeramente más angosto en región frontal que parietal
    const zNorm = sinT * Math.cos(p);
    const xTaper = 1 - 0.08 * Math.max(0, zNorm);
    const x = -RX * xTaper * sinT * Math.sin(p) * s;
    const y = RY * cosT * s;
    const z = RZ * zNorm * s;
    return { x, y, z };
  }

  // Posiciones 3D calibradas para los 33 electrodos
  const POS_3D = {
    // Línea media sagital (Nz–Iz)
    Fpz: sphericalToSkull(72, 0),
    Fz:  sphericalToSkull(36, 0),
    Cz:  sphericalToSkull(0, 0),
    CPz: sphericalToSkull(18, 180),
    Pz:  sphericalToSkull(36, 180),
    Oz:  sphericalToSkull(72, 180),
    C5S: { x: 0, y: -0.96, z: -0.66 }, // Apófisis espinosa cervical posterior (nuca)

    // Circunferencia externa 10% (elevación 18° → theta = 72°)
    Fp1: sphericalToSkull(72, -18),
    Fp2: sphericalToSkull(72, 18),
    F7:  sphericalToSkull(72, -54),
    F8:  sphericalToSkull(72, 54),
    T3:  sphericalToSkull(72, -90),
    T4:  sphericalToSkull(72, 90),
    T5:  sphericalToSkull(72, -126),
    T6:  sphericalToSkull(72, 126),
    O1:  sphericalToSkull(72, -162),
    O2:  sphericalToSkull(72, 162),

    // Referencias auriculares (orejas 3D: +X = Izquierda A1, -X = Derecha A2)
    A1:  { x:  RX * 1.07, y: -0.26, z: -0.02 },
    A2:  { x: -RX * 1.07, y: -0.26, z: -0.02 },

    // Línea coronal central (A1–Cz–A2)
    C3:  sphericalToSkull(36, -90),
    C1:  sphericalToSkull(18, -90),
    C2:  sphericalToSkull(18, 90),
    C4:  sphericalToSkull(36, 90),

    // Fila motora MNIO anterior (1–2 cm anterior a C1–C4, sobre giro precentral)
    M3:  sphericalToSkull(40, -68),
    M1:  sphericalToSkull(23, -52),
    M2:  sphericalToSkull(23, 52),
    M4:  sphericalToSkull(40, 68),

    // Fila somatosensorial MNIO posterior (2 cm posterior a C3/C4, sobre giro postcentral S1)
    CP3: sphericalToSkull(40, -112),
    CP4: sphericalToSkull(40, 112),

    // Parasagital frontal y parietal
    F3:  sphericalToSkull(48, -38),
    F4:  sphericalToSkull(48, 38),
    P3:  sphericalToSkull(48, -142),
    P4:  sphericalToSkull(48, 142)
  };

  // Precomputar malla anatómica de la cabeza (cráneo + rostro suave + cuello) y corteza interna
  function evalHeadPoint(uLat, vLon) {
    // uLat: -0.58*PI (cuello/base) hasta +0.5*PI (vértex)
    // vLon: 0..2*PI (0 = +Z anterior, PI/2 = +X der, PI = -Z posterior)
    const cosL = Math.cos(uLat);
    const sinL = Math.sin(uLat);
    const cosP = Math.cos(vLon);
    const sinP = Math.sin(vLon);

    let x = RX * cosL * sinP;
    let y = RY * sinL;
    let z = RZ * cosL * cosP;

    // Estrechamiento frontal realista
    const frontFactor = Math.max(0, cosP);
    x *= 1 - 0.08 * frontFactor * Math.max(0, cosL);

    // Zona inferior: transición de cráneo a rostro/mandíbula (anterior) y cuello (posterior/inferior)
    if (uLat < -0.04) {
      const d = (-0.04 - uLat) / 0.54; // 0..1 hacia abajo
      // Adelgazamiento mandibular y cuello
      const jawTaper = 1 - 0.34 * Math.pow(d, 1.35);
      x *= jawTaper;
      if (cosP < 0) {
        // Nuca / cuello cervical posterior (aloja C5S)
        z *= 1 - 0.36 * Math.pow(d, 1.25);
      } else {
        // Cara anterior / mentón
        z *= 1 - 0.16 * Math.pow(d, 1.4);
      }
      y -= 0.16 * d;
    }

    // Puente y punta de nariz anatómica en +Z, uLat ~ -0.14..-0.30
    if (cosP > 0.85 && uLat < -0.02 && uLat > -0.38) {
      const noseH = Math.exp(-Math.pow((uLat + 0.19) / 0.095, 2));
      const noseW = Math.exp(-Math.pow((vLon > Math.PI ? vLon - 2 * Math.PI : vLon) / 0.17, 2));
      z += 0.21 * noseH * noseW;
      y -= 0.03 * noseH * noseW;
    }

    // Reborde supraorbitario / cuencas oculares sutiles
    if (cosP > 0.72 && uLat < -0.02 && uLat > -0.22) {
      const eyeLat = Math.exp(-Math.pow((uLat + 0.11) / 0.055, 2));
      const lonSigned = vLon > Math.PI ? vLon - 2 * Math.PI : vLon;
      const eyeL = Math.exp(-Math.pow((lonSigned + 0.32) / 0.14, 2));
      const eyeR = Math.exp(-Math.pow((lonSigned - 0.32) / 0.14, 2));
      z -= 0.06 * eyeLat * (eyeL + eyeR);
    }

    // Prominencia occipital / inión sutil en -Z
    if (cosP < -0.85 && Math.abs(uLat + 0.03) < 0.16) {
      const inion = Math.exp(-Math.pow((uLat + 0.03) / 0.07, 2)) * Math.pow(-cosP, 6);
      z -= 0.035 * inion;
    }

    return { x, y, z };
  }

  function buildMesh(latSteps, lonSteps, isCortex) {
    const quads = [];
    const latMin = isCortex ? -0.10 * Math.PI : -0.56 * Math.PI;
    const latMax = 0.495 * Math.PI;
    const grid = [];

    for (let i = 0; i <= latSteps; i++) {
      const u = latMin + (latMax - latMin) * (i / latSteps);
      const row = [];
      for (let j = 0; j <= lonSteps; j++) {
        const v = (2 * Math.PI * j) / lonSteps;
        if (isCortex) {
          const cosL = Math.cos(u);
          const sinL = Math.sin(u);
          const cosP = Math.cos(v);
          const sinP = Math.sin(v);
          const scale = 0.84;
          const xTaper = 1 - 0.07 * Math.max(0, cosP);
          // Hendidura de la fisura interhemisférica (x ≈ 0) y relieve sutil de circunvoluciones
          const interhem = 1 - 0.075 * Math.exp(-Math.pow(sinP / 0.10, 2)) * Math.max(0, sinL + 0.25);
          const gyri = 1 + 0.014 * Math.sin(u * 16 + v * 6) * Math.cos(v * 9 - u * 10);
          row.push({
            x: RX * xTaper * cosL * sinP * scale * gyri,
            y: RY * sinL * scale * interhem * gyri + 0.03,
            z: RZ * cosL * cosP * scale * gyri,
            u, v
          });
        } else {
          const pt = evalHeadPoint(u, v);
          pt.u = u;
          pt.v = v;
          row.push(pt);
        }
      }
      grid.push(row);
    }

    for (let i = 0; i < latSteps; i++) {
      for (let j = 0; j < lonSteps; j++) {
        const p0 = grid[i][j];
        const p1 = grid[i + 1][j];
        const p2 = grid[i + 1][j + 1];
        const p3 = grid[i][j + 1];

        // Normal del quad
        const ax = p1.x - p0.x, ay = p1.y - p0.y, az = p1.z - p0.z;
        const bx = p3.x - p0.x, by = p3.y - p0.y, bz = p3.z - p0.z;
        let nx = ay * bz - az * by;
        let ny = az * bx - ax * bz;
        let nz = ax * by - ay * bx;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        nx /= nLen; ny /= nLen; nz /= nLen;

        const cx = (p0.x + p1.x + p2.x + p3.x) * 0.25;
        const cy = (p0.y + p1.y + p2.y + p3.y) * 0.25;
        const cz = (p0.z + p1.z + p2.z + p3.z) * 0.25;

        // Asegurar normal saliente
        if (nx * cx + ny * cy + nz * cz < 0) {
          nx = -nx; ny = -ny; nz = -nz;
        }

        // Color base anatómico (para corteza: giro precentral rojo y postcentral azul)
        let baseRgb = isCortex ? [232, 214, 196] : [229, 200, 178];
        if (isCortex) {
          // Surco central real oblicuo: de z ≈ -0.10 en línea media (|x|=0) a z ≈ +0.16 en lateral (|x|=0.7)
          const absX = Math.abs(cx);
          const centralZ = -0.10 + 0.36 * absX;
          const dz = cz - centralZ;
          if (cy > 0.16 && absX > 0.04) {
            if (dz > 0.01 && dz < 0.22) {
              // Giro precentral (Corteza Motora Primaria)
              baseRgb = [228, 128, 128];
            } else if (dz <= 0.01 && dz > -0.20) {
              // Giro postcentral (Corteza Somatosensorial Primaria S1)
              baseRgb = [122, 178, 232];
            }
          }
          // Fisura interhemisférica sutil
          if (absX < 0.045 && cy > 0.12) {
            baseRgb = [148, 126, 114];
          }
        } else {
          // Cuero cabelludo / cráneo superior ligeramente más cálido y zona cervical más neutra
          if (cy < -0.58) baseRgb = [212, 184, 164];
        }

        quads.push({
          pts: [p0, p1, p2, p3],
          n: { x: nx, y: ny, z: nz },
          c: { x: cx, y: cy, z: cz },
          rgb: baseRgb,
          isCortex
        });
      }
    }
    return quads;
  }

  // Orejas 3D anatómicas (elipsoides aplanados laterales)
  function buildEarQuads(side) {
    // side = -1 (A1 izq) o +1 (A2 der)
    const quads = [];
    const latS = 8, lonS = 10;
    const grid = [];
    for (let i = 0; i <= latS; i++) {
      const u = -Math.PI / 2 + (Math.PI * i) / latS;
      const row = [];
      for (let j = 0; j <= lonS; j++) {
        const v = (2 * Math.PI * j) / lonS;
        const x = side * (RX * 0.96 + 0.11 * Math.cos(u) * Math.cos(v));
        const y = -0.22 + 0.22 * Math.sin(u);
        const z = -0.04 + 0.12 * Math.cos(u) * Math.sin(v);
        row.push({ x, y, z });
      }
      grid.push(row);
    }
    for (let i = 0; i < latS; i++) {
      for (let j = 0; j < lonS; j++) {
        const p0 = grid[i][j], p1 = grid[i + 1][j], p2 = grid[i + 1][j + 1], p3 = grid[i][j + 1];
        const cx = (p0.x + p1.x + p2.x + p3.x) * 0.25;
        const cy = (p0.y + p1.y + p2.y + p3.y) * 0.25;
        const cz = (p0.z + p1.z + p2.z + p3.z) * 0.25;
        const nx = cx - side * RX * 0.96;
        const ny = cy + 0.22;
        const nz = cz + 0.04;
        const nl = Math.hypot(nx, ny, nz) || 1;
        quads.push({
          pts: [p0, p1, p2, p3],
          n: { x: nx / nl, y: ny / nl, z: nz / nl },
          c: { x: cx, y: cy, z: cz },
          rgb: [219, 182, 158],
          isCortex: false
        });
      }
    }
    return quads;
  }

  const HEAD_QUADS = buildMesh(22, 32, false).concat(buildEarQuads(-1), buildEarQuads(1));
  const CORTEX_QUADS = buildMesh(18, 28, true);

  // Curvas guía 10-20 sobre la superficie craneal
  function buildGuideCurves() {
    const curves = [];
    // 1. Meridiano Sagital (Nz -> Cz -> Iz)
    const sag = [];
    for (let a = -90; a <= 90; a += 6) {
      sag.push(sphericalToSkull(Math.abs(a), a < 0 ? 0 : 180, 1.008));
    }
    curves.push({ pts: sag, major: true });

    // 2. Meridiano Coronal (A1 -> Cz -> A2)
    const cor = [];
    for (let a = -90; a <= 90; a += 6) {
      cor.push(sphericalToSkull(Math.abs(a), a < 0 ? -90 : 90, 1.008));
    }
    curves.push({ pts: cor, major: true });

    // 3. Circunferencia 10% (theta = 72°)
    const ring10 = [];
    for (let p = 0; p <= 360; p += 10) {
      ring10.push(sphericalToSkull(72, p, 1.008));
    }
    curves.push({ pts: ring10, major: true });

    // 4. Anillo parasagital intermedio (theta = 36°)
    const ring20 = [];
    for (let p = 0; p <= 360; p += 12) {
      ring20.push(sphericalToSkull(36, p, 1.008));
    }
    curves.push({ pts: ring20, major: false });

    return curves;
  }
  const GUIDE_CURVES = buildGuideCurves();

  // Crear arco geodésico 3D elevado entre dos electrodos (para visualizar montajes)
  function buildGeodesicArc(idA, idB, lift) {
    const a = POS_3D[idA];
    const b = POS_3D[idB];
    if (!a || !b) return [];
    const pts = [];
    const steps = 22;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const lx = a.x + (b.x - a.x) * t;
      const ly = a.y + (b.y - a.y) * t;
      const lz = a.z + (b.z - a.z) * t;

      // Proyectar suavemente sobre superficie exterior craneal + elevación parabólica
      const arcBoost = Math.sin(Math.PI * t) * (lift || 0.14);
      const normR = Math.hypot(lx / RX, ly / RY, lz / RZ) || 1;
      // Si alguno es C5S o auricular, mantener trayectoria externa suave sin hundirse en el cráneo
      const minSurface = Math.max(normR, 1.04);
      const factor = (minSurface + arcBoost) / normR;
      pts.push({ x: lx * factor, y: ly * factor, z: lz * factor });
    }
    return pts;
  }

  function elecColor(group) {
    if (group === "mnio-motor") return "#dc2626";
    if (group === "mnio-sensory") return "#0284c7";
    if (group === "ref") return "#0d9488";
    return "#0f172a";
  }

  /* ------------------------------------------------------------------------
     INSTANCIA INTERACTIVA DEL VISOR 3D
     ------------------------------------------------------------------------ */
  function create(canvas, options) {
    const electrodes = options.electrodes || [];
    const onSelect = options.onSelect || function () {};

    let yaw = -0.58;   // rad (oblicua 3/4 anterior-izquierda inicial)
    let pitch = 0.56;  // rad (vista ligeramente superior mostrando corteza y cara)
    let zoom = 1.0;
    let targetYaw = yaw;
    let targetPitch = pitch;
    let showCortex = true;
    let showGuides = true;
    let showMNIO = true;
    let autoRotate = false;

    let activePreset = options.preset || { highlight: [], connections: [] };
    let selectedId = options.selectedId || "Cz";
    let activeCraniotomy = null;
    let craniotomySide = "L"; // "L" | "R"
    let conflictSet = new Set();
    let altSet = new Set();

    let rafId = null;
    let destroyed = false;
    let projectedNodes = [];

    // Cámara: rotación Euler (yaw alrededor de Y, luego pitch alrededor de X)
    function transformPoint(p) {
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);

      // Rotación Y (yaw)
      const x1 = p.x * cy + p.z * sy;
      const y1 = p.y;
      const z1 = -p.x * sy + p.z * cy;

      // Rotación X (pitch)
      const x2 = x1;
      const y2 = y1 * cp - z1 * sp;
      const z2 = y1 * sp + z1 * cp;

      return { x: x2, y: y2, z: z2 };
    }

    function project(pt, w, h) {
      const camDist = 4.2;
      const fov = Math.min(w, h) * 0.43 * zoom;
      const persp = camDist / (camDist - pt.z);
      return {
        sx: w * 0.5 + pt.x * fov * persp,
        sy: h * 0.50 - pt.y * fov * persp,
        z: pt.z,
        scale: persp
      };
    }

    function drawQuads(ctx, quads, w, h, alpha, isDarkBg) {
      // Dirección de luz clave (frontal-superior-izquierda) y luz de relleno
      const lx = -0.35, ly = 0.65, lz = 0.67;
      const renderList = [];

      for (let i = 0; i < quads.length; i++) {
        const q = quads[i];
        const tc = transformPoint(q.c);
        const tn = transformPoint(q.n);
        // Backface culling (solo caras visibles hacia la cámara +Z)
        if (tn.z < -0.08) continue;

        const pts2d = q.pts.map((pt) => project(transformPoint(pt), w, h));
        const diff = Math.max(0, tn.x * lx + tn.y * ly + tn.z * lz);
        const rim = Math.pow(1 - Math.max(0, tn.z), 2.4) * 0.22;
        const spec = Math.pow(Math.max(0, tn.z * 0.85 + tn.y * 0.4), 14) * (q.isCortex ? 0.14 : 0.10);
        const shade = 0.44 + 0.56 * diff + rim;

        const r = Math.min(255, Math.round(q.rgb[0] * shade + 255 * spec));
        const g = Math.min(255, Math.round(q.rgb[1] * shade + 255 * spec));
        const b = Math.min(255, Math.round(q.rgb[2] * shade + 255 * spec));

        renderList.push({ pts2d, z: tc.z, r, g, b });
      }

      // Painter's algorithm (más lejano primero)
      renderList.sort((a, b) => a.z - b.z);

      for (let i = 0; i < renderList.length; i++) {
        const item = renderList[i];
        const p = item.pts2d;
        ctx.beginPath();
        ctx.moveTo(p[0].sx, p[0].sy);
        ctx.lineTo(p[1].sx, p[1].sy);
        ctx.lineTo(p[2].sx, p[2].sy);
        ctx.lineTo(p[3].sx, p[3].sy);
        ctx.closePath();
        ctx.fillStyle = `rgba(${item.r}, ${item.g}, ${item.b}, ${alpha})`;
        ctx.fill();
        ctx.strokeStyle = isDarkBg
          ? `rgba(${item.r}, ${item.g}, ${item.b}, ${Math.min(1, alpha * 0.85)})`
          : `rgba(${Math.max(0, item.r - 12)}, ${Math.max(0, item.g - 12)}, ${Math.max(0, item.b - 12)}, ${alpha * 0.55})`;
        ctx.lineWidth = 0.65;
        ctx.stroke();
      }
    }

    function drawFrame() {
      if (destroyed) return;
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(220, Math.floor(rect.width));
      const h = Math.max(260, Math.floor(rect.height));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Fondo clínico radial elegante (oscuro profundo estilo estación quirúrgica 3D)
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      grad.addColorStop(0, "#13223a");
      grad.addColorStop(0.65, "#0b1424");
      grad.addColorStop(1, "#060b14");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Sombra proyectada sutil bajo la cabeza
      ctx.save();
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.88, Math.min(w, h) * 0.24 * zoom, Math.min(w, h) * 0.045 * zoom, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 1. Corteza cerebral 3D interna (cuando está activa la transparencia craneal)
      if (showCortex) {
        drawQuads(ctx, CORTEX_QUADS, w, h, 0.96, true);
        drawQuads(ctx, HEAD_QUADS, w, h, 0.34, true);
      } else {
        drawQuads(ctx, HEAD_QUADS, w, h, 0.96, true);
      }

      // 2. Meridianos y anillos geodésicos 10-20
      if (showGuides) {
        GUIDE_CURVES.forEach((curve) => {
          ctx.beginPath();
          let started = false;
          for (let i = 0; i < curve.pts.length; i++) {
            const tp = transformPoint(curve.pts[i]);
            const pr = project(tp, w, h);
            if (tp.z > -0.18) {
              if (!started) { ctx.moveTo(pr.sx, pr.sy); started = true; }
              else ctx.lineTo(pr.sx, pr.sy);
            } else {
              started = false;
            }
          }
          ctx.strokeStyle = curve.major ? "rgba(186, 230, 253, 0.52)" : "rgba(186, 230, 253, 0.24)";
          ctx.lineWidth = curve.major ? 1.5 : 1.1;
          ctx.setLineDash(curve.major ? [5, 5] : [3, 6]);
          ctx.stroke();
          ctx.setLineDash([]);
        });
      }

      // 2B. Parche 3D de Campo Quirúrgico / Craneotomía sobre la superficie craneal
      if (activeCraniotomy && activeCraniotomy.patch3d) {
        const p3 = activeCraniotomy.patch3d;
        const flip = (activeCraniotomy.sided && craniotomySide === "R") ? -1 : 1;
        const centerPhi = p3.phiDeg * flip;
        const ringPts = [];
        const steps = 40;
        for (let i = 0; i <= steps; i++) {
          const ang = (2 * Math.PI * i) / steps;
          const th = Math.max(2, Math.min(132, p3.thetaDeg + p3.radTheta * Math.cos(ang)));
          const ph = centerPhi + p3.radPhi * Math.sin(ang);
          let pt3;
          if (th > 92) {
            // Proyección suave bajando hacia nuca/cuello (suboccipital línea media)
            const uLat = ((90 - th) * Math.PI) / 180;
            const vLon = (-ph * Math.PI) / 180;
            const ep = evalHeadPoint(uLat, vLon);
            pt3 = { x: ep.x * 1.03, y: ep.y * 1.03, z: ep.z * 1.03 };
          } else {
            pt3 = sphericalToSkull(th, ph, 1.024);
          }
          const tp = transformPoint(pt3);
          const pr = project(tp, w, h);
          ringPts.push({ sx: pr.sx, sy: pr.sy, z: tp.z });
        }

        // Centro del parche para etiqueta
        let cPt3;
        if (p3.thetaDeg > 92) {
          const uLat = ((90 - p3.thetaDeg) * Math.PI) / 180;
          const vLon = (-centerPhi * Math.PI) / 180;
          const ep = evalHeadPoint(uLat, vLon);
          cPt3 = { x: ep.x * 1.05, y: ep.y * 1.05, z: ep.z * 1.05 };
        } else {
          cPt3 = sphericalToSkull(p3.thetaDeg, centerPhi, 1.045);
        }
        const cTp = transformPoint(cPt3);
        const cPr = project(cTp, w, h);

        const visibleFront = ringPts.filter((p) => p.z > -0.22);
        if (visibleFront.length >= 6) {
          ctx.save();
          ctx.beginPath();
          visibleFront.forEach((p, idx) => {
            if (idx === 0) ctx.moveTo(p.sx, p.sy);
            else ctx.lineTo(p.sx, p.sy);
          });
          ctx.closePath();
          ctx.fillStyle = cTp.z > -0.1 ? "rgba(245, 158, 11, 0.28)" : "rgba(245, 158, 11, 0.12)";
          ctx.fill();
          ctx.strokeStyle = cTp.z > -0.1 ? "#f59e0b" : "rgba(245, 158, 11, 0.45)";
          ctx.lineWidth = 2.6;
          ctx.setLineDash([7, 5]);
          ctx.stroke();
          ctx.setLineDash([]);

          if (cTp.z > 0.05) {
            const sideLbl = activeCraniotomy.sided ? (craniotomySide === "L" ? " (IZQ)" : " (DER)") : "";
            const tag = "CAMPO ESTÉRIL" + sideLbl;
            ctx.font = "800 10px Segoe UI, sans-serif";
            const tw = ctx.measureText(tag).width + 14;
            ctx.fillStyle = "rgba(120, 53, 15, 0.90)";
            ctx.strokeStyle = "#fbbf24";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(cPr.sx - tw / 2, cPr.sy - 10, tw, 19, 9);
            else ctx.rect(cPr.sx - tw / 2, cPr.sy - 10, tw, 19);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#fef3c7";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(tag, cPr.sx, cPr.sy);
          }
          ctx.restore();
        }
      }

      // 3. Arcos geodésicos 3D del montaje activo
      const conns = activePreset.connections || [];
      conns.forEach((c, idx) => {
        const lift = 0.11 + (idx % 3) * 0.045;
        const arcPts = buildGeodesicArc(c.from, c.to, lift);
        if (arcPts.length < 2) return;

        const transformed = arcPts.map((pt) => {
          const tp = transformPoint(pt);
          const pr = project(tp, w, h);
          return { sx: pr.sx, sy: pr.sy, z: tp.z };
        });

        const mid = transformed[Math.floor(transformed.length / 2)];
        const alpha = mid.z > -0.15 ? 0.95 : 0.32;

        ctx.save();
        ctx.strokeStyle = c.color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 3.2;
        if (c.dashed) ctx.setLineDash([7, 5]);
        ctx.shadowColor = c.color;
        ctx.shadowBlur = mid.z > 0 ? 10 : 0;
        ctx.beginPath();
        transformed.forEach((p, i) => {
          if (i === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        });
        ctx.stroke();
        ctx.setLineDash([]);

        // Etiqueta flotante del canal en el punto medio del arco si está en la cara frontal
        if (mid.z > -0.05) {
          const txt = `${c.from}–${c.to}`;
          ctx.font = "700 10.5px Consolas, monospace";
          const tw = ctx.measureText(txt).width + 12;
          ctx.shadowBlur = 0;
          ctx.fillStyle = "rgba(6, 11, 20, 0.88)";
          ctx.strokeStyle = c.color;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(mid.sx - tw / 2, mid.sy - 10, tw, 19, 9);
          else ctx.rect(mid.sx - tw / 2, mid.sy - 10, tw, 19);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(txt, mid.sx, mid.sy);
        }
        ctx.restore();
      });

      // 4. Electrodos 3D (ordenados por profundidad Z)
      const hlSet = new Set(activePreset.highlight || []);
      const isFiltered = hlSet.size > 0;

      const visibleElecs = electrodes.filter((e) => {
        if (!POS_3D[e.id]) return false;
        if (!showMNIO && (e.group === "mnio-motor" || e.group === "mnio-sensory")) {
          return hlSet.has(e.id);
        }
        return true;
      });

      projectedNodes = visibleElecs.map((e) => {
        const tp = transformPoint(POS_3D[e.id]);
        const pr = project(tp, w, h);
        return { elec: e, tp, pr };
      });

      projectedNodes.sort((a, b) => a.tp.z - b.tp.z);

      projectedNodes.forEach(({ elec, tp, pr }) => {
        const isFront = tp.z > -0.14;
        const isConflict = conflictSet.has(elec.id);
        const isAlt = altSet.has(elec.id);
        const hasCranio = Boolean(activeCraniotomy && activeCraniotomy.id !== "none");
        const isHighlighted = !isFiltered || hlSet.has(elec.id) || isConflict || isAlt;
        const isSelected = elec.id === selectedId;
        const bg = isConflict ? "#b91c1c" : elecColor(elec.group);

        const baseR = (isSelected ? 15.5 : (isConflict || isAlt) ? 14.5 : 13.5) * pr.scale * (0.85 + 0.15 * zoom);
        const r = Math.max(9.5, Math.min(22, baseR));
        let opacity = isFront ? 1.0 : 0.20;
        if (!isHighlighted && !isSelected) opacity *= 0.34;
        if (hasCranio && !isConflict && !isAlt && !isSelected && !isFiltered) opacity *= 0.52;

        ctx.save();
        ctx.globalAlpha = opacity;

        // Halo verde esmeralda para alternativas seguras recomendadas
        if (isAlt && isFront) {
          ctx.strokeStyle = "#10b981";
          ctx.lineWidth = 3.2;
          ctx.shadowColor = "#10b981";
          ctx.shadowBlur = 9;
          ctx.beginPath();
          ctx.arc(pr.sx, pr.sy, r + 4.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.shadowBlur = 0;
        }

        // Anillo ámbar/rojo de conflicto dentro de campo estéril
        if (isConflict && isFront) {
          ctx.strokeStyle = "#f59e0b";
          ctx.lineWidth = 2.8;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.arc(pr.sx, pr.sy, r + 4.8, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Anillo dorado de electrodo seleccionado
        if (isSelected) {
          ctx.strokeStyle = "#fbbf24";
          ctx.lineWidth = 3;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.arc(pr.sx, pr.sy, r + 6.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Esfera del electrodo
        ctx.fillStyle = bg;
        ctx.strokeStyle = isConflict ? "#fde68a" : "#ffffff";
        ctx.lineWidth = isSelected ? 2.6 : 1.9;
        if (isFront && isHighlighted) {
          ctx.shadowColor = "rgba(0,0,0,0.55)";
          ctx.shadowBlur = 7;
        }
        ctx.beginPath();
        ctx.arc(pr.sx, pr.sy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.stroke();

        // Etiqueta del electrodo
        if (isFront || isSelected) {
          ctx.fillStyle = "#ffffff";
          ctx.font = `800 ${elec.id.length >= 3 ? Math.max(8.5, r * 0.62) : Math.max(9.5, r * 0.72)}px Consolas, monospace`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(elec.id, pr.sx, pr.sy + 0.5);
        }

        // Insignia "✕" en electrodo invadido por craneotomía
        if (isConflict && isFront) {
          const bx = pr.sx + r * 0.74;
          const by = pr.sy - r * 0.74;
          ctx.fillStyle = "#f59e0b";
          ctx.beginPath();
          ctx.arc(bx, by, 6.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#111827";
          ctx.font = "900 8.5px Segoe UI, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("✕", bx, by + 0.5);
        }
        ctx.restore();
      });

      // 5. Indicadores de orientación 3D en el HUD del canvas
      const refPoints = [
        { lbl: "NASIÓN (Ant.)", p: { x: 0, y: -0.08, z: RZ * 1.32 }, color: "#7dd3fc" },
        { lbl: "INIÓN (Post.)", p: { x: 0, y: -0.05, z: -RZ * 1.28 }, color: "#94a3b8" },
        { lbl: "IZQ (Impares)", p: { x: RX * 1.38, y: 0, z: 0 }, color: "#cbd5e1" },
        { lbl: "DER (Pares)", p: { x: -RX * 1.38, y: 0, z: 0 }, color: "#cbd5e1" }
      ];
      ctx.font = "700 10.5px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      refPoints.forEach((rp) => {
        const tp = transformPoint(rp.p);
        if (tp.z < -0.35) return;
        const pr = project(tp, w, h);
        ctx.fillStyle = rp.color;
        ctx.globalAlpha = 0.78;
        ctx.fillText(rp.lbl, pr.sx, pr.sy);
      });
      ctx.globalAlpha = 1;

      // Leyenda cortical en esquina superior izquierda del canvas 3D
      if (showCortex) {
        ctx.fillStyle = "rgba(6, 11, 20, 0.76)";
        ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(12, 12, 168, 46, 9);
        else ctx.rect(12, 12, 168, 46);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = "left";
        ctx.font = "700 11px Segoe UI, sans-serif";
        ctx.fillStyle = "#fca5a5";
        ctx.fillText("● Giro Precentral (Motor)", 22, 27);
        ctx.fillStyle = "#7dd3fc";
        ctx.fillText("● Giro Postcentral (S1)", 22, 45);
      }

      // Instrucción sutil inferior (adaptada a pantallas angostas)
      ctx.fillStyle = "rgba(148, 163, 184, 0.72)";
      ctx.font = w < 420 ? "600 9.5px Segoe UI, sans-serif" : "600 11px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        w < 420 ? "Arrastra 360° · Toca electrodos · Pellizca zoom" : "Arrastra para rotar 360° · Toca cualquier electrodo · Pellizco/rueda para zoom",
        w * 0.5,
        h - 12
      );
    }

    function tick() {
      if (destroyed) return;
      if (autoRotate && !isPointerDown) {
        targetYaw += 0.0065;
      }
      // Interpolación suave hacia cámara objetivo
      yaw += (targetYaw - yaw) * 0.16;
      pitch += (targetPitch - pitch) * 0.16;
      drawFrame();
      rafId = requestAnimationFrame(tick);
    }

    // Interacción táctil y ratón (rotar, zoom, tocar electrodo)
    let isPointerDown = false;
    let movedDist = 0;
    let lastX = 0, lastY = 0;
    let pinchDist = 0;
    let pinchZoomStart = 1;

    function pickElectrode(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      let best = null;
      let bestDist = 28; // Radio táctil generoso
      for (let i = projectedNodes.length - 1; i >= 0; i--) {
        const node = projectedNodes[i];
        if (node.tp.z < -0.18) continue;
        const d = Math.hypot(node.pr.sx - x, node.pr.sy - y);
        if (d < bestDist) {
          bestDist = d;
          best = node.elec;
        }
      }
      if (best) {
        selectedId = best.id;
        onSelect(best.id);
      }
    }

    canvas.addEventListener("mousedown", (e) => {
      isPointerDown = true;
      autoRotate = false;
      movedDist = 0;
      lastX = e.clientX;
      lastY = e.clientY;
    });

    function onMouseMove(e) {
      if (!isPointerDown) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      movedDist += Math.hypot(dx, dy);
      targetYaw += dx * 0.009;
      targetPitch = Math.max(-1.35, Math.min(1.52, targetPitch + dy * 0.009));
      lastX = e.clientX;
      lastY = e.clientY;
    }

    function onMouseUp(e) {
      if (!isPointerDown) return;
      isPointerDown = false;
      if (movedDist < 7) pickElectrode(e.clientX, e.clientY);
    }

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);

    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      zoom = Math.max(0.75, Math.min(1.55, zoom - Math.sign(e.deltaY) * 0.08));
    }, { passive: false });

    canvas.addEventListener("touchstart", (e) => {
      autoRotate = false;
      if (e.touches.length === 2) {
        isPointerDown = false;
        pinchDist = Math.hypot(
          e.touches[1].clientX - e.touches[0].clientX,
          e.touches[1].clientY - e.touches[0].clientY
        );
        pinchZoomStart = zoom;
      } else if (e.touches.length === 1) {
        isPointerDown = true;
        movedDist = 0;
        lastX = e.touches[0].clientX;
        lastY = e.touches[0].clientY;
      }
    }, { passive: true });

    canvas.addEventListener("touchmove", (e) => {
      if (e.touches.length === 2 && pinchDist > 0) {
        e.preventDefault();
        const d = Math.hypot(
          e.touches[1].clientX - e.touches[0].clientX,
          e.touches[1].clientY - e.touches[0].clientY
        );
        zoom = Math.max(0.75, Math.min(1.55, pinchZoomStart * (d / pinchDist)));
      } else if (e.touches.length === 1 && isPointerDown) {
        e.preventDefault();
        const dx = e.touches[0].clientX - lastX;
        const dy = e.touches[0].clientY - lastY;
        movedDist += Math.hypot(dx, dy);
        targetYaw += dx * 0.010;
        targetPitch = Math.max(-1.35, Math.min(1.52, targetPitch + dy * 0.010));
        lastX = e.touches[0].clientX;
        lastY = e.touches[0].clientY;
      }
    }, { passive: false });

    canvas.addEventListener("touchend", (e) => {
      if (isPointerDown && movedDist < 10 && e.changedTouches.length > 0) {
        pickElectrode(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
      }
      isPointerDown = false;
      pinchDist = 0;
    });

    rafId = requestAnimationFrame(tick);

    return {
      setPreset(preset) { activePreset = preset || { highlight: [], connections: [] }; },
      setSelected(id) { selectedId = id; },
      setShowCortex(v) { showCortex = Boolean(v); },
      setShowGuides(v) { showGuides = Boolean(v); },
      setShowMNIO(v) { showMNIO = Boolean(v); },
      setAutoRotate(v) { autoRotate = Boolean(v); },
      setCraniotomy(cranio, side) {
        activeCraniotomy = cranio && cranio.id !== "none" ? cranio : null;
        craniotomySide = side || "L";
        if (activeCraniotomy) {
          const isR = activeCraniotomy.sided && craniotomySide === "R";
          conflictSet = new Set(isR ? activeCraniotomy.conflictR : activeCraniotomy.conflictL);
          altSet = new Set(isR ? activeCraniotomy.altR : activeCraniotomy.altL);
          const cam = isR ? activeCraniotomy.camR : activeCraniotomy.camL;
          if (cam) {
            autoRotate = false;
            targetYaw = cam.yaw;
            targetPitch = cam.pitch;
          }
        } else {
          conflictSet = new Set();
          altSet = new Set();
        }
      },
      setView(viewName) {
        autoRotate = false;
        if (viewName === "oblique")   { targetYaw = -0.58;   targetPitch = 0.54; zoom = 1.0; }
        if (viewName === "superior")  { targetYaw = Math.PI; targetPitch = 1.50; zoom = 1.02; }
        if (viewName === "left")      { targetYaw = -1.57;   targetPitch = 0.14; zoom = 1.0; }
        if (viewName === "right")     { targetYaw = 1.57;    targetPitch = 0.14; zoom = 1.0; }
        if (viewName === "anterior")  { targetYaw = 0;       targetPitch = 0.14; zoom = 1.0; }
        if (viewName === "posterior") { targetYaw = Math.PI; targetPitch = 0.12; zoom = 1.0; }
      },
      destroy() {
        destroyed = true;
        if (rafId !== null) cancelAnimationFrame(rafId);
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("mouseup", onMouseUp);
      }
    };
  }

  return { create };
})();
