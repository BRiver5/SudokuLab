function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  return [parseInt(clean.slice(0, 2), 16), parseInt(clean.slice(2, 4), 16), parseInt(clean.slice(4, 6), 16)];
}

function toHex(n: number): string {
  return Math.round(n).toString(16).padStart(2, "0");
}

// Линейная интерполяция между двумя hex-цветами — используется для
// монохромной accent-лесенки Heatmap (0 = фон, 1 = полный accent).
export function mixHex(from: string, to: string, t: number): string {
  const clamped = Math.min(1, Math.max(0, t));
  const [r1, g1, b1] = hexToRgb(from);
  const [r2, g2, b2] = hexToRgb(to);
  const r = r1 + (r2 - r1) * clamped;
  const g = g1 + (g2 - g1) * clamped;
  const b = b1 + (b2 - b1) * clamped;
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}
