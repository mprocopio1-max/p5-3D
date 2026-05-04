function spectrumFrom(sound, bands = 64, bins = 1024, smoothingFFT = 0.8, smoothingSpectrum = 30) {
  spectrumFrom.fft ??= new p5.FFT(smoothingFFT, bins);
  if (spectrumFrom.src !== sound) {
    spectrumFrom.fft.setInput(sound);
    spectrumFrom.src = sound;
  }
  const fft = spectrumFrom.fft;
  fft.analyze();
  const out = new Array(bands);
  const fMin = 20,
    fMax = 20000,
    r = fMax / fMin;
  for (let i = 0; i < bands; i++) {
    const a = fMin * Math.pow(r, i / bands);
    const b = fMin * Math.pow(r, (i + 1) / bands);
    out[i] = fft.getEnergy(a, b);
  }

  // Smoothen the spectrum with Moving Average (Simple & Centered)
  const smoothed = new Array(bands);
  for (let i = 0; i < bands; i++) {
    smoothed[i] = (out[i] + out[i - 1] + out[i + 1]) / smoothingSpectrum;
    // smoothed[i] = Math.max(40, smoothed[i]); // togli il commento per aggiungere un limite al valore massimo della spectrum
  }

  return smoothed;
}
