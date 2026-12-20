import * as THREE from 'three';

/*
 * Every surface texture in the room is painted on a canvas at runtime,
 * so the design page needs no image files and makes no network requests.
 */

function canvasTexture(size, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d'), size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

/** Small deterministic random so textures look the same on every visit. */
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function shade(hex, amount) {
  const c = new THREE.Color(hex);
  c.offsetHSL(0, 0, amount);
  return `#${c.getHexString()}`;
}

function grain(ctx, size, rand, alpha = 0.05, count = 6000) {
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
    ctx.fillRect(rand() * size, rand() * size, 1.5, 1.5);
  }
}

function woodPlanks(base, seed) {
  return canvasTexture(1024, (ctx, size) => {
    const rand = seeded(seed);
    const rows = 8;
    const rowH = size / rows;
    for (let r = 0; r < rows; r++) {
      let x = -rand() * 400;
      while (x < size) {
        const len = 260 + rand() * 300;
        ctx.fillStyle = shade(base, (rand() - 0.5) * 0.08);
        ctx.fillRect(x, r * rowH, len, rowH);
        // Grain lines along the plank.
        ctx.strokeStyle = 'rgba(60,35,15,0.13)';
        ctx.lineWidth = 1;
        for (let g = 0; g < 7; g++) {
          const y = r * rowH + 6 + rand() * (rowH - 12);
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.bezierCurveTo(x + len * 0.3, y + (rand() - 0.5) * 8, x + len * 0.7, y + (rand() - 0.5) * 8, x + len, y);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(40,22,8,0.45)';
        ctx.fillRect(x, r * rowH, 2, rowH);
        x += len;
      }
      ctx.fillStyle = 'rgba(40,22,8,0.4)';
      ctx.fillRect(0, r * rowH, size, 2);
    }
    grain(ctx, size, rand, 0.04);
  });
}

export const floorTextures = {
  oak: () => woodPlanks('#c79a6b', 11),
  walnut: () => woodPlanks('#7a5236', 23),
  tiles: () =>
    canvasTexture(512, (ctx, size) => {
      const rand = seeded(5);
      const n = 4;
      const t = size / n;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          ctx.fillStyle = shade('#e9e4dc', (rand() - 0.5) * 0.04);
          ctx.fillRect(i * t, j * t, t, t);
        }
      grain(ctx, size, rand, 0.035);
      ctx.fillStyle = '#c9c1b5';
      for (let i = 0; i <= n; i++) {
        ctx.fillRect(i * t - 2, 0, 4, size);
        ctx.fillRect(0, i * t - 2, size, 4);
      }
    }),
  carpet: () =>
    canvasTexture(512, (ctx, size) => {
      const rand = seeded(9);
      ctx.fillStyle = '#b8a894';
      ctx.fillRect(0, 0, size, size);
      grain(ctx, size, rand, 0.08, 40000);
    }),
};

export const wallTextures = {
  brick: () =>
    canvasTexture(1024, (ctx, size) => {
      const rand = seeded(3);
      ctx.fillStyle = '#d8cfc4';
      ctx.fillRect(0, 0, size, size);
      const rows = 16;
      const h = size / rows;
      const w = size / 4;
      for (let r = 0; r < rows; r++) {
        const off = r % 2 ? w / 2 : 0;
        for (let x = -w; x < size + w; x += w) {
          ctx.fillStyle = shade('#b0654a', (rand() - 0.5) * 0.12);
          ctx.fillRect(x + off + 3, r * h + 3, w - 6, h - 6);
        }
      }
      grain(ctx, size, rand, 0.06, 20000);
    }),
  panels: () =>
    canvasTexture(512, (ctx, size) => {
      const rand = seeded(7);
      const n = 8;
      const w = size / n;
      for (let i = 0; i < n; i++) {
        ctx.fillStyle = shade('#a8805c', (rand() - 0.5) * 0.06);
        ctx.fillRect(i * w, 0, w, size);
        ctx.fillStyle = 'rgba(40,22,8,0.35)';
        ctx.fillRect(i * w, 0, 3, size);
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(i * w + 3, 0, 2, size);
      }
      grain(ctx, size, rand, 0.04);
    }),
  stripes: () =>
    canvasTexture(512, (ctx, size) => {
      const rand = seeded(13);
      ctx.fillStyle = '#efe6d8';
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#d9c7ae';
      for (let x = 0; x < size; x += 64) ctx.fillRect(x, 0, 26, size);
      grain(ctx, size, rand, 0.03);
    }),
};

/** A soft paint grain used under plain wall colors so walls never look like flat plastic. */
export const paintGrain = () =>
  canvasTexture(256, (ctx, size) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    grain(ctx, size, seeded(17), 0.035, 9000);
  });

/** Patterned rug, the one piece of furniture with its own texture. */
export const rugTexture = () =>
  canvasTexture(512, (ctx, size) => {
    const rand = seeded(21);
    ctx.fillStyle = '#d9c3a5';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#a65a3c';
    ctx.lineWidth = 14;
    ctx.strokeRect(28, 28, size - 56, size - 56);
    ctx.lineWidth = 4;
    ctx.strokeRect(60, 60, size - 120, size - 120);
    ctx.fillStyle = '#7f8f7a';
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 5; j++) {
        const cx = 120 + i * 68;
        const cy = 120 + j * 68;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 16);
        ctx.lineTo(cx + 16, cy);
        ctx.lineTo(cx, cy + 16);
        ctx.lineTo(cx - 16, cy);
        ctx.fill();
      }
    grain(ctx, size, rand, 0.07, 25000);
  });
