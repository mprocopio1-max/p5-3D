class SpectrumCylinder {
  constructor({ radius = 100, height = 300, amp = 120, maxEdges = 256 } = {}) {
    this.radius = radius;
    this.height = height;
    this.amp = amp;
    this.maxEdges = maxEdges | 0;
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
        const r = this.radius + (e[i] / 255) * this.amp;
        vertex(r * cx, y, r * sz);
      }
      endShape();
    }
  }
}
