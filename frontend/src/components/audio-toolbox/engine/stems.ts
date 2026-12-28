type Stereo = { left: Float32Array; right: Float32Array };

// Preserve the original stems for switching between mixer views.
export function combineMusic({
  drums,
  bass,
  other,
}: Record<string, Stereo>): Stereo {
  if (!drums || !bass || !other) throw Error("Missing instrument stem.");
  const length = drums.left.length;
  const music = {
    left: new Float32Array(length),
    right: new Float32Array(length),
  };
  let peak = 1;
  for (const side of ["left", "right"] as const) {
    const a = drums[side],
      b = bass[side],
      c = other[side];
    if (a.length !== length || b.length !== length || c.length !== length)
      throw Error("Instrument lengths differ.");
    const out = music[side];
    for (let i = 0; i < length; i++) {
      out[i] = a[i] + b[i] + c[i];
      peak = Math.max(peak, Math.abs(out[i]));
    }
  }
  // Use the same gain on both channels if the sum would clip in 24-bit WAV.
  if (peak > 1)
    for (const channel of [music.left, music.right])
      for (let i = 0; i < length; i++) channel[i] /= peak;
  return music;
}
