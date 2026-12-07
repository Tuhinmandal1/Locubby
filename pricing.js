(() => {
const $ = s => document.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* scroll position -> 0 (laptop), 1 (Android), 2 (iOS) */
const steps = ['#web', '#android', '#ios'].map($);
let target = 0;
function read() {
  const y = -$('#pstory').getBoundingClientRect().top;
  let p = 0;
  for (let i = 0; i < 2; i++) {
    const a = steps[i].offsetTop - steps[0].offsetTop, b = steps[i + 1].offsetTop - steps[0].offsetTop;
    if (y >= a) p = i + clamp(((y - a) / (b - a) - .2) / .75);
  }
  target = still ? Math.round(p) : p;
}
addEventListener('scroll', read, { passive: true });
addEventListener('resize', read);
read();

const apkBtn = $('#apk-download');
if (apkBtn) {
  const title = apkBtn.querySelector('strong');
  let resetTimer;
  apkBtn.addEventListener('click', () => {
    clearTimeout(resetTimer);
    apkBtn.classList.add('is-downloading');
    if (title) title.textContent = title.dataset.active || 'Downloading...';
    resetTimer = setTimeout(() => {
      apkBtn.classList.remove('is-downloading');
      if (title) title.textContent = title.dataset.default || 'Get Locubby for Android';
    }, 2400);
  });
}

if (!window.THREE) return;
const T = THREE;
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: $('#pgl'), antialias: true, alpha: true }); } catch (e) { return; }
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputEncoding = T.sRGBEncoding;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 100);
scene.add(new T.HemisphereLight(0xfff6e6, 0x6a3a3a, .85));
const sun = new T.DirectionalLight(0xffffff, .6);
sun.position.set(-4, 6, 8);
scene.add(sun);

const lin = c => new T.Color(c).convertSRGBToLinear();
const mat = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: lin(c), roughness: .5, metalness: .15 }, o));
const put = (o, x, y, z, parent) => { o.position.set(x, y, z); parent.add(o); return o; };
function rounded(path, w, h, r) {
  const x = -w / 2, y = -h / 2;
  path.moveTo(x + r, y);
  path.lineTo(x + w - r, y); path.quadraticCurveTo(x + w, y, x + w, y + r);
  path.lineTo(x + w, y + h - r); path.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  path.lineTo(x + r, y + h); path.quadraticCurveTo(x, y + h, x, y + h - r);
  path.lineTo(x, y + r); path.quadraticCurveTo(x, y, x + r, y);
  return path;
}
function slab(w, h, d, r, m, hole) {
  const shape = rounded(new T.Shape(), w, h, r);
  if (hole) shape.holes.push(rounded(new T.Path(), w - hole, h - hole, Math.max(r - hole / 2, .02)));
  const g = new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 10 });
  g.translate(0, 0, -d / 2);
  return new T.Mesh(g, m);
}
function screenArt(w, h, wide) {
  const c = document.createElement('canvas');
  c.width = wide ? 840 : 420; c.height = Math.round(c.width * h / w);
  const g = c.getContext('2d'), W = c.width, H = c.height;
  g.fillStyle = '#38101b'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#eef0df'; g.font = '800 46px Arial Narrow, sans-serif';
  g.fillText('Locubby', 34, 90);
  [['#f2ab1d', 'Passport'], ['#a9c25a', 'Milk'], ['#f0876c', 'Laptop'], ['#e9d9a6', 'Insurance']].forEach(([col, name], i) => {
    const y = 125 + i * (wide ? 88 : 128);
    if (y + 70 > H) return;
    g.fillStyle = col; g.fillRect(34, y, W - 68, wide ? 70 : 104);
    g.fillStyle = '#38101b'; g.font = '700 34px Arial, sans-serif';
    g.fillText(name, 56, y + (wide ? 47 : 64));
  });
  const tex = new T.CanvasTexture(c);
  tex.encoding = T.sRGBEncoding;
  return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex }));
}

/* laptop */
const laptop = new T.Group();
const alu = mat('#cfc6b0', { metalness: .4 });
put(slab(4.3, 2.7, .16, .16, alu), 0, -1.35, 1.2, laptop).rotation.x = -Math.PI / 2;
put(slab(3.7, 1.35, .03, .08, mat('#4a2a30')), 0, -1.25, .85, laptop).rotation.x = -Math.PI / 2;
put(slab(1.3, .75, .02, .08, mat('#b5ab94')), 0, -1.26, 1.99, laptop).rotation.x = -Math.PI / 2;
const lid = new T.Group();
put(lid, 0, -1.27, -.12, laptop);
put(slab(4.3, 2.8, .12, .16, alu), 0, 1.4, 0, lid);
put(screenArt(4, 2.5, true), 0, 1.4, .07, lid);
scene.add(laptop);

/* a phone made of separate parts */
function phone(style) {
  const group = new T.Group(), parts = [];
  const ios = style === 'ios';
  const body = mat(ios ? '#c93a26' : '#6d8426'), metal = mat(ios ? '#e9d9a6' : '#8d8a80', { metalness: .7, roughness: .3 });
  const dark = mat('#1f1013'), board = mat('#2f6b3f'), gold = mat('#f2ab1d', { metalness: .6 });
  // x, y, z when assembled, then the offset when taken apart
  function part(x, y, z, ex, ey, ez) {
    const g = new T.Group();
    group.add(g);
    parts.push({ g, base: [x, y, z], out: [ex, ey, ez], n: parts.length });
    return g;
  }
  part(0, 0, -.09, 0, 0, -1.5).add(slab(1.5, 3, .05, .22, body));
  part(0, 0, 0, 0, 0, -.5).add(slab(1.54, 3.04, .17, .23, metal, .09));
  part(0, -.4, -.02, -.5, -.3, .1).add(slab(.95, 1.45, .06, .08, dark));
  const pcb = part(0, .75, -.03, .55, .35, .35);
  pcb.add(slab(1.2, .75, .03, .06, board));
  [[-.3, .1, .34], [.2, -.1, .26], [.35, .2, .18]].forEach(([x, y, s]) => put(slab(s, s, .04, .03, dark), x, y, .035, pcb));
  const lower = part(0, -1.28, -.02, .4, -.7, .55);
  lower.add(slab(1.1, .24, .04, .05, board));
  put(slab(.32, .1, .05, .04, metal), 0, 0, .04, lower);
  // camera on the back
  const camPart = part(ios ? -.35 : 0, 1.05, -.13, -.9, .6, -2);
  camPart.add(slab(ios ? .52 : 1.2, ios ? .82 : .4, .05, .18, dark));
  (ios ? [[0, .2], [0, -.2]] : [[-.36, 0], [0, 0], [.36, 0]]).forEach(([x, y]) => {
    const lens = new T.Mesh(new T.CylinderGeometry(.13, .13, .09, 24), metal);
    lens.rotation.x = Math.PI / 2;
    put(lens, x, y, -.04, camPart);
  });
  const glass = part(0, 0, .1, 0, 0, 1.5);
  glass.add(slab(1.46, 2.96, .03, .2, dark));
  put(screenArt(1.34, 2.72, false), 0, 0, .017, glass);
  if (ios) put(slab(.42, .12, .01, .059, dark), 0, 1.23, .025, glass);
  else {
    const hole = new T.Mesh(new T.CircleGeometry(.055, 20), new T.MeshBasicMaterial({ color: 0x000000 }));
    put(hole, 0, 1.25, .025, glass);
  }
  part(.8, .45, 0, .8, .1, 0).add(slab(.05, .5, .08, .02, metal));
  part(-.8, .55, 0, -.8, .2, 0).add(slab(.05, .32, .08, .02, metal));
  [[-.55, 1.3], [.55, 1.3], [-.55, -1.3], [.55, -1.3]].forEach(([x, y]) =>
    part(x, y, 0, x * 1.4, y * .35, .9).add(new T.Mesh(new T.SphereGeometry(.045, 12, 12), gold)));
  scene.add(group);
  return { group, parts };
}
const android = phone('android'), iphone = phone('ios');

/* explode: 0 = built, 1 = taken apart.  away: 0 = on screen, 1 = gone */
function arrange(ph, explode, away, side) {
  ph.parts.forEach(({ g, base, out, n }) => {
    const stagger = (n % 5) * .06;
    const e = ease(clamp(explode * 1.3 - stagger)), a = ease(clamp(away * 1.3 - stagger));
    g.position.set(
      base[0] + out[0] * e + a * side * (5 + (n % 3)),
      base[1] + out[1] * e + a * ((n % 4) - 1.5) * 2,
      base[2] + out[2] * e
    );
    g.rotation.set(a * (n % 3), a * side * 2, a * ((n % 5) - 2));
  });
}

function draw(p) {
  const out = ease(clamp(p));          // phone leaves the laptop
  const u = clamp(p - 1);              // Android -> iOS
  const apart = clamp(u / .35), leave = clamp((u - .35) / .2);
  const arrive = clamp((u - .45) / .2), build = clamp((u - .65) / .35);

  laptop.position.set(lerp(0, -.6, out), lerp(0, -2.6, out), lerp(0, -3.5, out));
  laptop.rotation.set(.1, lerp(-.35, .15, out), 0);
  laptop.scale.setScalar(lerp(1, .75, out));
  laptop.visible = p < 1.15;

  // Android: starts flat inside the laptop screen, then comes forward
  android.group.visible = p > .03 && leave < 1;
  android.group.position.set(0, lerp(.1, 0, out), lerp(-.05, 1, out) + Math.sin(out * Math.PI) * .8);
  android.group.scale.set(lerp(.5, 1.2, out), lerp(.5, 1.2, out), lerp(.05, 1.2, out));
  const turn = Math.sin(out * Math.PI * .5) * -.3 - ease(apart) * .65;
  android.group.rotation.set(lerp(-.1, .05, out), lerp(-.35, 0, out) + turn + .3 * out * out, 0);
  arrange(android, apart, leave, -1);

  iphone.group.visible = arrive > 0;
  iphone.group.position.set(0, 0, 1);
  iphone.group.scale.setScalar(1.2);
  iphone.group.rotation.set(.05, -.95 * (1 - ease(build)), 0);
  arrange(iphone, 1 - build, 1 - arrive, 1);
}

function size() {
  const s = $('#pstage'), W = s.clientWidth, H = s.clientHeight, narrow = W <= 820;
  renderer.setSize(W, H, false);
  cam.aspect = W / H;
  const k = 2 * Math.tan(15 * Math.PI / 180);
  const fw = narrow ? W : W * .56, fh = narrow ? H * .46 : H * .85;
  cam.position.set(0, 0, Math.max(5 * H / (k * fh), 5.6 * W / (k * cam.aspect * fw)));
  if (narrow) cam.setViewOffset(W, H, 0, H * .5 - (64 + H * .23), W, H);
  else cam.setViewOffset(W, H, -W * .21, -H * .02, W, H);
  cam.updateProjectionMatrix();
}
new ResizeObserver(size).observe($('#pstage'));
size();

let p = target, prev = performance.now(), seen = false;
new IntersectionObserver(e => seen = e[0].isIntersecting).observe($('#pstory'));
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.25, (now - prev) / 1000);
  prev = now;
  if (!seen) return;
  p = still ? target : lerp(p, target, 1 - Math.exp(-dt * 7));
  if (Math.abs(p - target) < .0005) p = target;
  draw(p);
  renderer.render(scene, cam);
}
requestAnimationFrame(frame);
})();
