import { Vector3, OrthographicCamera, Group } from "three";
import "./lab.js";

// Coordinates in the flat lessons share one orthographic camera. Solid figures
// use the rotatable perspective renderer in lab.js.
window.illustrate = function (target, i, v) {
  const sky = "#8babbc",
    teal = "#50efdb",
    gold = "#ffc276",
    white = "#e4f1f7",
    pi = Math.PI;
  const fmt = (x) => Number(x.toFixed(3)),
    sq = (x) => x * x;
  if ([13, 14, 22, 24, 25].includes(i)) {
    const [kind, a, b, caption] = {
      13: [7, 4 * v, 2, "y = " + v + "x + 1"],
      14: [5, v || 0.25, 0, "y = " + (v || 0.25) + "x²"],
      22: [
        4,
        v,
        0,
        "sin α = " +
          fmt(Math.sin((v * pi) / 180)) +
          "  ·  cos α = " +
          fmt(Math.cos((v * pi) / 180)),
      ],
      24: [6, v, 0, "d = " + fmt(v * Math.sqrt(3)) + "  ·  S = " + 6 * v * v],
      25: [2, v, 4, "h = 4  ·  V = " + 4 * v * v + "π"],
    }[i];
    return [caption, window.model(target, kind, a, b)];
  }
  const camera = new OrthographicCamera(-6, 6, 4, -4, 0.1, 100),
    scene = new Group();
  camera.position.z = 12;
  camera.updateMatrixWorld();
  const project = ([x, y, z = 0]) => {
    const p = new Vector3(x, y, z)
      .applyMatrix4(scene.matrixWorld)
      .project(camera);
    return [(p.x + 1) * 300, (1 - p.y) * 200];
  };
  let svg = "",
    caption = "";
  function path(arr, c = teal, width = 3, fill = "none") {
    svg +=
      '<polyline points="' +
      arr.map((p) => project(p).join(",")).join(" ") +
      '" stroke="' +
      c +
      '" stroke-width="' +
      width +
      '" stroke-linejoin="round" fill="' +
      fill +
      '"/>';
  }
  function dot(p, c = gold, r = 6) {
    let [x, y] = project(p);
    svg +=
      '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>';
  }
  function label(p, text, c = white) {
    let [x, y] = project(p);
    svg +=
      '<text x="' +
      x +
      '" y="' +
      y +
      '" fill="' +
      c +
      '" font-family="Segoe UI, sans-serif" font-size="21" text-anchor="middle">' +
      text +
      "</text>";
  }
  const ring = (r, angle = 2 * pi) =>
    Array.from({ length: 121 }, (_, j) => [
      r * Math.cos((angle * j) / 120),
      r * Math.sin((angle * j) / 120),
    ]);
  const rect = (x, y, w, h, c) =>
    path(
      [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
        [x, y],
      ],
      c,
      1,
      c + "55",
    );
  function axis() {
    path(
      [
        [-5.4, 0],
        [5.4, 0],
      ],
      sky,
      2,
    );
    for (let j = -5; j <= 5; j++) {
      path(
        [
          [j, -0.12],
          [j, 0.12],
        ],
        sky,
        2,
      );
      label([j, -0.63], j, sky);
    }
  }
  function grid() {
    for (let j = -5; j <= 5; j++) {
      path(
        [
          [j, -3.7],
          [j, 3.7],
        ],
        "#233941",
        1,
      );
      path(
        [
          [-5.3, j],
          [5.3, j],
        ],
        "#233941",
        1,
      );
    }
    axis();
    path(
      [
        [0, -3.7],
        [0, 3.7],
      ],
      sky,
      2,
    );
    label([0.28, 3.3], "y");
    label([5.65, -0.2], "x");
  }
  function plot(f, c = teal, start = -5.3, end = 5.3) {
    path(
      Array.from({ length: 181 }, (_, j) => {
        let x = start + ((end - start) * j) / 180;
        return [x, f(x)];
      }),
      c,
    );
  }
  function bars(arr, scale) {
    let x = -arr.length / 2;
    arr.forEach((y, j) => {
      rect(x + j, -2.8, 0.77, y * scale, j === arr.length - 1 ? gold : teal);
      label([x + j + 0.38, -2.28 + y * scale], y);
    });
  }
  switch (i) {
    case 0:
    case 1: {
      let d = i ? 10 : 12;
      for (let j = 0; j < d; j++)
        rect(
          -5 + (10 * j) / d,
          -0.7,
          10 / d - 0.06,
          1.4,
          j < v ? teal : "#35494e",
        );
      path(
        [
          [0, -1.1],
          [0, 1.1],
        ],
        gold,
      );
      label([0, 1.6], "1/2", gold);
      caption =
        v +
        "/" +
        d +
        " = " +
        fmt(v / d) +
        (v * 2 === d ? " = " : v * 2 < d ? " < " : " > ") +
        "1/2";
      break;
    }
    case 2:
      for (let j = 0; j < 35; j++)
        dot(
          [((j % 7) - 3) * 1.1, (2 - Math.floor(j / 7)) * 1.1],
          j >= v ? "#253438" : j < 7 * Math.floor(v / 7) ? teal : gold,
          16,
        );
      caption = v + " = 7 × " + Math.floor(v / 7) + " + " + (v % 7);
      break;
    case 3:
      for (let j = 0; j < 100; j++)
        rect(
          ((j % 10) - 5) * 0.63,
          (4 - Math.floor(j / 10)) * 0.63,
          0.54,
          0.54,
          j < v ? teal : "#223841",
        );
      caption = v + "% = " + v / 100;
      break;
    case 4:
    case 16:
      grid();
      plot((x) => 2 ** x / 5);
      dot([v, 2 ** v / 5]);
      label([-3, 2.65], "y = 2ˣ");
      caption = "2^(" + v + ") = " + 2 ** v + " · по вертикали шаг 5";
      break;
    case 5:
    case 20: {
      let w = v + 2;
      rect(-w / 2, -1.5, 2, 3, teal);
      rect(2 - w / 2, -1.5, v, 3, gold);
      label([1 - w / 2, 0], "2");
      label([1, 0], v);
      label([-w / 2 - 0.4, 0], "3");
      caption =
        i === 5
          ? "3 × (2 + " + v + ") = " + 3 * w
          : "S = " + 3 * w + "  ·  P = " + 2 * (w + 3);
      break;
    }
    case 6:
    case 7:
    case 9:
    case 10:
    case 12: {
      grid();
      let c = i === 7 ? v : i === 10 ? -v : -4;
      plot((x) => (x * x + c) / 2);
      if (i === 12) {
        path(
          [
            [-5, v / 2],
            [5, v / 2],
          ],
          gold,
        );
        c -= v;
      }
      if (c <= 0) {
        let r = Math.sqrt(-c),
          y = i === 12 ? v / 2 : 0;
        dot([-r, y]);
        dot([r, y]);
        if (i === 9 || i === 10)
          path(
            [
              [-r, 0],
              [r, 0],
            ],
            gold,
            5,
          );
      }
      if (i === 6 || i === 9) {
        dot([v, (v * v - 4) / 2], white);
        caption =
          "x = " +
          v +
          "  ·  x² − 4 = " +
          (v * v - 4) +
          (i === 9 ? (v * v < 4 ? " < 0" : " ≥ 0") : "");
      } else
        caption =
          (i === 12
            ? "x² − 4 = " + v
            : "x² " + (c < 0 ? "− " : "+ ") + Math.abs(c) + " = 0") +
          " · корней " +
          (c < 0 ? 2 : c === 0 ? 1 : 0);
      label([-3.8, 3], "Шаг y = 2", sky);
      break;
    }
    case 8:
      axis();
      path(
        [
          [1, 1],
          [v, 1],
        ],
        teal,
        6,
      );
      dot([1, 0]);
      dot([v, 0], teal);
      caption = "∣" + v + " − 1∣ = " + Math.abs(v - 1);
      break;
    case 11:
      grid();
      plot((x) => x + 1);
      plot((x) => v * x - 1, gold);
      if (v !== 1) {
        let x = 2 / (v - 1);
        dot([x, x + 1], white);
        caption = "Пересечение (" + fmt(x) + "; " + fmt(x + 1) + ")";
      } else caption = "y = x + 1 и y = x − 1 параллельны";
      break;
    case 15:
      label([0, 2.5], "f(x) = x²     g(x) = x + 1");
      label([0, 0.85], v + "   →   " + (v + 1) + "   →   " + sq(v + 1), teal);
      label([0, -0.85], v + "   →   " + v * v + "   →   " + (v * v + 1), gold);
      caption = "f(g(x)) = " + sq(v + 1) + "  ·  g(f(x)) = " + (v * v + 1);
      break;
    case 17:
      grid();
      plot((x) => Math.log2(x * 2), teal, 0.05, 5);
      dot([v / 2, Math.log2(v)]);
      label([-3, 2.6], "Шаг x = 2");
      caption = "log₂ " + v + " ≈ " + fmt(Math.log2(v));
      break;
    case 18:
      for (let j = 1; j <= v; j++) {
        let x = (j - 3.5) * 1.5;
        dot([x, -2.8 + j * 0.17], teal, 8);
        dot([x, -2.8 + 2 ** (j - 1) * 0.17], gold, 5);
        label([x, -3.4], j);
      }
      caption =
        "При n = " + v + " получим n = " + v + " и 2ⁿ⁻¹ = " + 2 ** (v - 1);
      break;
    case 19:
      path(
        [
          [-3, -2],
          [-3 + v, -2],
          [-3, 2],
          [-3, -2],
        ],
        teal,
        3,
        "#123635",
      );
      label([-3.5, 0], 4);
      label([-3 + v / 2, -2.6], v);
      label([-2.35 + v / 2, 0.32], fmt(Math.hypot(4, v)), gold);
      caption = "c = √(16 + " + v * v + ") ≈ " + fmt(Math.hypot(4, v));
      break;
    case 21:
      path(ring(3), teal, 2, "#104443");
      path(ring(1.5), teal, 2, "#071114");
      dot([v, 0]);
      caption =
        "r² = " +
        v * v +
        " · " +
        (v >= 1.5 && v <= 3 ? "в кольце" : "вне кольца") +
        " (1,5 ≤ r ≤ 3)";
      break;
    case 23: {
      let a = (v * pi) / 180,
        r = ring(3, a);
      path(ring(3), sky, 2);
      path([[0, 0], r[0], r.at(-1), [0, 0]], gold, 2, "#593921");
      path([...r, r[0]], teal, 2, "#145d5a");
      caption = "r = 3 · площадь сегмента ≈ " + fmt(4.5 * (a - Math.sin(a)));
      break;
    }
    case 26: {
      let pts = Array.from({ length: v }, (_, j) => [
        3 * Math.cos((j * pi * 2) / v),
        3 * Math.sin((j * pi * 2) / v),
      ]);
      pts.forEach((p, j) =>
        pts.slice(j + 1).forEach((q) => path([p, q], teal, 2)),
      );
      pts.forEach((p) => dot(p));
      caption = "C(" + v + ", 2) = " + (v * (v - 1)) / 2;
      break;
    }
    case 27: {
      let n = 0;
      for (let x = 1; x <= 6; x++)
        for (let y = 1; y <= 6; y++) {
          let yes = x + y === v;
          if (yes) n++;
          rect(x - 4, 3 - y, 0.93, 0.93, yes ? teal : "#28404b");
          label([x - 3.55, 3.33 - y], x + y, yes ? white : sky);
        }
      caption = "Сумма " + v + " · вероятность " + n + "/36";
      break;
    }
    case 28:
      for (let j = 0; j < 10; j++) {
        dot([j - 4.5, 1], j < v ? "#ff8585" : sky, 16);
        if (j) dot([j - 4.5, -1], j < v ? "#ff8585" : sky, 16);
      }
      caption =
        "P первого = " +
        v +
        "/10  ·  P следующего после красного = " +
        (v - 1) +
        "/9";
      break;
    case 29:
    case 30: {
      let arr = [2, 3, 3, 7, v],
        avg = (15 + v) / 5,
        median = arr.slice().sort((a, b) => a - b)[2];
      bars(arr, 0.44);
      let y = -2.8 + 0.44 * avg;
      path(
        [
          [-3.5, y],
          [3.5, y],
        ],
        gold,
        2,
      );
      label([4, y], "μ", gold);
      caption =
        "Среднее " +
        fmt(avg) +
        (i === 29
          ? " · дисперсия " + fmt(arr.reduce((s, x) => s + sq(x - avg), 0) / 5)
          : " · медиана " +
            median +
            " · мода " +
            (v === 2 ? "2 и 3" : v === 7 ? "3 и 7" : "3"));
      break;
    }
    case 31:
      grid();
      plot((x) => x + 1);
      dot([1, 2], "#061014", 9);
      if (v) dot([1 + v / 10, 2 + v / 10]);
      caption =
        "(x² − 1)/(x − 1) · " +
        (v
          ? "x = " + fmt(1 + v / 10) + ", y = " + fmt(2 + v / 10)
          : "при x = 1 не определено, предел равен 2");
      break;
    case 32:
      grid();
      plot((x) => (x * x) / 2);
      plot((x) => v * x - (v * v) / 2, gold);
      dot([v, (v * v) / 2]);
      caption = "y = x²/2 · наклон в x = " + v + " равен " + v;
      break;
    case 33: {
      let sum = 0;
      for (let j = 0; j < v; j++) {
        let x = (2 * j) / v;
        rect(-3 + 3 * x, -2.8, 6 / v, 1.4 * x * x, teal);
        sum += (2 * x * x) / v;
      }
      path(
        [
          [-3, -2.8],
          [3, -2.8],
        ],
        sky,
      );
      plot((x) => 1.4 * sq((x + 3) / 3) - 2.8, gold, -3, 3);
      caption = "Сумма ≈ " + fmt(sum) + " · интеграл 8/3 ≈ 2,667";
      break;
    }
  }
  target.innerHTML =
    '<svg viewBox="0 0 600 400" role="img" aria-label="' +
    caption.replaceAll("<", "меньше") +
    '">' +
    svg +
    "</svg>";
  return [caption, () => {}];
};
