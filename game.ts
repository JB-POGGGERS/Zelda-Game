import * as T from "three";
import { floor, cyl, mesh, land } from "./world";
import { Input, Save, story, relics } from "./quest";
const { sin, cos, min, max, hypot, atan2, PI } = Math;
function ranger(scene: T.Scene, bad = false) {
  const root = new T.Group();
  scene.add(root);
  const armor = bad ? 0x332a47 : 0x37404c,
    red = bad ? 0x461469 : 0xab1920,
    gold = 0xc89244;
  const ball = (r: number) => new T.SphereGeometry(r, 12, 9),
    box = (a: number, b: number, c: number) => new T.BoxGeometry(a, b, c);
  mesh(root, cyl(0.34, 0.21, 0.68), armor, 0, 1.21);
  mesh(root, cyl(0.25, 0.32, 0.35), 0x382628, 0, 0.87);
  mesh(root, cyl(0.26, 0.26, 0.11), gold, 0, 1);
  mesh(root, ball(0.235), bad ? armor : 0xd3946e, 0, 1.79);
  mesh(root, ball(0.26), bad ? 0x292335 : 0x2c201f, 0, 1.89);
  mesh(root, cyl(0.31, 0.39, 0.23), red, 0, 1.56);
  if (bad)
    mesh(
      root,
      box(0.33, 0.06, 0.08),
      0xff3300,
      0,
      1.8,
      -0.22,
    ).material.emissive.set(0xff3200);
  const limbs: T.Group[] = [];
  for (const side of [-1, 1]) {
    const leg = new T.Group();
    leg.position.set(side * 0.15, 0.92, 0);
    root.add(leg);
    limbs.push(leg);
    mesh(leg, cyl(0.125, 0.09, 0.83), 0x312527, 0, -0.415);
    mesh(leg, box(0.22, 0.25, 0.34), 0x231919, 0, -0.79, -0.04);
    mesh(root, ball(0.18), armor, side * 0.35, 1.42);
    mesh(root, cyl(0.12, 0.09, 0.5), 0x573d2c, side * 0.39, 1.16);
    mesh(root, cyl(0.12, 0.12, 0.19), gold, side * 0.39, 1.1);
    if (bad)
      mesh(root, cyl(0.01, 0.09, 0.5), gold, 0.18 * side, 2.11).rotation.z =
        -side * 0.44;
    else
      for (let j = 0; j < 6; j++)
        mesh(
          root,
          cyl(0.09, 0, 0.41),
          0x35241d,
          0.18 * side,
          1.82,
          j * 0.067 - 0.13,
        ).rotation.x = -0.53;
  }
  const cape = new T.Group();
  root.add(cape);
  cape.position.set(0, 1.54, 0.28);
  mesh(cape, cyl(0.31, 0.5, 1.3, 12), red, 0, -0.65).scale.z = 0.19;
  mesh(cape, box(0.23, 0.23, 0.03), gold, 0, -0.48, 0.081).rotation.z = PI / 4;
  const sword = new T.Group();
  sword.position.set(0.44, 0.94, 0);
  root.add(sword);
  mesh(sword, box(0.12, 1.32, 0.05), 0xe6f6ff, 0, 0.81);
  mesh(sword, box(0.44, 0.085, 0.1), gold, 0, 0.17);
  sword.rotation.x = -1.9;
  const wing = new T.Group();
  wing.position.y = 2.2;
  root.add(wing);
  wing.visible = false;
  mesh(wing, cyl(0.06, 2.48, 0.52, 6), red).scale.z = 0.54;
  mesh(wing, box(4.5, 0.07, 0.09), gold, 0, -0.2);
  const shade = new T.Mesh(
    new T.CircleGeometry(0.6, 20),
    new T.MeshBasicMaterial({
      color: 0x171325,
      transparent: true,
      opacity: 0.42,
    }),
  );
  scene.add(shade);
  shade.rotation.x = -PI / 2;
  return {
    root,
    shade,
    wing,
    animate(t: number, moving: boolean, slash: number) {
      limbs.forEach(
        (o, i) => (o.rotation.x = moving ? sin(t * 13 + i * PI) * 0.65 : 0),
      );
      cape.rotation.x = -0.24 - (moving ? 0.64 : 0) + 0.09 * sin(t * 6);
      sword.rotation.z = slash > 0 ? sin(slash * 16) * 1.6 : -0.32;
      sword.rotation.x = slash > 0 ? -1.49 : -2.32;
      shade.position.copy(root.position);
      shade.position.y = floor(root.position.x, root.position.z) + 0.12;
    },
  };
}
export function play(
  canvas: HTMLCanvasElement,
  p: Save,
  input: Input,
  notify: (p: Save, msg: string, near: boolean) => void,
  chapter: () => void,
  sound: (freq: number) => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: input.quality > 1,
    powerPreference: "high-performance",
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(63, 1, 0.08, 1800);
  const update = land(scene),
    hero = ranger(scene);
  const pos = hero.root.position;
  const arc = new T.Mesh(
    new T.RingGeometry(2.45, 2.6, 36, 1, 0, Math.PI * 1.5),
    new T.MeshBasicMaterial({
      color: 0xffe19c,
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
    }),
  );
  scene.add(arc);
  arc.rotation.x = -1.44;
  const health = () => 100 + Math.floor(p.shards.length / 6) * 10;
  pos.set(p.x, floor(p.x, p.z), p.z);
  const gems = relics.map(([x, z], i) => {
    const m = mesh(
      scene,
      new T.OctahedronGeometry(0.49),
      0x22ffee,
      x,
      floor(x, z) + 1.3,
      z,
    );
    m.material.emissive.set(0x00cfcf);
    m.visible = !p.shards.includes(i);
    return m;
  });
  const beacon = new T.Group();
  scene.add(beacon);
  mesh(beacon, cyl(1.3, 1.6, 0.5), 0x605958, 0, 0.25);
  mesh(beacon, cyl(0.73, 1, 0.76), 0xae8657, 0, 0.82);
  const stone = mesh(beacon, new T.OctahedronGeometry(0.95), 0xffbb33, 0, 2.55);
  stone.material.emissive.set(0xffaa19);
  stone.scale.y = 1.6;
  const beam = mesh(beacon, cyl(0.33, 0.66, 130), 0xffce61, 0, 65);
  beam.material.transparent = true;
  beam.material.opacity = 0.38;
  beam.material.emissive.set(0xffcc77);
  beam.material.depthWrite = false;
  const foes = Array.from({ length: 7 }, () => ({
    ...ranger(scene, true),
    hp: 0,
    cool: 0,
  }));
  let pitch = 0.24,
    vy = 0,
    air = false,
    hit = 0,
    slash = 0,
    cool = 0,
    stage = -1,
    msg = "",
    until = 0,
    prev = performance.now(),
    raf = 0,
    last = 0,
    ratio = 0,
    slow = 0;
  const say = (text: string) => {
    msg = text;
    until = p.time + 3;
  };
  function tick(now: number) {
    raf = requestAnimationFrame(tick);
    const elapsed = (now - prev) / 1000,
      dt = min(0.13, elapsed);
    prev = now;
    if (input.paused) {
      input.action = "";
      input.keys.clear();
      return;
    }
    if (elapsed > 0.039 && input.quality === 1) slow = min(0.42, slow + 0.015);
    const scale =
      min(devicePixelRatio, [0.68, 1.18, 1.8][input.quality]) -
      (input.quality === 1 ? Math.round(slow * 5) / 5 : 0);
    if (
      camera.aspect !== innerWidth / innerHeight ||
      ratio !== scale ||
      canvas.width !== Math.floor(innerWidth * scale)
    ) {
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(scale);
      renderer.setSize(innerWidth, innerHeight, false);
      ratio = scale;
    }
    const [, tx, tz, , ,] = story[p.stage],
      count = story[p.stage][4];
    if (stage !== p.stage) {
      stage = p.stage;
      beacon.position.set(tx, floor(tx, tz), tz);
      beacon.visible = stage < 20;
      foes.forEach((f, i) => {
        f.root.visible = f.shade.visible = i < count - p.kills;
        f.root.position.set(tx + sin(i * 2.4) * 8, 0, tz + cos(i * 2.4) * 8);
        f.hp = count === 7 && i === 0 ? 10 : 2 + Math.floor(stage / 7);
        f.root.scale.setScalar(f.hp === 10 ? 2 : 1.1);
        f.cool = 1;
      });
    }
    p.time += dt;
    hit -= dt;
    slash -= dt;
    cool -= dt;
    stone.rotation.y = p.time * 1.8;
    const k = (key: string) => Number(input.keys.has(key)),
      act = input.action;
    input.action = "";
    p.yaw +=
      input.dx * input.speed * 0.005 +
      (k("ArrowRight") - k("ArrowLeft")) * dt * 2.2;
    pitch = max(
      -0.18,
      min(
        0.96,
        pitch +
          input.dy * 0.004 * input.speed +
          (k("ArrowDown") - k("ArrowUp")) * dt,
      ),
    );
    input.dx = input.dy = 0;
    const x = k("KeyD") - k("KeyA") + input.stick[0],
      z = k("KeyW") - k("KeyS") - input.stick[1],
      len = hypot(x, z),
      moving = len > 0.08;
    if (act === "jump") {
      if (!air) {
        air = true;
        vy = 10;
        sound(290);
      } else hero.wing.visible = !hero.wing.visible;
    }
    const gliding = hero.wing.visible,
      dir = p.yaw + atan2(x, z),
      speed = gliding ? 18 : k("ShiftLeft") || k("run") ? 15 : 8;
    if (moving || gliding) {
      hero.root.rotation.y = -dir;
      p.x = max(-795, min(795, p.x + sin(dir) * dt * speed));
      p.z = max(-795, min(795, p.z - cos(dir) * dt * speed));
    }
    const ground = floor(p.x, p.z);
    vy = max(gliding ? -1.45 : -32, vy - dt * 23);
    pos.set(p.x, max(ground, pos.y + vy * dt), p.z);
    if (pos.y <= ground) {
      vy = 0;
      air = false;
      hero.wing.visible = false;
    } else if (pos.y - ground > 0.5) air = true;
    if ((act === "attack" || k("KeyF")) && cool <= 0) {
      slash = 0.26;
      cool = 0.38;
      sound(118);
      for (const f of foes)
        if (f.root.visible && f.root.position.distanceTo(pos) < 4.7) {
          f.hp -= stage >= 9 ? 2 : 1;
          f.root.rotation.z = 0.36;
          sound(78);
          if (f.hp <= 0) {
            f.root.visible = f.shade.visible = false;
            p.kills++;
            say(`Hollow defeated  •  ${p.kills} / ${count}`);
          }
        }
    }
    for (const f of foes) {
      if (!f.root.visible) continue;
      const v = f.root.position,
        d = hypot(p.x - v.x, p.z - v.z),
        a = atan2(p.x - v.x, p.z - v.z);
      f.cool -= dt;
      f.root.rotation.z *= 0.9;
      f.root.rotation.y = a + PI;
      const walk = d < 32 && d > 1.65;
      if (walk) {
        v.x += sin(a) * dt * 3.65;
        v.z += cos(a) * dt * 3.65;
      }
      v.y = floor(v.x, v.z);
      if (pos.distanceTo(v) < 2.45 && f.cool <= 0 && hit <= 0) {
        f.cool = 1.7;
        hit = 0.78;
        p.hp -= 12;
        sound(60);
        say("Hit  −12");
        if (p.hp <= 0) {
          p.hp = health();
          p.x = tx;
          p.z = tz + 40;
          pos.set(p.x, floor(p.x, p.z), p.z);
          say("Restored at the edge of the shrine");
        }
      }
      f.animate(p.time, walk, f.cool > 1.4 ? 0.13 : 0);
    }
    arc.visible = slash > 0;
    arc.position.copy(pos);
    arc.position.y += 1;
    arc.rotation.z = -slash * 22;
    arc.material.opacity = Math.max(0, slash * 3);
    hero.animate(p.time, moving, slash);
    hero.root.rotation.z = hit > 0.5 ? 0.18 : 0;
    for (const [i, g] of gems.entries())
      if (g.visible) {
        g.rotation.y = p.time;
        if (pos.distanceTo(g.position) < 2.55) {
          p.shards.push(i);
          g.visible = false;
          p.hp = min(health(), p.hp + 35);
          sound(820);
          say(
            p.shards.length % 6 === 0
              ? "Shard set complete  •  +10 maximum health"
              : "Sky shard  •  +35 health",
          );
        }
      }
    const near = pos.distanceTo(beacon.position) < 5 && stage < 20;
    if (near && act === "use") {
      if (count > p.kills) say(`Defeat ${count - p.kills} remaining Hollow`);
      else {
        p.hp = health();
        p.stage++;
        p.kills = 0;
        sound(660);
        notify({ ...p }, "", false);
        chapter();
      }
    }
    if (now - last > 90 && stage === p.stage) {
      notify({ ...p }, until > p.time ? msg : "", near);
      last = now;
    }
    const r = 6 * cos(pitch);
    camera.position.set(
      pos.x - r * sin(p.yaw),
      pos.y + 1.65 + 6 * sin(pitch),
      pos.z + r * cos(p.yaw),
    );
    camera.position.y = max(
      camera.position.y,
      floor(camera.position.x, camera.position.z) + 0.7,
    );
    camera.lookAt(pos.x, pos.y + 1.52, pos.z);
    update(pos, input.quality === 0 || (input.quality === 1 && slow > 0.36));
    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(raf);
    scene.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose();
        o.material.map?.dispose();
        o.material.dispose();
        if (o instanceof T.InstancedMesh) o.dispose();
      }
    });
    renderer.dispose();
  };
}
