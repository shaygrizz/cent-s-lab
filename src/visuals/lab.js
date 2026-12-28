import {
  Vector3,
  PerspectiveCamera,
  Group,
  TorusKnotGeometry,
  BoxGeometry,
  BufferGeometry,
  Mesh,
  SphereGeometry,
  MeshBasicMaterial,
  EdgesGeometry,
} from "three";
window.model = (el, kind = 0, a = 3, b = 5) => {
  const cv = document.createElement("canvas"),
    ctx = cv.getContext("2d"),
    root = new Group(),
    cam = new PerspectiveCamera(34, 1, 0.1, 100),
    pi = Math.PI,
    pt = (x, y, z = 0) => new Vector3(x, y, z),
    cyan = "#55f8e3",
    cold = "#88b2c5",
    snow = "#ecffff",
    gold = "#ffce82",
    lines = [],
    dots = [],
    faces = [];
  el.replaceChildren(cv);
  cam.position.z = kind ? 13 : 10;
  cam.updateMatrixWorld();
  let line = (arr, col = cyan, w = 1, alpha = 1) =>
      lines.push({ arr, col, w, alpha }),
    dot = (p, txt = "", col = snow) => dots.push({ p, txt, col }),
    curve = (fn, n = 90) => Array.from({ length: n + 1 }, (_, i) => fn(i / n)),
    ring = (r, h = 0) =>
      curve((t) => pt(r * Math.cos(2 * pi * t), h, r * Math.sin(2 * pi * t)));
  function grid() {
    for (let i = -3; i <= 3; i++) {
      line([pt(-3, i), pt(3, i)], cold, 1, i ? 0.18 : 0.9);
      line([pt(i, -3), pt(i, 3)], cold, 1, i ? 0.18 : 0.9);
    }
    dot(pt(3, 0), "x");
    dot(pt(0, 3), "y");
  }
  if (!kind) {
    let geom = new TorusKnotGeometry(1.59, 0.54, 200, 28, 2, 3),
      pos = geom.attributes.position;
    const at = (i, j) => new Vector3().fromBufferAttribute(pos, i * 29 + j);
    for (let i = 0; i < 200; i++)
      for (let j = 0; j < 28; j++) {
        let quad = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
        faces.push({ quad, i, j });
      }
    root.rotation.set(-0.33, 0.12, -0.3);
  } else if (kind <= 3) {
    let r = a * 0.5,
      h = b * 0.5;
    root.rotation.set(0.34, -0.5, 0);
    if (kind === 3) {
      for (let j = 0; j < 16; j++) {
        let t = (pi * j) / 16;
        line(
          curve((x) =>
            pt(
              r * Math.cos(x * 2 * pi) * Math.cos(t),
              r * Math.sin(x * 2 * pi),
              r * Math.cos(x * 2 * pi) * Math.sin(t),
            ),
          ),
          cold,
          1,
          0.55,
        );
      }
      for (let j = -7; j < 8; j++)
        line(
          ring(r * Math.cos((j * pi) / 16), r * Math.sin((j * pi) / 16)),
          cyan,
          j ? 1 : 2,
          0.72,
        );
      line([pt(0, 0), pt(r, 0)], gold, 3);
      dot(pt(r, 0), "r", gold);
    } else {
      for (let j = 0; j <= 12; j++)
        line(
          ring(kind === 1 ? r * (1 - j / 12) : r, h * (j / 12 - 0.5)),
          cyan,
          j % 12 ? 1 : 2,
          j % 12 ? 0.45 : 1,
        );
      for (let j = 0; j < 20; j++) {
        let t = (j * pi) / 10,
          x = r * Math.cos(t),
          z = r * Math.sin(t);
        line(
          [pt(x, -h / 2, z), kind === 1 ? pt(0, h / 2) : pt(x, h / 2, z)],
          cold,
          1,
          0.75,
        );
      }
      line([pt(0, -h / 2), pt(0, h / 2)], snow, 2);
      line([pt(0, -h / 2), pt(r, -h / 2)], gold, 3);
      dot(pt(r, -h / 2), "r", gold);
      dot(pt(0, 0), "h");
    }
  } else if (kind === 4) {
    grid();
    let t = (a * pi) / 180,
      x = 2.45 * Math.cos(t),
      y = 2.45 * Math.sin(t);
    line(
      curve((f) =>
        pt(2.45 * Math.cos(2 * pi * f), 2.45 * Math.sin(2 * pi * f)),
      ),
      cyan,
      2,
    );
    line([pt(0, 0), pt(x, y)], snow, 2);
    line([pt(0, 0), pt(x, 0)], gold, 4);
    line([pt(x, 0), pt(x, y)], cyan, 4);
    dot(pt(x, y), "P");
  } else if (kind === 5) {
    grid();
    let h = b / 2;
    let w = Math.min(3, Math.sqrt((3 - Math.sign(a) * h) / Math.abs(a)));
    line(
      curve((t) => {
        let x = (2 * t - 1) * w;
        return pt(x, a * x * x + h);
      }),
      cyan,
      3,
    );
    dot(pt(0, h), "V", gold);
  } else if (kind === 6) {
    root.rotation.set(0.45, -0.6, 0);
    let r = a * 0.36,
      g = new EdgesGeometry(new BoxGeometry(r, r, r)).attributes.position;
    for (let j = 0; j < g.count; j += 2)
      line(
        [
          new Vector3().fromBufferAttribute(g, j),
          new Vector3().fromBufferAttribute(g, j + 1),
        ],
        cyan,
        2,
      );
    let p = pt(r / 2, r / 2, r / 2);
    line([p.clone().negate(), p], gold, 3);
    dot(p, "d", gold);
  } else {
    grid();
    line(
      curve((t) => pt(6 * t - 3, ((6 * t - 3) * a) / 4 + b / 2)).filter(
        (p) => Math.abs(p.y) <= 3,
      ),
      cyan,
      3,
    );
    dot(pt(0, b / 2), "B", gold);
  }
  let w,
    h,
    drag,
    alive = true;
  function draw() {
    root.updateMatrixWorld();
    let project = (p) => {
      let q = p.clone().applyMatrix4(root.matrixWorld).project(cam);
      return [((q.x + 1) * w) / 2, ((1 - q.y) * h) / 2, q.z];
    };
    ctx.clearRect(0, 0, w, h);
    if (!kind) {
      let polys = faces
        .map(({ quad, i, j }) => {
          let ps = quad.map(project);
          return { ps, z: ps.reduce((n, p) => n + p[2], 0), i, j };
        })
        .sort((a, b) => b.z - a.z);
      for (let { ps, i, j } of polys) {
        let [p, q, r] = ps,
          light = Math.max(
            0.16,
            Math.min(
              1,
              (Math.abs(
                (q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1]),
              ) *
                300) /
                (h * h),
            ),
          );
        ctx.beginPath();
        ps.forEach(([x, y]) => ctx.lineTo(x, y));
        ctx.closePath();
        ctx.fillStyle =
          "rgb(3," + (16 + light * 43) + "," + (20 + light * 52) + ")";
        ctx.fill();
        ctx.strokeStyle = "rgba(104,244,235," + (0.16 + light * 0.55) + ")";
        ctx.lineWidth = 0.52;
        ctx.stroke();
        if (i % 6 === 0 && j % 4 === 0) {
          ctx.fillStyle = snow;
          ctx.fillRect(p[0], p[1], 1.5, 1.5);
        }
      }
    }
    for (let { arr, col, w, alpha } of lines) {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      arr.forEach((p) => {
        let [x, y] = project(p);
        ctx.lineTo(x, y);
      });
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (let { p, txt, col } of dots) {
      let [x, y] = project(p);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, 2 * pi);
      ctx.fill();
      ctx.font = "italic 18px Georgia";
      ctx.fillText(txt, x + 8, y - 7);
    }
  }
  let observer = new ResizeObserver(() => {
    w = el.clientWidth;
    h = el.clientHeight;
    if (!w || !h) return;
    let d = Math.min(devicePixelRatio, 2);
    cv.width = w * d;
    cv.height = h * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    cam.aspect = w / h;
    cam.zoom = Math.min(1, w / h);
    cam.updateProjectionMatrix();
    draw();
  });
  observer.observe(el);
  if (!kind || kind < 4 || kind === 6) {
    cv.style.touchAction = "none";
    cv.style.cursor = "grab";
    cv.onpointerdown = (e) => {
      cv.setPointerCapture(e.pointerId);
      drag = [e.clientX, e.clientY];
    };
    cv.onpointermove = (e) => {
      if (!drag) return;
      root.rotation.y += (e.clientX - drag[0]) * 0.012;
      root.rotation.x += (e.clientY - drag[1]) * 0.012;
      drag = [e.clientX, e.clientY];
      draw();
    };
    cv.onpointerup = cv.onpointercancel = () => (drag = null);
  }
  return () => {
    alive = false;
    observer.disconnect();
  };
};
