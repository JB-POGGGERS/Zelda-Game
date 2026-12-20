import * as T from "three";
import { story } from "./quest";
const { sin, cos, max, min, abs } = Math;
export const height = (x: number, z: number) =>
  8 +
  8 * sin(x * 0.019) * cos(z * 0.023) +
  5 * sin(z * 0.033 + x * 0.01) +
  3 * cos(x * 0.042 + z * 0.02) +
  0.6 * sin(x * 0.11) * cos(z * 0.09) +
  max(0, sin(x * 0.013 + 1) * cos(z * 0.011 + 2) + 0.22) * 42 +
  max(0, (Math.max(abs(x), abs(z)) - 750) * 0.28);
export const floor = (x: number, z: number) => max(1, height(x, z));
export function mesh(
  p: T.Object3D,
  g: T.BufferGeometry,
  c: number,
  x = 0,
  y = 0,
  z = 0,
) {
  const m = new T.Mesh(
    g,
    new T.MeshStandardMaterial({ color: c, flatShading: true }),
  );
  p.add(m);
  m.position.set(x, y, z);
  return m;
}
export const cyl = (a: number, b: number, h: number, n = 10) =>
  new T.CylinderGeometry(a, b, h, n);
export function land(s: T.Scene) {
  s.background = new T.Color(0xffeac7);
  s.fog = new T.FogExp2(0xb1c9d7, 0.0038);
  s.add(new T.HemisphereLight(0xfff6ea, 0x928296, 1.55));
  const sun = new T.DirectionalLight(0xffe1ae, 2.7);
  sun.position.set(-65, 70, -40);
  s.add(sun);
  const sky = new T.Mesh(
    new T.SphereGeometry(1300, 48, 28),
    new T.MeshBasicMaterial({
      side: T.BackSide,
      fog: false,
      map: new T.TextureLoader().load("/sky.jpg"),
    }),
  );
  sky.material.map!.colorSpace = T.SRGBColorSpace;
  sky.rotation.y = -1.2;
  sky.scale.y = 0.82;
  s.add(sky);
  let seed = 973;
  const rand = () => (seed = Math.imul(16807, seed) >>> 0) / 4294967296;
  const loader = new T.TextureLoader();
  const field = loader.load("/field.webp"),
    stone = loader.load("/stone.jpg"),
    tree = loader.load("/tree.webp");
  field.wrapS = field.wrapT = stone.wrapS = stone.wrapT = T.RepeatWrapping;
  field.repeat.set(22, 22);
  field.anisotropy = 4;
  stone.repeat.set(4, 5);
  tree.colorSpace = T.SRGBColorSpace;
  const shade = new Map<number, number>();
  const tiles: T.Mesh<T.PlaneGeometry, T.MeshLambertMaterial>[] = [];
  const colors = [
    0x61833e, 0x869044, 0x467548, 0x838374, 0xead69c, 0xdedee2,
  ].map((c) => new T.Color(c));
  for (let i = -5; i < 5; i++)
    for (let j = -5; j < 5; j++) {
      const g = new T.PlaneGeometry(180, 180, 45, 45);
      g.rotateX(-Math.PI / 2);
      const v = g.attributes.position,
        cols = [];
      for (let k = 0; k < v.count; k++) {
        const x = v.getX(k) + i * 180 + 90,
          z = v.getZ(k) + j * 180 + 90,
          h = height(x, z);
        v.setY(k, h);
        const slope = Math.hypot(height(x + 1, z) - h, height(x, z + 1) - h);
        const c = colors[0]
          .clone()
          .lerp(
            colors[1],
            0.5 + 0.5 * sin(x * 0.13 + sin(z * 0.11)) * cos(z * 0.06),
          )
          .lerp(colors[2], max(0, cos(z * 0.03)))
          .lerp(colors[3], min(1, max(0, slope - 0.34) * 2))
          .lerp(colors[4], min(1, max(0, 4 - h)))
          .lerp(colors[5], min(1, max(0, h - 44 - z * 0.026) * 0.08));
        c.multiplyScalar(1.25 + rand() * 0.32);
        cols.push(c.r, c.g, c.b);
      }
      g.setAttribute("color", new T.Float32BufferAttribute(cols, 3));
      g.computeVertexNormals();
      const m = new T.Mesh(
        g,
        new T.MeshLambertMaterial({ vertexColors: true, map: field }),
      );
      m.position.set(i * 180 + 90, 0, j * 180 + 90);
      s.add(m);
      tiles.push(m);
    }
  const water = new T.Mesh(
    new T.PlaneGeometry(1800, 1800),
    new T.MeshStandardMaterial({
      color: 0x217f91,
      roughness: 0.28,
      transparent: true,
      opacity: 0.84,
    }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = 1;
  s.add(water);
  const dummy = new T.Object3D();
  const clusters: T.InstancedMesh[] = [];
  function batch(geo: T.BufferGeometry, color: number, count: number) {
    const groups = new Map<string, T.InstancedMesh>();
    const mat =
      color === 0x235641
        ? new T.MeshBasicMaterial({
            map: tree,
            transparent: false,
            alphaTest: 0.36,
            side: T.DoubleSide,
          })
        : new T.MeshLambertMaterial({
            color,
            map: color === 0xaca59e ? stone : null,
          });
    return (x: number, y: number, z: number, w: number, h: number, d = w) => {
      const key = Math.floor(x / 160) + ":" + Math.floor(z / 160);
      let m = groups.get(key);
      if (!m) {
        m = new T.InstancedMesh(
          geo,
          mat,
          count < 2000 ? 140 : Math.ceil(count / 50),
        );
        m.count = 0;
        groups.set(key, m);
        s.add(m);
        clusters.push(m);
      }
      if (m.count >= m.instanceMatrix.count) return;
      dummy.position.set(x, y, z);
      dummy.rotation.y = rand() * 6;
      dummy.scale.set(w, h, d);
      dummy.updateMatrix();
      m.setMatrixAt(m.count, dummy.matrix);
      m.setColorAt(m.count++, new T.Color().setScalar(0.56 + rand() * 0.65));
    };
  }
  const pine = batch(new T.PlaneGeometry(1, 1), 0x235641, 46000),
    rock = batch(new T.DodecahedronGeometry(1), 0x7d796f, 14000);
  for (let i = 0; i < 23000; i++) {
    const x = rand() * 1600 - 800,
      z = rand() * 1600 - 800,
      y = height(x, z);
    if (
      y < 2 ||
      y > 53 ||
      (abs(x) < 6 && abs(z) < 55) ||
      story.some((q) => Math.hypot(x - q[1], z - q[2]) < 8)
    )
      continue;
    if (rand() < 0.37) {
      const a = rand() ** 3 * 4 + 0.4;
      rock(x, y - 0.35, z, a, a * 0.85, a * 0.72);
      continue;
    }
    if (sin(x * 0.056) + cos(z * 0.062) + rand() < 0.24) continue;
    const h = rand() * 9 + 4;
    pine(x, y + h * 0.47 - 0.25, z, h * 0.5, h);
    pine(x, y + h * 0.47 - 0.25, z, h * 0.5, h);
    for (let a = -1; a <= 1; a++)
      for (let b = -1; b <= 1; b++) {
        const key = (Math.round(x / 4) + a) * 1000 + Math.round(z / 4) + b;
        shade.set(
          key,
          Math.min(shade.get(key) ?? 1, 0.29 + 0.32 * (a * a + b * b)),
        );
      }
  }
  for (const m of tiles) {
    const v = m.geometry.attributes.position,
      c = m.geometry.attributes.color;
    for (let k = 0; k < v.count; k++) {
      const f =
        shade.get(
          Math.round((v.getX(k) + m.position.x) / 4) * 1000 +
            Math.round((v.getZ(k) + m.position.z) / 4),
        ) ?? 1;
      c.setXYZ(k, c.getX(k) * f, c.getY(k) * f, c.getZ(k) * f);
    }
  }
  const towers = batch(cyl(0.88, 1, 1, 12), 0xaca59e, 700),
    caps = batch(cyl(0.03, 1, 1, 12), 0x354458, 700),
    trim = batch(cyl(1, 1, 1, 12), 0xc6aa7f, 1500);
  for (const [, x, z] of story.slice(0, -1))
    for (let i = 0; i < (z === -320 ? 26 : 4); i++) {
      const a = i * 2.4,
        xx = x + cos(a) * (11 + rand() * 12),
        zz = z - 18 + sin(a) * 10,
        h = (9 + rand() * 24) * (z === -320 ? 2.85 : 1),
        y = floor(xx, zz),
        w = h * 0.106 + 1;
      towers(xx, y + h / 2 - 3, zz, w, h + 6);
      caps(xx, y + h * 1.19, zz, w * 1.13, h * 0.38);
      for (const k of [1, 0.85]) trim(xx, y + h * k, zz, w * 1.12, 1.2);
    }
  // A local moving patch keeps the number of grass blades independent of world size.
  const blade = new T.PlaneGeometry(0.09, 0.56);
  blade.attributes.position.setX(0, 0.06);
  blade.attributes.position.setX(1, 0.065);
  const grass = new T.InstancedMesh(
    blade,
    new T.MeshLambertMaterial({ side: T.DoubleSide, color: 0x9ca942 }),
    5200,
  );
  s.add(grass);
  grass.frustumCulled = false;
  let gx = 999,
    gz = 999;
  for (const m of clusters) m.computeBoundingSphere();
  return (pos: T.Vector3, low: boolean) => {
    sky.position.copy(pos);
    for (const m of clusters)
      m.visible = m.boundingSphere!.center.distanceTo(pos) < (low ? 280 : 435);
    for (const m of tiles)
      m.visible = m.position.distanceTo(pos) < (low ? 380 : 565);
    grass.visible = !low;
    if (low) return;
    if (Math.hypot(pos.x - gx, pos.z - gz) < 6) return;
    gx = pos.x;
    gz = pos.z;
    grass.count = 0;
    for (let i = 0; i < 5200; i++) {
      const x = (i % 100) * 0.42 + rand() * 0.4,
        z = Math.floor(i / 100) * 0.8 + rand() * 0.75,
        xx = x + Math.round((gx - x) / 42) * 42,
        zz = z + Math.round((gz - z) / 41.4) * 41.4,
        y = height(xx, zz);
      if (y < 2 || y > 46) continue;
      dummy.position.set(xx, y + 0.08, zz);
      dummy.rotation.y = i * 2.71;
      dummy.scale.set(1, 0.45 + rand(), 1);
      dummy.updateMatrix();
      grass.setMatrixAt(grass.count++, dummy.matrix);
    }
    grass.instanceMatrix.needsUpdate = true;
  };
}
