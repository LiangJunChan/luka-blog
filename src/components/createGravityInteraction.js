import * as T from 'three';

// A screen-facing layer of fine filaments and expanding wave fronts.
// Coordinates are CSS pixels so the effect stays sharp on high-DPI displays.
export function createGravityInteraction() {
  const scene = new T.Scene();
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = glowCanvas.height = 64;
  const ctx = glowCanvas.getContext('2d');
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(.12, 'rgba(255,255,255,.9)');
  gradient.addColorStop(.4, 'rgba(255,255,255,.25)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, 64, 64);
  const glow = new T.CanvasTexture(glowCanvas);
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  camera.position.z = 10;
  const history = [];
  const bursts = [];
  let width = 1, height = 1, lastInput = -Infinity;
  let pointer = null;
  const filaments = [];
  const count = 48;
  for (let j = 0; j < 4; j++) {
    const geometry = new T.BufferGeometry();
    const positions = new T.BufferAttribute(new Float32Array(count * 3), 3);
    geometry.setAttribute('position', positions);
    const material = new T.LineBasicMaterial({
      color: [0x8bdcff, 0x729cff, 0xc0a5ff, 0x69e8ff][j],
      transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false
    });
    const line = new T.Line(geometry, material);
    line.frustumCulled = false;
    scene.add(line);
    filaments.push(line);
  }
  const dustGeometry = new T.BufferGeometry();
  dustGeometry.setAttribute('position', new T.BufferAttribute(new Float32Array(90 * 3), 3));
  const dustMaterial = new T.PointsMaterial({
    color: 0xa5ddff, map: glow, size: 5, transparent: true, opacity: 0,
    blending: T.AdditiveBlending, depthWrite: false, sizeAttenuation: false
  });
  const dust = new T.Points(dustGeometry, dustMaterial);
  dust.frustumCulled = false;
  scene.add(dust);
  const flare = new T.Sprite(new T.SpriteMaterial({
    map: glow, color: 0x9ddcff, transparent: true, opacity: 0,
    blending: T.AdditiveBlending, depthWrite: false
  }));
  scene.add(flare);

  function wave(x, y, now, click = false) {
    const group = new T.Group();
    const rings = [];
    for (let j = 0; j < (click ? 3 : 2); j++) {
      const geometry = new T.RingGeometry(0.982, 1, 96);
      const material = new T.MeshBasicMaterial({
        color: j === 1 ? 0xb4a0ff : 0x79cfff, transparent: true,
        blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide
      });
      const mesh = new T.Mesh(geometry, material);
      group.add(mesh);
      rings.push(mesh);
    }
    group.position.set(x, y, 0);
    scene.add(group);
    bursts.push({ group, rings, now, click });
  }
  function removeBurst(b) {
    scene.remove(b.group);
    b.rings.forEach(r => { r.geometry.dispose(); r.material.dispose(); });
  }
  function point(x, y, now) {
    pointer = new T.Vector2(x - width / 2, height / 2 - y);
    lastInput = now;
  }
  function press(x, y, now) {
    wave(x - width / 2, height / 2 - y, now, true);
  }
  function resize(w, h) {
    width = w; height = h;
    camera.left = -w / 2; camera.right = w / 2;
    camera.top = h / 2; camera.bottom = -h / 2;
    camera.updateProjectionMatrix();
    history.length = 0;
    pointer = null;
  }
  let head = null, lastWave = -Infinity;
  function update(now, paused) {
    const moving = !paused && pointer && now - lastInput < 180;
    if (!paused && pointer) {
      if (!head) head = pointer.clone();
      head.lerp(pointer, 0.28);
      if (moving) {
        history.unshift({ p: head.clone(), time: now });
        if (head.distanceTo(pointer) > 12 && now - lastWave > 260) {
          wave(head.x, head.y, now);
          lastWave = now;
        }
      }
    }
    while (history.length && (history.length > count || now - history[history.length - 1].time > 650)) history.pop();
    if (paused) history.length = 0;
    const strength = history.length ? Math.max(0, 1 - (now - lastInput) / 650) : 0;
    flare.visible = !!head && strength > 0;
    if (head) {
      flare.position.set(head.x, head.y, 1);
      flare.scale.set(38 + strength * 18, 38 + strength * 18, 1);
      flare.material.opacity = strength * .8;
    }
    filaments.forEach((line, j) => {
      const attr = line.geometry.attributes.position;
      for (let i = 0; i < count; i++) {
        const p = history[Math.min(i, history.length - 1)]?.p;
        if (!p) { attr.setXYZ(i, 0, 0, 0); continue; }
        const f = i / count;
        const next = history[Math.min(i + 1, history.length - 1)]?.p || p;
        const dx = p.x - next.x, dy = p.y - next.y;
        const len = Math.hypot(dx, dy) || 1;
        const offset = Math.sin(f * 5 + j * 1.7 + now * .002) * (j + 1) * 3 * Math.sin(f * Math.PI);
        attr.setXYZ(i, p.x - dy / len * offset, p.y + dx / len * offset, 0);
      }
      attr.needsUpdate = true;
      line.material.opacity = strength * (0.8 - j * .09);
    });
    const da = dustGeometry.attributes.position;
    for (let i = 0; i < 90; i++) {
      const p = history[Math.min(Math.floor(i / 2), history.length - 1)]?.p;
      const f = i / 90;
      da.setXYZ(i, p ? p.x + Math.sin(i * 73.3 + now * .002) * f * 20 : 0,
        p ? p.y + Math.cos(i * 39.1 + now * .002) * f * 20 : 0, 0);
    }
    da.needsUpdate = true;
    dustMaterial.opacity = strength * .65;
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i], age = (now - b.now) / (b.click ? 1250 : 850);
      if (paused || age > 1) { removeBurst(b); bursts.splice(i, 1); continue; }
      b.rings.forEach((ring, j) => {
        const f = Math.max(0, Math.min(1, age - j * .085));
        const r = 5 + (1 - Math.pow(1 - f, 2)) * (b.click ? 150 : 38);
        ring.scale.set(r * 1.35, r * .72, 1);
        ring.material.opacity = (1 - f) * (1 - f) * (b.click ? .65 : .32);
      });
    }
  }
  return {
    scene, camera, resize, point, press, update,
    leave() { pointer = null; head = null; lastInput = -Infinity; },
    dispose() {
      bursts.forEach(removeBurst);
      filaments.forEach(l => { l.geometry.dispose(); l.material.dispose(); });
      dustGeometry.dispose(); dustMaterial.dispose();
      flare.material.dispose(); glow.dispose();
    }
  };
}
