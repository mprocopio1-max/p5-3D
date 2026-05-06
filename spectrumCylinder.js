function spectrumCylinderOuterRadius(cyl, bandIndex, bandCount, energy) {
  const t = bandCount <= 1 ? 0 : bandIndex / (bandCount - 1);
  const centered = t * 2 - 1;
  const parabola = centered * centered;
  const curve = cyl.curve ?? cyl.height * 0.35;
  return cyl.radius + curve * parabola + (energy / 255) * cyl.amp;
}

function spectrumCylinderInnerRadius(cyl, bandIndex, bandCount, energy) {
  const wall = Math.max(0, cyl.wall ?? cyl.height * 0.12);
  const outer = spectrumCylinderOuterRadius(cyl, bandIndex, bandCount, energy);
  return Math.max(cyl.innerRadiusMin ?? 2, outer - wall);
}

class SpectrumCylinder {
  constructor({
    radius = 300,
    height = 100,
    amp = 200,
    maxEdges = 256,
    curve = height * 0.35,
    wall = height * 0.12,
    innerRadiusMin = 2,
  } = {}) {
    this.radius = radius;
    this.height = height;
    this.amp = amp;
    this.maxEdges = maxEdges | 0;
    this.curve = curve;
    this.wall = wall;
    this.innerRadiusMin = innerRadiusMin;
    this.frames = [];
  }

  push(energies) {
    if (!energies || energies.length < 2) return;
    this.frames.push(Array.from(energies));
    if (this.frames.length > this.maxEdges) this.frames.shift();
  }

  draw({ strokeCol = 0, strokeW = 1 } = {}) {
    const frames = this.frames;
    if (!frames.length) return;
    stroke(strokeCol);
    strokeWeight(strokeW);
    noFill();
    for (let t = 0; t < frames.length; t++) {
      const e = frames[t];
      const theta = frames.length === 1 ? 0 : (t / (frames.length - 1)) * TWO_PI;
      const cx = Math.cos(theta),
        sz = Math.sin(theta);

      beginShape();
      for (let i = 0; i < e.length; i++) {
        const y = map(i, 0, e.length - 1, this.height / 2, -this.height / 2);
        const r = spectrumCylinderOuterRadius(this, i, e.length, e[i]);
        vertex(r * cx, y, r * sz);
      }
      endShape();

      beginShape();
      for (let i = e.length - 1; i >= 0; i--) {
        const y = map(i, 0, e.length - 1, this.height / 2, -this.height / 2);
        const r = spectrumCylinderInnerRadius(this, i, e.length, e[i]);
        vertex(r * cx, y, r * sz);
      }
      endShape();

      const bottomOuter = spectrumCylinderOuterRadius(this, e.length - 1, e.length, e[e.length - 1]);
      const bottomInner = spectrumCylinderInnerRadius(this, e.length - 1, e.length, e[e.length - 1]);
      const bottomY = -this.height / 2;
      line(bottomOuter * cx, bottomY, bottomOuter * sz, bottomInner * cx, bottomY, bottomInner * sz);
    }
  }
}
