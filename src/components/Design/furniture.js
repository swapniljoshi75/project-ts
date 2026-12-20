import * as THREE from 'three';
import { rugTexture } from './textures';

/*
 * Furniture is built from simple shapes so the demo ships no 3D model files.
 * Units are meters. Each builder returns a Group whose origin sits on the floor.
 * A material flagged `userData.recolor` follows the color chosen for the piece.
 */

const std = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...opts });

function box(w, h, d, mat, x = 0, y = 0, z = 0, radius = 0) {
  const geo = radius ? roundedBox(w, h, d, radius) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}

/** A box with softly rounded vertical edges, extruded from a rounded rectangle. */
function roundedBox(w, h, d, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -d / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r);
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d);
  s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  const geo = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: r * 0.5, bevelThickness: r * 0.5, bevelSegments: 3, curveSegments: 6 });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -h / 2, 0);
  return geo;
}

function cyl(rTop, rBottom, h, mat, x = 0, y = 0, z = 0, seg = 24) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, h, seg), mat);
  m.position.set(x, y, z);
  return m;
}

function legs(group, mat, w, d, h, inset = 0.08, r = 0.025) {
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) group.add(cyl(r, r * 0.7, h, mat, sx * (w / 2 - inset), h / 2, sz * (d / 2 - inset), 10));
}

function fabric(color) {
  const m = std(color, { roughness: 0.95 });
  m.userData.recolor = true;
  return m;
}

const wood = () => std('#8a5a36', { roughness: 0.6 });
const darkMetal = () => std('#2d2a28', { roughness: 0.4, metalness: 0.6 });

function sofa(color = '#c46a4a') {
  const g = new THREE.Group();
  const f = fabric(color);
  const w = 2.2;
  const d = 0.92;
  legs(g, wood(), w, d, 0.12, 0.12, 0.03);
  g.add(box(w, 0.3, d, f, 0, 0.27, 0, 0.06));
  g.add(box(w, 0.5, 0.22, f, 0, 0.62, -d / 2 + 0.11, 0.06));
  for (const s of [-1, 1]) g.add(box(0.2, 0.32, d, f, s * (w / 2 - 0.1), 0.56, 0, 0.06));
  const cushion = fabric(color);
  for (const s of [-1, 1]) g.add(box(0.86, 0.14, 0.66, cushion, s * 0.44, 0.48, 0.08, 0.05));
  const pillow = std('#efe3cf', { roughness: 1 });
  g.add(box(0.42, 0.36, 0.12, pillow, -0.62, 0.68, -0.22, 0.05));
  g.add(box(0.42, 0.36, 0.12, std('#e0b24a', { roughness: 1 }), 0.62, 0.68, -0.22, 0.05));
  return { group: g, footprint: [w, d] };
}

function armchair(color = '#6f8a74') {
  const g = new THREE.Group();
  const f = fabric(color);
  const w = 0.95;
  const d = 0.88;
  legs(g, wood(), w, d, 0.14, 0.1, 0.025);
  g.add(box(w, 0.28, d, f, 0, 0.28, 0, 0.06));
  g.add(box(w, 0.55, 0.2, f, 0, 0.66, -d / 2 + 0.1, 0.06));
  for (const s of [-1, 1]) g.add(box(0.16, 0.28, d, f, s * (w / 2 - 0.08), 0.56, 0, 0.05));
  g.add(box(0.62, 0.12, 0.62, fabric(color), 0, 0.47, 0.06, 0.05));
  return { group: g, footprint: [w, d] };
}

function coffeeTable() {
  const g = new THREE.Group();
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 48), std('#b98656', { roughness: 0.5 }));
  top.scale.z = 0.62;
  top.position.y = 0.42;
  g.add(top);
  legs(g, darkMetal(), 0.7, 0.42, 0.4, 0.06, 0.018);
  // A small stack of books and a mug.
  g.add(box(0.26, 0.04, 0.2, std('#2f4858'), -0.15, 0.465, 0.02));
  g.add(box(0.24, 0.035, 0.18, std('#e8dcc6'), -0.15, 0.5, 0.02));
  g.add(cyl(0.04, 0.04, 0.09, std('#f4efe8', { roughness: 0.3 }), 0.2, 0.49, 0.05, 16));
  return { group: g, footprint: [1.1, 0.7] };
}

function rug() {
  const g = new THREE.Group();
  const mat = std('#ffffff', { roughness: 1, map: rugTexture() });
  const m = box(2.6, 0.012, 1.8, mat, 0, 0.006, 0);
  g.add(m);
  return { group: g, footprint: [2.6, 1.8], flat: true };
}

function plant() {
  const g = new THREE.Group();
  g.add(cyl(0.2, 0.15, 0.4, std('#e9e1d6', { roughness: 0.6 }), 0, 0.2, 0, 24));
  g.add(cyl(0.18, 0.18, 0.02, std('#4a3426'), 0, 0.39, 0, 24));
  const leaf = std('#4f7a4a', { roughness: 0.7 });
  leaf.userData.recolor = true;
  const stem = std('#5a4632');
  g.add(cyl(0.015, 0.02, 0.7, stem, 0, 0.7, 0, 8));
  const rand = (() => {
    let s = 3;
    return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  })();
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8), leaf);
    const a = (i / 9) * Math.PI * 2;
    const r = 0.12 + rand() * 0.12;
    m.position.set(Math.cos(a) * r, 0.85 + rand() * 0.55, Math.sin(a) * r);
    m.scale.set(1, 0.55, 0.75);
    m.rotation.set(rand(), a, rand());
    g.add(m);
  }
  return { group: g, footprint: [0.45, 0.45] };
}

function floorLamp() {
  const g = new THREE.Group();
  const metal = darkMetal();
  g.add(cyl(0.16, 0.18, 0.03, metal, 0, 0.015, 0, 24));
  g.add(cyl(0.012, 0.012, 1.5, metal, 0, 0.77, 0, 8));
  const shade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.24, 0.3, 32, 1, true),
    std('#f3e6cf', { side: THREE.DoubleSide, roughness: 0.9, emissive: '#ffcf8a', emissiveIntensity: 0 }),
  );
  shade.position.y = 1.62;
  shade.userData.lampShade = true;
  g.add(shade);
  const light = new THREE.PointLight('#ffc98a', 0, 6, 1.6);
  light.position.y = 1.55;
  light.userData.lamp = true;
  g.add(light);
  return { group: g, footprint: [0.4, 0.4] };
}

function sideTable() {
  const g = new THREE.Group();
  const w = wood();
  g.add(cyl(0.24, 0.24, 0.04, w, 0, 0.56, 0, 32));
  g.add(cyl(0.03, 0.03, 0.54, w, 0, 0.27, 0, 10));
  g.add(cyl(0.18, 0.2, 0.03, w, 0, 0.015, 0, 24));
  // Table lamp.
  g.add(cyl(0.06, 0.08, 0.16, std('#d7cbbb', { roughness: 0.4 }), 0, 0.66, 0, 20));
  const shade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.15, 0.18, 28, 1, true),
    std('#f3e6cf', { side: THREE.DoubleSide, roughness: 0.9, emissive: '#ffcf8a', emissiveIntensity: 0 }),
  );
  shade.position.y = 0.83;
  shade.userData.lampShade = true;
  g.add(shade);
  const light = new THREE.PointLight('#ffc98a', 0, 4, 1.6);
  light.position.y = 0.8;
  light.userData.lamp = true;
  g.add(light);
  return { group: g, footprint: [0.5, 0.5] };
}

function bookshelf(color = '#efe8de') {
  const g = new THREE.Group();
  const m = std(color, { roughness: 0.7 });
  m.userData.recolor = true;
  const w = 1.0;
  const h = 1.9;
  const d = 0.34;
  g.add(box(0.04, h, d, m, -w / 2 + 0.02, h / 2, 0));
  g.add(box(0.04, h, d, m, w / 2 - 0.02, h / 2, 0));
  g.add(box(w, h, 0.02, m, 0, h / 2, -d / 2 + 0.01));
  const colors = ['#2f4858', '#c46a4a', '#e0b24a', '#7f8f7a', '#e8dcc6', '#8a5a36', '#a3b5c4'];
  let ci = 0;
  for (let i = 0; i < 5; i++) {
    const y = 0.04 + i * 0.46;
    g.add(box(w - 0.06, 0.03, d - 0.02, m, 0, y, 0.01));
    if (i === 4) break;
    let x = -w / 2 + 0.08;
    while (x < w / 2 - 0.2) {
      const bw = 0.03 + ((ci * 7) % 5) * 0.01;
      const bh = 0.24 + ((ci * 3) % 4) * 0.03;
      g.add(box(bw, bh, 0.22, std(colors[ci % colors.length]), x + bw / 2, y + 0.015 + bh / 2, 0.02));
      x += bw + 0.005;
      ci++;
      if (ci % 6 === 0) x += 0.18;
    }
  }
  return { group: g, footprint: [w, d] };
}

function bench() {
  const g = new THREE.Group();
  const w = 1.2;
  legs(g, darkMetal(), w, 0.4, 0.4, 0.06, 0.02);
  g.add(box(w, 0.06, 0.42, std('#b98656', { roughness: 0.5 }), 0, 0.43, 0, 0.02));
  return { group: g, footprint: [w, 0.42] };
}

export const FURNITURE = {
  sofa: { label: 'Sofa', build: sofa, colors: ['#c46a4a', '#6f8a74', '#2f4858', '#d9c7ae', '#8b6f9e', '#3d3a37'] },
  armchair: { label: 'Armchair', build: armchair, colors: ['#6f8a74', '#c46a4a', '#e0b24a', '#2f4858', '#d9c7ae'] },
  coffeeTable: { label: 'Coffee table', build: coffeeTable },
  rug: { label: 'Rug', build: rug },
  plant: { label: 'Plant', build: plant, colors: ['#4f7a4a', '#6b8f4e', '#3d5e47'] },
  floorLamp: { label: 'Floor lamp', build: floorLamp },
  sideTable: { label: 'Side table + lamp', build: sideTable },
  bookshelf: { label: 'Bookshelf', build: bookshelf, colors: ['#efe8de', '#8a5a36', '#3d3a37', '#7f8f7a'] },
  bench: { label: 'Bench', build: bench },
};

export function buildFurniture(type, color) {
  const def = FURNITURE[type];
  const { group, footprint, flat } = def.build(color);
  group.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = !flat;
      o.receiveShadow = true;
    }
  });
  group.userData = { kind: 'object', type, footprint, flat: !!flat, color: color ?? def.colors?.[0] };
  return group;
}
