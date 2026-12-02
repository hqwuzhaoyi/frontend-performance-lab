export function clamp(value) {
  return Math.max(0, Math.min(1, value));
}

export function within(time, start, end) {
  return clamp((time - start) / (end - start));
}

export function addressClip(progress, duration) {
  const elapsed = progress * duration;
  const typed = Math.floor(within(elapsed, 0, 850) * 24) / 24;
  return `inset(0 ${97 * (1 - typed)}% 0 0) fill-box`;
}
