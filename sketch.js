const BANDS = 180;
const HEIGHT = 400;
const RADIUS = 50;
const AMP = 900;
const MAX_EDGES = 512;

function preload() {
  song = loadSound("assets/audio1.mp3");
}

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  btn = audioToggleButton(song, 12, 12);
  cyl = new SpectrumCylinder({ radius: RADIUS, height: HEIGHT, amp: AMP, maxEdges: MAX_EDGES });
}
function draw() {
  background(255);
  //   stroke(0);
  //   strokeWeight(2);
  //   drawSpectrumLine(spectrumFrom(song, 64, 1024, 0.8), 400, 200);

  orbitControl(1, 1, 0.1);
  if (song.isPlaying()) {
    cyl.push(spectrumFrom(song, BANDS, 1024, 0.8, 20));
  }
  cyl.draw({ strokeCol: 0, strokeW: 1 });
}

////

function keyPressed() {
  // Space bar exports current cylinder history to STL.
  if (key === " " || keyCode === 32) {
    // Prevent page scrolling on Space in some browsers.
    if (typeof window !== "undefined" && window.event?.preventDefault) window.event.preventDefault();

    const pad2 = (n) => String(n).padStart(2, "0");
    const d = new Date();
    const stamp =
      d.getFullYear() +
      pad2(d.getMonth() + 1) +
      pad2(d.getDate()) +
      "-" +
      pad2(d.getHours()) +
      pad2(d.getMinutes()) +
      pad2(d.getSeconds());

    exportSpectrumCylinderSTL(cyl, `spectrum-cylinder-${stamp}.stl`, {
      name: "spectrumCylinder",
      closeTheta: true,
    });
  }
}

// function drawSpectrumLine(spectrum, y0 = height, h = height) {
//   noFill();
//   beginShape();
//   for (let i = 0; i < spectrum.length; i++)
//     vertex(map(i, 0, spectrum.length - 1, 0, width), y0 - (spectrum[i] / 255) * h);
//   endShape();
// }

function audioToggleButton(sound, x = 12, y = 12) {
  const b = createButton("Play");
  b.position(x, y);
  b.mousePressed(() => {
    if (sound.isPlaying()) {
      sound.pause();
      b.html("Play");
    } else {
      sound.loop();
      b.html("Pause");
    }
  });
  return b;
}
