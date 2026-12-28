const labs = [
    "Конус",
    "Цилиндр",
    "Шар",
    "Синус и косинус",
    "Парабола",
    "Куб",
    "Прямая",
  ],
  configs = [
    [
      ["Радиус r", 1, 5, 3],
      ["Высота h", 1, 9, 6],
    ],
    [
      ["Радиус r", 1, 5, 3],
      ["Высота h", 1, 9, 6],
    ],
    [["Радиус r", 1, 6, 3]],
    [["Угол α", 0, 360, 45]],
    [
      ["Коэффициент a", -3, 3, 1],
      ["Сдвиг b", -4, 4, 0],
    ],
    [["Ребро a", 1, 10, 6]],
    [
      ["Наклон k", -8, 8, 4],
      ["Сдвиг b", -4, 4, 0],
    ],
  ];
function lab(k = kind) {
  kind = k;
  clean();
  app.innerHTML =
    '<div class="label space">Three.js / Математика</div><h1 class="metal">3D-лаборатория</h1><div class="flex section">' +
    labs
      .map((x, i) => B(x, "lab(" + (i + 1) + ")", i + 1 === k ? "on" : ""))
      .join("") +
    '</div><section class="lab"><div><div class="scene"></div><div class="center muted">' +
    ([4, 5, 7].includes(k)
      ? "Меняй параметры графика"
      : "Перетащи фигуру, чтобы повернуть её") +
    '</div></div><div class="box"><h3>' +
    labs[k - 1] +
    '</h3><div id="formula"></div>' +
    configs[k - 1]
      .map(
        ([t, l, h, v], i) =>
          "<label>" +
          row(t, '<b class="num" id="v' + i + '"></b>') +
          '<input type="range" min="' +
          l +
          '" max="' +
          h +
          '" value="' +
          v +
          '" oninput="redraw()"></label>',
      )
      .join("") +
    '<p id="guide"></p>' +
    B("Задачи по теме →", "related()", "primary") +
    "</div></section>";
  redraw();
}
function inlineModel(z) {
  if (z.s !== 0) return "";
  let m =
    [
      /cone/i,
      /cylinder/i,
      /sphere/i,
      /\\b(sin|cos|tan|radian)/i,
      /parabola|axis of symmetry|maximum value|minimum value/i,
      /cube/i,
      /line |slope/i,
    ].findIndex((re) => re.test(z.q.split(" A)")[0])) + 1;
  if (!m) return "";
  return (
    '<details ontoggle="showModel(this,' +
    m +
    ')"><summary>Модель по теме · ' +
    labs[m - 1] +
    '</summary><p>Измени параметры примера и проследи за формулой.</p><div class="lab"><div class="scene"></div><div><div id="formula"></div>' +
    configs[m - 1]
      .map(
        ([t, l, h, v], i) =>
          "<label>" +
          row(t, '<b class="num" id="v' + i + '"></b>') +
          '<input type="range" min="' +
          l +
          '" max="' +
          h +
          '" value="' +
          v +
          '" oninput="redraw()"></label>',
      )
      .join("") +
    '<p id="guide"></p></div></div></details>'
  );
}
function showModel(el, k) {
  if (!el.isConnected) return;
  kind = k;
  if (el.open) redraw();
  else stop?.();
}
function related() {
  let t = [
    "Стереометрия",
    "Стереометрия",
    "Стереометрия",
    "Тригонометрия",
    "Функции",
    "Стереометрия",
    "Координаты",
  ][kind - 1];
  source = -1;
  subject = 0;
  topic = t;
  query = "";
  status = 0;
  go(1);
}
function redraw() {
  stop?.();
  let [a, b] = [...document.querySelectorAll(".lab input")].map((el, i) => {
      let n = +el.value;
      if (kind === 5 && !i && !n) n = 0.25;
      $("#v" + i).textContent =
        (kind === 7 && !i ? n / 4 : i && [5, 7].includes(kind) ? n / 2 : n) +
        (kind === 4 ? "°" : "");
      return n;
    }),
    f = (x) => Number(x.toFixed(3)),
    pi = Math.PI,
    t = (a * pi) / 180;
  let [eq, help] = [
    [
      "V = πr²h / 3 ≈ " + f((pi * a * a * b) / 3),
      "Конус занимает треть объёма цилиндра с тем же основанием и высотой. Сравни радиусы 2 и 4 при одинаковой высоте. Площадь основания вырастет вчетверо.",
    ],
    [
      "V = πr²h ≈ " + f(pi * a * a * b),
      "Высота показывает, сколько слоёв одинаковой площади πr² помещается в цилиндре. Попробуй удвоить высоту, сохранив радиус.",
    ],
    [
      "V = 4πr³ / 3 ≈ " + f((4 * pi * a ** 3) / 3),
      "Увеличь радиус с 3 до 6. Объём вырастет в 8 раз, а площадь поверхности в 4. Сейчас S = 4πr² ≈ " +
        f(4 * pi * a * a) +
        ".",
    ],
    [
      "sin α = " + f(Math.sin(t)) + "<br>cos α = " + f(Math.cos(t)),
      "На единичной окружности косинус задаёт горизонтальную координату P, синус — вертикальную. Проверь знаки при переходе через 90° и 180°.",
    ],
    [
      "y = " + a + "x² " + (b < 0 ? "− " : "+ ") + Math.abs(b / 2),
      "Вершина V находится в (0, " +
        b / 2 +
        "). Знак a определяет направление ветвей. Чем больше модуль a, тем уже парабола.",
    ],
    [
      "d = a√3 ≈ " + f(a * Math.sqrt(3)),
      "Диагональ грани равна a√2. Примени теорему Пифагора ещё раз с третьим ребром. Получишь d² = 2a² + a². Объём куба равен " +
        a ** 3 +
        ".",
    ],
    [
      "y = " + a / 4 + "x " + (b < 0 ? "− " : "+ ") + Math.abs(b / 2),
      "Точка B показывает пересечение с вертикальной осью. При увеличении x на 1 значение y меняется на " +
        a / 4 +
        ". Отрицательный наклон направляет прямую вниз.",
    ],
  ][kind - 1];
  $("#formula").innerHTML = "<h2>" + eq + "</h2>";
  $("#guide").textContent = help;
  stop = model($(".scene"), kind, a, b);
}
