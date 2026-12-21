/** An SVG path for a rectangle with separate top and bottom corner radii (CSS `border-radius: t t b b`). */
export function roundedRect(x: number, y: number, w: number, h: number, top: number, bottom: number = top): string {
  const t = Math.min(top, w / 2, h / 2);
  const b = Math.min(bottom, w / 2, h / 2);
  return [
    `M${x + t} ${y}`,
    `H${x + w - t}`,
    `A${t} ${t} 0 0 1 ${x + w} ${y + t}`,
    `V${y + h - b}`,
    `A${b} ${b} 0 0 1 ${x + w - b} ${y + h}`,
    `H${x + b}`,
    `A${b} ${b} 0 0 1 ${x} ${y + h - b}`,
    `V${y + t}`,
    `A${t} ${t} 0 0 1 ${x + t} ${y}`,
    'Z',
  ].join(' ');
}
