/**
 * Contextual Navigation Radar & Globe Minimap Engine (Phase 7)
 *
 * Dual-mode tactical instrument:
 * - Orbital Mode: top-down solar-system / SOI body radar plotting bodies & spacecraft position.
 * - Surface / Atmospheric Mode: lat/lon proximity map plotting nearby geological landmarks.
 */

export function computeOrbitalRadarBlips({
  centerPos = { x: 0, y: 0, z: 0 },
  cameraPos = { x: 0, y: 0, z: 0 },
  entities = [],
  rangeUnits = 60,
  activeId = null
}) {
  const span = Math.max(1, Number(rangeUnits) || 60);
  const camDx = (cameraPos.x - centerPos.x) / span;
  const camDz = (cameraPos.z - centerPos.z) / span;

  const blips = [];
  for (let i = 0; i < entities.length; i += 1) {
    const ent = entities[i];
    if (!ent?.pos) continue;
    const nx = (ent.pos.x - centerPos.x) / span;
    const nz = (ent.pos.z - centerPos.z) / span;
    const dist = Math.hypot(nx, nz);
    if (dist > 1.25) continue;
    blips.push({
      id: ent.id,
      name: ent.name || ent.id,
      nx: Math.max(-0.94, Math.min(0.94, nx)),
      ny: Math.max(-0.94, Math.min(0.94, nz)),
      isActive: ent.id === activeId,
      color: ent.color || "#93c5fd",
      radiusPx: ent.id === "sun" ? 4.2 : (ent.id === activeId ? 3.6 : 2.3)
    });
  }

  return {
    craft: {
      nx: Math.max(-0.94, Math.min(0.94, camDx)),
      ny: Math.max(-0.94, Math.min(0.94, camDz))
    },
    blips
  };
}

export function computeSurfaceRadarBlips({
  latDeg = 0,
  lonDeg = 0,
  landmarks = []
}) {
  const blips = [];
  for (let i = 0; i < landmarks.length; i += 1) {
    const lm = landmarks[i];
    let dLon = ((lm.lonDeg - lonDeg + 540) % 360) - 180;
    const dLat = lm.latDeg - latDeg;
    const nx = Math.max(-0.92, Math.min(0.92, dLon / 90));
    const ny = Math.max(-0.92, Math.min(0.92, -dLat / 60));
    blips.push({
      id: lm.id,
      name: lm.nameAr || lm.id,
      nx,
      ny,
      isActive: Math.abs(dLon) < 12 && Math.abs(dLat) < 12,
      color: lm.biome === "volcano" ? "#fb923c" : (lm.biome === "polar_ice" ? "#bae6fd" : "#34d399"),
      radiusPx: 3.0
    });
  }
  return {
    craft: { nx: 0, ny: 0 },
    blips
  };
}

export function createNavigationRadar(canvas) {
  if (!canvas) return { update: () => {} };
  const ctx = canvas.getContext("2d");
  if (!ctx) return { update: () => {} };

  const update = ({
    mode = "ORBITAL",
    title = "رادار المدار",
    radarData,
    headingRad = 0
  }) => {
    const w = canvas.width;
    const h = canvas.height;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const r = Math.min(cx, cy) - 6;

    ctx.clearRect(0, 0, w, h);

    // Background disc
    ctx.fillStyle = "rgba(6, 12, 22, 0.88)";
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Concentric range rings & crosshairs
    ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
    ctx.lineWidth = 1;
    [0.35, 0.68, 1.0].forEach((frac) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r * frac, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(cx - r, cy);
    ctx.lineTo(cx + r, cy);
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx, cy + r);
    ctx.stroke();

    if (radarData?.blips) {
      for (let i = 0; i < radarData.blips.length; i += 1) {
        const b = radarData.blips[i];
        const bx = cx + b.nx * r;
        const by = cy + b.ny * r;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(bx, by, b.radiusPx, 0, Math.PI * 2);
        ctx.fill();
        if (b.isActive) {
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(bx, by, b.radiusPx + 2.5, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }

    // Spacecraft / EVA craft marker + heading vector
    const craft = radarData?.craft || { nx: 0, ny: 0 };
    const px = cx + craft.nx * r;
    const py = cy + craft.ny * r;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(headingRad);
    ctx.fillStyle = mode === "SURFACE_EVA" ? "#34d399" : (mode === "ATMOSPHERIC_DESCENT" ? "#f59e0b" : "#38bdf8");
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(3.5, 4);
    ctx.lineTo(-3.5, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "rgba(226, 232, 240, 0.88)";
    ctx.font = 'bold 9.5px "Cairo", "Segoe UI", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(title, cx, 12);
  };

  return { update };
}
