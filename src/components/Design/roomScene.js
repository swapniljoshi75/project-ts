import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { floorTextures, wallTextures, paintGrain } from './textures';
import { buildFurniture, FURNITURE } from './furniture';

/*
 * A three-walled room seen from its open front, like a dollhouse.
 * The scene is plain three.js; React only drives it through the returned API.
 */

export const ROOM = { width: 8, depth: 6, height: 3.2, wall: 0.14 };
const W = ROOM.width;
const D = ROOM.depth;
const H = ROOM.height;
const T = ROOM.wall;

export const WALLS = [
  { id: 'left', label: 'Left wall', length: D },
  { id: 'back', label: 'Back wall', length: W },
  { id: 'right', label: 'Right wall', length: D },
];

export const PAINTS = [
  { id: 'warm-white', label: 'Warm white', color: '#f3eee6' },
  { id: 'greige', label: 'Greige', color: '#d9cfc2' },
  { id: 'sage', label: 'Sage', color: '#b7c2aa' },
  { id: 'dusty-blue', label: 'Dusty blue', color: '#a9b8c5' },
  { id: 'blush', label: 'Blush', color: '#e6c8bf' },
  { id: 'terracotta', label: 'Terracotta', color: '#c98a6b' },
  { id: 'olive', label: 'Olive', color: '#8c8a5e' },
  { id: 'charcoal', label: 'Charcoal', color: '#4a4744' },
];
export const WALL_TEXTURES = [
  { id: 'brick', label: 'Brick' },
  { id: 'panels', label: 'Wood panels' },
  { id: 'stripes', label: 'Striped paper' },
];
export const FLOORS = [
  { id: 'oak', label: 'Light oak' },
  { id: 'walnut', label: 'Walnut' },
  { id: 'tiles', label: 'Stone tiles' },
  { id: 'carpet', label: 'Carpet' },
];
export const PHOTO_SIZES = [0.42, 0.6, 0.85, 1.15];
export const FRAMES = [
  { id: 'black', label: 'Black' },
  { id: 'white', label: 'White' },
  { id: 'wood', label: 'Wood' },
  { id: 'polaroid', label: 'Polaroid' },
  { id: 'canvas', label: 'No frame' },
];

const LIGHTING = {
  day: { bg: '#ece4d8', hemi: 1.5, sky: '#fff8ef', ground: '#b9a68f', sun: 2.6, sunColor: '#fff2df', sunPos: [1.5, 9, 9], lamps: false, exposure: 1, ceilingGlow: 0.6 },
  evening: { bg: '#e2c3a2', hemi: 0.55, sky: '#ffd7ad', ground: '#8a6a52', sun: 1.7, sunColor: '#ffab66', sunPos: [-7, 3.2, 8], lamps: true, exposure: 1.05, ceilingGlow: 0.3 },
  night: { bg: '#1d2130', hemi: 0.12, sky: '#8fa0c8', ground: '#2a2530', sun: 0.25, sunColor: '#9fb4e6', sunPos: [4, 6, 9], lamps: true, exposure: 1.15, ceilingGlow: 0.05 },
};

/** Where each wall's inner face is and which way it faces; photos hang in this local frame. */
function makeWallAnchor(id) {
  const a = new THREE.Object3D();
  if (id === 'back') a.position.set(0, 0, -D / 2);
  if (id === 'left') {
    a.position.set(-W / 2, 0, 0);
    a.rotation.y = Math.PI / 2;
  }
  if (id === 'right') {
    a.position.set(W / 2, 0, 0);
    a.rotation.y = -Math.PI / 2;
  }
  a.userData.wallId = id;
  return a;
}

const frameMaterials = {
  black: () => new THREE.MeshStandardMaterial({ color: '#232120', roughness: 0.45 }),
  white: () => new THREE.MeshStandardMaterial({ color: '#f7f4ef', roughness: 0.55 }),
  wood: () => new THREE.MeshStandardMaterial({ color: '#9a6a40', roughness: 0.55 }),
  polaroid: () => new THREE.MeshStandardMaterial({ color: '#fbfaf7', roughness: 0.8 }),
  canvas: () => new THREE.MeshStandardMaterial({ color: '#efe9df', roughness: 0.9 }),
};

/** (Re)build the meshes of a hanging photo from its userData. */
function buildPhotoMeshes(photo) {
  const { size, aspect, frame, texture } = photo.userData;
  photo.children.slice().forEach((c) => {
    photo.remove(c);
    c.geometry?.dispose();
    if (c.material && c.material.map !== texture) c.material.dispose();
  });
  const h = size;
  const w = size * aspect;
  const border = frame === 'canvas' ? 0 : frame === 'polaroid' ? 0.05 : 0.04;
  const bottom = frame === 'polaroid' ? 0.16 : border;
  const depth = frame === 'canvas' ? 0.035 : 0.03;
  const fw = w + border * 2;
  const fh = h + border + bottom;
  const frameMesh = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, depth), frameMaterials[frame]());
  frameMesh.position.set(0, (bottom - border) / -2, depth / 2);
  frameMesh.castShadow = true;
  photo.add(frameMesh);
  if (frame === 'white' || frame === 'black' || frame === 'wood') {
    // Passe-partout mat inside the frame.
    const mat = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.01, h + 0.01), new THREE.MeshStandardMaterial({ color: '#fbf9f5', roughness: 0.9 }));
    mat.position.z = depth + 0.001;
    photo.add(mat);
  }
  const pic = new THREE.Mesh(
    new THREE.PlaneGeometry(frame === 'white' || frame === 'black' || frame === 'wood' ? w * 0.86 : w, frame === 'white' || frame === 'black' || frame === 'wood' ? h * 0.86 : h),
    new THREE.MeshStandardMaterial({ map: texture, roughness: 0.55, color: texture ? '#ffffff' : '#d9d2c7' }),
  );
  pic.position.z = depth + 0.002;
  photo.add(pic);
  photo.userData.halfW = fw / 2;
  photo.userData.halfH = fh / 2;
}

export function createRoomScene(container, { onSelect, onWallClick } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  container.appendChild(renderer.domElement);
  renderer.domElement.style.touchAction = 'none';
  renderer.domElement.style.display = 'block';

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 100);

  // ---------- Lights ----------
  const hemi = new THREE.HemisphereLight('#fff', '#888', 1);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff', 1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -7;
  sun.shadow.camera.right = 7;
  sun.shadow.camera.top = 7;
  sun.shadow.camera.bottom = -7;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.02;
  sun.target.position.set(0, 0, -1);
  scene.add(sun, sun.target);

  // Picture lights: one spotlight washing each wall from the ceiling line.
  const spots = WALLS.map(({ id }) => {
    const s = new THREE.SpotLight('#ffe2b8', 0, 9, Math.PI / 5, 0.6, 1.2);
    const target = new THREE.Object3D();
    if (id === 'back') {
      s.position.set(0, H - 0.05, -D / 2 + 1.6);
      target.position.set(0, 1.5, -D / 2);
    } else {
      const sx = id === 'left' ? -1 : 1;
      s.position.set(sx * (W / 2 - 1.6), H - 0.05, 0);
      target.position.set(sx * (W / 2), 1.5, 0);
    }
    s.target = target;
    scene.add(s, target);
    return s;
  });

  // ---------- Room shell ----------
  const room = new THREE.Group();
  scene.add(room);

  const floorMat = new THREE.MeshStandardMaterial({ roughness: 0.7 });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(W + 2 * T, 0.12, D + T), floorMat);
  floor.position.set(0, -0.06, -T / 2);
  floor.receiveShadow = true;
  floor.userData.kind = 'floor';
  room.add(floor);

  // A ceiling, shown only when standing inside so the front view stays open like a dollhouse.
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ color: '#f7f3ec', roughness: 1, emissive: '#e9e1d5' }));
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = H;
  ceiling.visible = false;
  room.add(ceiling);

  const grain = paintGrain();
  const wallMeshes = {};
  const wallMats = {};
  const anchors = {};
  for (const { id, length } of WALLS) {
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.92 });
    const geo = id === 'back' ? new THREE.BoxGeometry(W + 2 * T, H, T) : new THREE.BoxGeometry(T, H, D);
    const mesh = new THREE.Mesh(geo, mat);
    if (id === 'back') mesh.position.set(0, H / 2, -D / 2 - T / 2);
    else mesh.position.set((id === 'left' ? -1 : 1) * (W / 2 + T / 2), H / 2, 0);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    mesh.userData = { kind: 'wall', wallId: id, length };
    room.add(mesh);
    wallMeshes[id] = mesh;
    wallMats[id] = mat;

    const anchor = makeWallAnchor(id);
    room.add(anchor);
    anchors[id] = anchor;
    // Skirting board along the bottom of the wall.
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(length, 0.1, 0.02), new THREE.MeshStandardMaterial({ color: '#f5f1ea', roughness: 0.6 }));
    skirt.position.set(0, 0.05, 0.01);
    skirt.receiveShadow = true;
    anchor.add(skirt);
  }

  // ---------- State ----------
  const photos = [];
  const objects = [];
  let selected = null;
  let lampsOn = false;
  let pictureLights = false;
  let lightingId = 'day';
  const textureLoader = new THREE.TextureLoader();
  const textureCache = new Map();

  const selectionBox = new THREE.BoxHelper(undefined, '#e4502a');
  selectionBox.visible = false;
  selectionBox.material.depthTest = false;
  selectionBox.renderOrder = 10;
  scene.add(selectionBox);

  function loadTexture(url) {
    if (textureCache.has(url)) return textureCache.get(url);
    const p = new Promise((resolve) => {
      textureLoader.load(
        url,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = 8;
          resolve(tex);
        },
        undefined,
        () => resolve(null),
      );
    });
    textureCache.set(url, p);
    return p;
  }

  // ---------- Surfaces ----------
  function setWallFinish(wallId, finish) {
    const ids = wallId === 'all' ? WALLS.map((w) => w.id) : [wallId];
    for (const id of ids) {
      const mat = wallMats[id];
      const { length } = WALLS.find((w) => w.id === id);
      mat.map?.dispose();
      if (finish.texture) {
        const tex = wallTextures[finish.texture]();
        const tile = finish.texture === 'brick' ? 2.4 : 2;
        // Side walls map their inner face onto depth × height; the back wall onto width × height.
        tex.repeat.set(length / tile, H / tile);
        mat.map = tex;
        mat.color.set('#ffffff');
      } else {
        const tex = grain.clone();
        tex.repeat.set(length / 2, H / 2);
        tex.needsUpdate = true;
        mat.map = tex;
        mat.color.set(finish.color);
      }
      mat.userData.finish = finish;
      mat.needsUpdate = true;
    }
  }

  function setFloor(id) {
    floorMat.map?.dispose();
    const tex = floorTextures[id]();
    const tile = id === 'tiles' ? 2.4 : id === 'carpet' ? 2 : 3.2;
    tex.repeat.set((W + 2 * T) / tile, (D + T) / tile);
    floorMat.map = tex;
    floorMat.roughness = id === 'tiles' ? 0.35 : id === 'carpet' ? 1 : 0.6;
    floorMat.needsUpdate = true;
  }

  // ---------- Lights ----------
  function applyLights() {
    const L = LIGHTING[lightingId];
    scene.background = new THREE.Color(L.bg);
    hemi.intensity = L.hemi;
    hemi.color.set(L.sky);
    hemi.groundColor.set(L.ground);
    sun.intensity = L.sun;
    sun.color.set(L.sunColor);
    sun.position.set(...L.sunPos);
    renderer.toneMappingExposure = L.exposure;
    ceiling.material.emissiveIntensity = L.ceilingGlow;
    const dark = lightingId === 'night' ? 1.6 : lightingId === 'evening' ? 1.25 : 1;
    for (const o of objects)
      o.traverse((c) => {
        if (c.userData.lamp) c.intensity = lampsOn ? 3.2 * dark : 0;
        if (c.userData.lampShade) c.material.emissiveIntensity = lampsOn ? 1.1 : 0;
      });
    for (const s of spots) s.intensity = pictureLights ? 14 * dark : 0;
  }

  function setLighting(id) {
    lightingId = id;
    lampsOn = LIGHTING[id].lamps;
    applyLights();
    return { lampsOn };
  }
  function setLamps(on) {
    lampsOn = on;
    applyLights();
  }
  function setPictureLights(on) {
    pictureLights = on;
    applyLights();
  }

  // ---------- Photos ----------
  function clampPhoto(photo) {
    const wallLen = WALLS.find((w) => w.id === photo.parent.userData.wallId).length;
    const { halfW, halfH } = photo.userData;
    photo.position.x = THREE.MathUtils.clamp(photo.position.x, -wallLen / 2 + halfW + 0.05, wallLen / 2 - halfW - 0.05);
    photo.position.y = THREE.MathUtils.clamp(photo.position.y, halfH + 0.2, H - halfH - 0.08);
  }

  function addPhoto(url, { wall = 'back', x, y = 1.65, size = 1, frame = 'black', select = true } = {}) {
    const photo = new THREE.Group();
    photo.userData = { kind: 'photo', url, size: PHOTO_SIZES[size], sizeIndex: size, frame, aspect: 0.8, texture: null };
    buildPhotoMeshes(photo);
    anchors[wall].add(photo);
    photo.position.set(x ?? (Math.random() - 0.5) * 1.5, y, 0);
    clampPhoto(photo);
    photos.push(photo);
    loadTexture(url).then((tex) => {
      if (!tex || !photo.parent) return;
      photo.userData.texture = tex;
      photo.userData.aspect = tex.image.width / tex.image.height;
      buildPhotoMeshes(photo);
      clampPhoto(photo);
      if (selected === photo) selectionBox.setFromObject(photo);
    });
    if (select) setSelected(photo);
    return photo;
  }

  // ---------- Furniture ----------
  function clampObject(o) {
    const [fw, fd] = o.userData.footprint;
    const rotated = Math.abs(Math.sin(o.rotation.y)) > 0.7;
    const hw = (rotated ? fd : fw) / 2;
    const hd = (rotated ? fw : fd) / 2;
    o.position.x = THREE.MathUtils.clamp(o.position.x, -W / 2 + hw, W / 2 - hw);
    o.position.z = THREE.MathUtils.clamp(o.position.z, -D / 2 + hd, D / 2 - hd);
  }

  function addObject(type, { x = 0, z = 0.6, rotation = 0, color, select = true } = {}) {
    const o = buildFurniture(type, color);
    o.position.set(x, o.userData.flat ? 0.001 : 0, z);
    o.rotation.y = rotation;
    clampObject(o);
    scene.add(o);
    objects.push(o);
    applyLights();
    if (select) setSelected(o);
    return o;
  }

  // ---------- Selection ----------
  function describe(obj) {
    if (!obj) return null;
    const u = obj.userData;
    if (u.kind === 'photo') return { kind: 'photo', wall: obj.parent.userData.wallId, frame: u.frame, sizeIndex: u.sizeIndex };
    return { kind: 'object', type: u.type, label: FURNITURE[u.type].label, colors: FURNITURE[u.type].colors ?? null, color: u.color };
  }

  function setSelected(obj) {
    selected = obj;
    selectionBox.visible = !!obj;
    if (obj) selectionBox.setFromObject(obj);
    onSelect?.(describe(obj));
  }

  function updateSelected(fn) {
    if (!selected) return;
    fn(selected);
    if (selected.userData.kind === 'photo') {
      buildPhotoMeshes(selected);
      clampPhoto(selected);
    } else clampObject(selected);
    selectionBox.setFromObject(selected);
    onSelect?.(describe(selected));
  }

  const api = {
    setWallFinish,
    setFloor,
    setLighting,
    setLamps,
    setPictureLights,
    addPhoto,
    addObject,
    deselect: () => setSelected(null),
    deleteSelected() {
      if (!selected) return;
      const list = selected.userData.kind === 'photo' ? photos : objects;
      list.splice(list.indexOf(selected), 1);
      selected.parent.remove(selected);
      setSelected(null);
    },
    rotateSelected(dir) {
      updateSelected((o) => {
        if (o.userData.kind === 'object') o.rotation.y += (dir * Math.PI) / 4;
      });
    },
    resizeSelected(dir) {
      updateSelected((o) => {
        if (o.userData.kind !== 'photo') return;
        const i = THREE.MathUtils.clamp(o.userData.sizeIndex + dir, 0, PHOTO_SIZES.length - 1);
        o.userData.sizeIndex = i;
        o.userData.size = PHOTO_SIZES[i];
      });
    },
    setSelectedFrame(frame) {
      updateSelected((o) => {
        if (o.userData.kind === 'photo') o.userData.frame = frame;
      });
    },
    setSelectedColor(color) {
      updateSelected((o) => {
        o.userData.color = color;
        o.traverse((c) => c.material?.userData?.recolor && c.material.color.set(color));
      });
    },
    setView,
    dispose,
  };

  // ---------- Camera & views ----------
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.rotateSpeed = 0.6;

  // "front": orbit the room from outside its open side.
  // "inside": stand in the room and turn your head 270° — left wall, back wall, right wall and beyond.
  const VIEWS = {
    front: { pos: new THREE.Vector3(0, 3.6, 8.8), target: new THREE.Vector3(0, 1.15, -0.6), az: [-1.05, 1.05], polar: [0.75, 1.52], dist: [5, 14], zoom: true },
    inside: { pos: new THREE.Vector3(0, 1.6, 2.41), target: new THREE.Vector3(0, 1.6, 2.4), az: [-(3 * Math.PI) / 4, (3 * Math.PI) / 4], polar: [1.0, 2.0], dist: [0.01, 0.01], zoom: false },
  };
  let tween = null;

  function applyViewLimits(v) {
    controls.minAzimuthAngle = v.az[0];
    controls.maxAzimuthAngle = v.az[1];
    controls.minPolarAngle = v.polar[0];
    controls.maxPolarAngle = v.polar[1];
    controls.minDistance = v.dist[0];
    controls.maxDistance = v.dist[1];
    controls.enableZoom = v.zoom;
    // Turning your head should follow the drag, not orbit the opposite way.
    controls.rotateSpeed = v === VIEWS.inside ? -0.35 : 0.6;
    camera.fov = v === VIEWS.inside ? 70 : 45;
    camera.updateProjectionMatrix();
  }

  function setView(id, animate = true) {
    const v = VIEWS[id];
    if (!animate) {
      camera.position.copy(v.pos);
      controls.target.copy(v.target);
      applyViewLimits(v);
      ceiling.visible = v === VIEWS.inside;
      controls.update();
      return;
    }
    // Open the limits during the move, then apply the new view's limits.
    controls.minDistance = 0;
    controls.maxDistance = Infinity;
    controls.minAzimuthAngle = -Infinity;
    controls.maxAzimuthAngle = Infinity;
    controls.minPolarAngle = 0;
    controls.maxPolarAngle = Math.PI;
    ceiling.visible = false;
    tween = { t: 0, fromPos: camera.position.clone(), fromTarget: controls.target.clone(), view: v };
  }

  // ---------- Pointer interaction ----------
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let drag = null;
  let down = null;

  function setPointer(e) {
    const r = renderer.domElement.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
  }

  function pick() {
    const hits = raycaster.intersectObjects([...photos, ...objects, ...Object.values(wallMeshes), floor], true);
    for (const h of hits) {
      let o = h.object;
      while (o && !o.userData.kind) o = o.parent;
      if (o) return { obj: o, point: h.point };
    }
    return null;
  }

  function onPointerDown(e) {
    if (e.button !== 0 || tween) return;
    setPointer(e);
    down = { x: e.clientX, y: e.clientY, hit: pick() };
    const hit = down.hit;
    if (hit && (hit.obj.userData.kind === 'photo' || hit.obj.userData.kind === 'object')) {
      setSelected(hit.obj);
      controls.enabled = false;
      renderer.domElement.setPointerCapture(e.pointerId);
      if (hit.obj.userData.kind === 'photo') {
        const local = hit.obj.parent.worldToLocal(hit.point.clone());
        drag = { obj: hit.obj, offset: new THREE.Vector2(hit.obj.position.x - local.x, hit.obj.position.y - local.y) };
      } else {
        const p = new THREE.Vector3();
        raycaster.ray.intersectPlane(floorPlane, p);
        drag = { obj: hit.obj, offset: new THREE.Vector2(hit.obj.position.x - p.x, hit.obj.position.z - p.z) };
      }
    }
  }

  function onPointerMove(e) {
    if (!drag) {
      if (e.pointerType === 'mouse' && !e.buttons) {
        setPointer(e);
        const hit = pick();
        const k = hit?.obj.userData.kind;
        renderer.domElement.style.cursor = k === 'photo' || k === 'object' ? 'grab' : k === 'wall' ? 'pointer' : 'default';
      }
      return;
    }
    setPointer(e);
    renderer.domElement.style.cursor = 'grabbing';
    const o = drag.obj;
    if (o.userData.kind === 'photo') {
      const hit = raycaster.intersectObjects(Object.values(wallMeshes), false)[0];
      if (!hit) return;
      const wallId = hit.object.userData.wallId;
      if (o.parent.userData.wallId !== wallId) {
        // Dragged onto another wall: the photo moves over and hangs there.
        anchors[wallId].add(o);
        drag.offset.set(0, 0);
      }
      const local = anchors[wallId].worldToLocal(hit.point.clone());
      o.position.x = local.x + drag.offset.x;
      o.position.y = local.y + drag.offset.y;
      clampPhoto(o);
    } else {
      const p = new THREE.Vector3();
      if (!raycaster.ray.intersectPlane(floorPlane, p)) return;
      o.position.x = p.x + drag.offset.x;
      o.position.z = p.z + drag.offset.y;
      clampObject(o);
    }
    selectionBox.setFromObject(o);
  }

  function onPointerUp(e) {
    if (drag) {
      drag = null;
      controls.enabled = true;
      renderer.domElement.style.cursor = 'grab';
      onSelect?.(describe(selected));
    } else if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) {
      // A click (not an orbit drag) on a wall or floor.
      const k = down.hit?.obj.userData.kind;
      setSelected(null);
      if (k === 'wall') onWallClick?.(down.hit.obj.userData.wallId);
      if (k === 'floor') onWallClick?.('floor');
    }
    down = null;
  }

  function onKey(e) {
    if (e.target.closest?.('input, textarea')) return;
    if ((e.key === 'Delete' || e.key === 'Backspace') && selected) api.deleteSelected();
    if (e.key === 'Escape') setSelected(null);
    if ((e.key === 'r' || e.key === 'R') && selected) api.rotateSelected(e.shiftKey ? -1 : 1);
  }

  const el = renderer.domElement;
  el.addEventListener('pointerdown', onPointerDown);
  el.addEventListener('pointermove', onPointerMove);
  el.addEventListener('pointerup', onPointerUp);
  el.addEventListener('pointercancel', onPointerUp);
  window.addEventListener('keydown', onKey);

  // ---------- Size & loop ----------
  function resize() {
    const { clientWidth: w, clientHeight: h } = container;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    // Pull the camera back on narrow screens so all three walls stay in view.
    camera.zoom = Math.min(1, (w / h) / 1.25);
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  let raf = 0;
  const clock = new THREE.Clock();
  function frame() {
    raf = requestAnimationFrame(frame);
    const dt = clock.getDelta();
    if (tween) {
      tween.t = Math.min(1, tween.t + dt / 0.9);
      const k = tween.t < 0.5 ? 4 * tween.t ** 3 : 1 - (-2 * tween.t + 2) ** 3 / 2;
      camera.position.lerpVectors(tween.fromPos, tween.view.pos, k);
      controls.target.lerpVectors(tween.fromTarget, tween.view.target, k);
      if (tween.t >= 1) {
        applyViewLimits(tween.view);
        ceiling.visible = tween.view === VIEWS.inside;
        tween = null;
      }
    }
    controls.update();
    renderer.render(scene, camera);
  }

  function dispose() {
    cancelAnimationFrame(raf);
    ro.disconnect();
    window.removeEventListener('keydown', onKey);
    controls.dispose();
    scene.traverse((o) => {
      o.geometry?.dispose();
      if (o.material) [].concat(o.material).forEach((m) => m.dispose());
    });
    renderer.dispose();
    el.remove();
  }

  // ---------- A furnished starting room ----------
  setWallFinish('all', PAINTS[0]);
  setWallFinish('back', PAINTS[2]);
  setFloor('oak');
  setLighting('day');
  addObject('rug', { x: 0, z: -0.4, select: false });
  addObject('sofa', { x: 0, z: -2.45, select: false });
  addObject('coffeeTable', { x: 0, z: -0.9, select: false });
  addObject('armchair', { x: -2.6, z: -0.3, rotation: Math.PI / 2.6, select: false });
  addObject('floorLamp', { x: -1.65, z: -2.6, select: false });
  addObject('sideTable', { x: 1.6, z: -2.55, select: false });
  addObject('plant', { x: 3.5, z: -2.5, select: false });
  addObject('bookshelf', { x: 3.75, z: 0.6, rotation: -Math.PI / 2, select: false });
  const p = (name) => `${import.meta.env.BASE_URL}wall/${name}.jpg`;
  addPhoto(p('family-beach'), { wall: 'back', x: 0, y: 1.95, size: 2, select: false });
  addPhoto(p('wedding-day'), { wall: 'back', x: -1.45, y: 2.25, size: 0, frame: 'white', select: false });
  addPhoto(p('kids-laughing'), { wall: 'back', x: -1.45, y: 1.6, size: 0, frame: 'white', select: false });
  addPhoto(p('friends-jump'), { wall: 'back', x: 1.45, y: 2.25, size: 0, frame: 'white', select: false });
  addPhoto(p('graduation'), { wall: 'back', x: 1.45, y: 1.6, size: 0, frame: 'white', select: false });
  addPhoto(p('hiker-lake'), { wall: 'left', x: -0.2, y: 1.7, size: 2, frame: 'wood', select: false });
  addPhoto(p('baby-first-bite'), { wall: 'left', x: 1.5, y: 1.8, size: 1, frame: 'polaroid', select: false });
  addPhoto(p('couple-sunset'), { wall: 'right', x: -1.4, y: 1.7, size: 2, frame: 'canvas', select: false });
  addPhoto(p('campfire'), { wall: 'right', x: 2.2, y: 1.7, size: 0, frame: 'black', select: false });
  setView('front', false);
  frame();

  return api;
}
