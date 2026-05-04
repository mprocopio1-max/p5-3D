// ASCII STL export for SpectrumCylinder-like objects.
// Expects an object with: { frames: number[][], radius, height, amp }

function spectrumCylinderVertex(cyl, t, i, opts) {
  const frames = cyl.frames;
  const tCount = frames.length;
  const e = frames[t];
  const iCount = e.length;

  const theta =
    tCount === 1 ? 0 : (t / (tCount - 1)) * (opts.thetaSpan ?? TWO_PI) + (opts.thetaOffset ?? 0);
  const cx = Math.cos(theta);
  const sz = Math.sin(theta);

  const y = map(i, 0, iCount - 1, cyl.height / 2, -cyl.height / 2);
  const r = cyl.radius + (e[i] / 255) * cyl.amp;
  return { x: r * cx, y, z: r * sz };
}

function sub(a, b) {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

function cross(a, b) {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

function normalize(v) {
  const m = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / m, y: v.y / m, z: v.z / m };
}

function normalForTriangle(a, b, c) {
  return normalize(cross(sub(b, a), sub(c, a)));
}

function fmt(n) {
  // Keep files smaller and deterministic.
  return Number.isFinite(n) ? n.toFixed(6) : "0.000000";
}

function triToSTL(a, b, c) {
  const n = normalForTriangle(a, b, c);
  return (
    `  facet normal ${fmt(n.x)} ${fmt(n.y)} ${fmt(n.z)}\n` +
    `    outer loop\n` +
    `      vertex ${fmt(a.x)} ${fmt(a.y)} ${fmt(a.z)}\n` +
    `      vertex ${fmt(b.x)} ${fmt(b.y)} ${fmt(b.z)}\n` +
    `      vertex ${fmt(c.x)} ${fmt(c.y)} ${fmt(c.z)}\n` +
    `    endloop\n` +
    `  endfacet\n`
  );
}

function spectrumCylinderToSTL(cyl, opts = {}) {
  const frames = cyl?.frames;
  if (!frames || frames.length < 2) {
    throw new Error("Need at least 2 frames to export an STL surface.");
  }
  if (!frames[0] || frames[0].length < 2) {
    throw new Error("Need at least 2 bands per frame to export an STL surface.");
  }

  const tCount = frames.length;
  const iCount = frames[0].length;
  const closeTheta = opts.closeTheta ?? true;
  const name = opts.name ?? "spectrumCylinder";

  // Precompute vertices. If some frames have different band counts, clamp to min.
  const minBands = frames.reduce((m, e) => Math.min(m, e?.length ?? 0), iCount);
  if (minBands < 2) throw new Error("Not enough bands to export.");

  const verts = Array.from({ length: tCount }, (_, t) =>
    Array.from({ length: minBands }, (_, i) => spectrumCylinderVertex(cyl, t, i, opts))
  );

  let out = `solid ${name}\n`;

  const tMax = closeTheta ? tCount : tCount - 1;
  for (let t = 0; t < tMax; t++) {
    const t2 = closeTheta ? (t + 1) % tCount : t + 1;
    if (t2 >= tCount) break;

    for (let i = 0; i < minBands - 1; i++) {
      const i2 = i + 1;

      // Quad (t,i) -> (t2,i) -> (t2,i2) -> (t,i2)
      const a = verts[t][i];
      const b = verts[t2][i];
      const c = verts[t2][i2];
      const d = verts[t][i2];

      // Two triangles. Winding chosen for outward-ish normals.
      out += triToSTL(a, b, c);
      out += triToSTL(a, c, d);
    }
  }

  out += `endsolid ${name}\n`;
  return out;
}

function downloadSTL(stlText, filename = "spectrum-cylinder.stl") {
  const blob = new Blob([stlText], { type: "model/stl" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// Convenience: export current cylinder instance to a downloaded STL file.
function exportSpectrumCylinderSTL(cyl, filename = "spectrum-cylinder.stl", opts = {}) {
  const stl = spectrumCylinderToSTL(cyl, opts);
  downloadSTL(stl, filename);
  return stl;
}

