/** Multiplies a #rrggbb colour's brightness (0.5 = half as bright), like CSS `filter: brightness()`. */
export function dim(hex: string, factor: number): string {
  if (factor === 1) return hex;
  const value = parseInt(hex.slice(1), 16);
  const channel = (shift: number) => Math.max(0, Math.min(255, Math.round(((value >> shift) & 255) * factor)));
  return `#${[16, 8, 0].map((s) => channel(s).toString(16).padStart(2, '0')).join('')}`;
}
