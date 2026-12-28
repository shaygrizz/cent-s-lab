const $ = (q) => document.querySelector(q),
  app = $("main"),
  uni = $("#uni"),
  names = [
    "Математика",
    "Логика и данные",
    "Физика",
    "Химия",
    "Биология",
    "Чтение",
  ],
  icons = ["ƒx", "A⇒B", "λ", "H₂", "✣", "Aa"],
  srcs = ["Книга", "Пробник 1", "Пробник 2", "Фото", "Lab"],
  navs = [
    "Обучение",
    "Каталог",
    "3D-лаборатория",
    "Пробники",
    "Ошибки",
    "Вузы",
    "Уроки",
  ],
  groups = [
    [0, 1, 2, 3],
    [0, 1, 2],
    [0, 1, 2, 3],
    [0, 1],
  ],
  letters = "ABCDE",
  order = [5, 0, 1, 4, 3, 2],
  counts = [15, 15, 5, 10, 10, 10];
const esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;"),
  B = (t, f, c = "") =>
    '<button class="' + c + '" onclick="' + f + '">' + t + "</button>",
  box = (x) => '<div class="box">' + x + "</div>",
  row = (x, y) => '<div class="row">' + x + y + "</div>",
  flex = (x) => '<div class="flex">' + x + "</div>",
  idname = (z) => srcs[z.src] + " №" + z.id.replace(/^T.-|^[PL]/, ""),
  ok = (z) => state[z.id] === 1,
  err = (z) => state[z.id] === -1,
  done = (z) => ok(z) || state[z.id] === 2,
  calc = (a) => a.filter(done).length,
  bar = (n, t) =>
    '<div class="progress"><div style="width:' +
    (100 * n) / (t || 1) +
    '%"></div></div>',
  shuffle = (a) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },
  sample = (s, n) =>
    shuffle(DB.filter((z) => z.s === s && z.k >= 0))
      .sort((a, b) => Number(done(a)) - Number(done(b)))
      .slice(0, n);
let state = {},
  page = 0,
  subject = -1,
  source = -1,
  topic = "",
  query = "",
  status = 0,
  limit = 30,
  list = [],
  session = null,
  timer,
  stop,
  kind = 1;
try {
  let old = JSON.parse(localStorage.cent27 || "{}");
  state = JSON.parse(localStorage.centBank || "null") || { u: old.u || 0 };
  if (!localStorage.centBank) {
    for (let i of old.ok || []) state["L" + (i + 1)] = 1;
    for (let i of old.err || []) state["L" + (i + 1)] = -1;
  }
} catch {}
uni.selectedIndex = state.u || 0;
const profile = () => groups[uni.selectedIndex],
  save = () => {
    try {
      localStorage.centBank = JSON.stringify(state);
    } catch {
      document.title = "Прогресс не сохранён";
    }
  },
  clean = () => {
    stop?.();
    stop = null;
    scrollTo(0, 0);
  };
function header() {
  $("nav").innerHTML = [0, 6, 1, 2, 3, 4, 5]
    .map((i) =>
      B(
        navs[i] + (i === 4 ? " · " + DB.filter(err).length : ""),
        "go(" + i + ")",
        page === i ? "on" : "",
      ),
    )
    .join("");
}
function go(i) {
  if (session && !confirm("Выйти из занятия? Текущий пробник не сохранится."))
    return false;
  returnLesson = null;
  session = null;
  clearInterval(timer);
  clean();
  page = i;
  header();
  if (i === 6) courseHome();
  if (i === 0) home();
  if (i === 1) catalog();
  if (i === 2) lab();
  if (i === 3) mocks();
  if (i === 4) mistakes();
  if (i === 5) app.innerHTML = info();
  return true;
}
uni.onchange = () => {
  let u = uni.selectedIndex;
  if (!go(0)) {
    uni.selectedIndex = state.u || 0;
    return;
  }
  state.u = u;
  save();
};
function subjects() {
  return (
    '<div class="subjects">' +
    names
      .map((n, i) => {
        let a = DB.filter((z) => z.s === i);
        return B(
          "<i>" +
            icons[i] +
            "</i>" +
            n +
            "<small>" +
            calc(a) +
            " / " +
            a.length +
            "</small>",
          i === 0 && page === 0 ? "go(6)" : "filterBy(" + i + ")",
          page === 1 && subject === i ? "on" : "",
        );
      })
      .join("") +
    "</div>"
  );
}
function home() {
  let a = DB.filter((z) => profile().includes(z.s)),
    n = calc(a);
  app.innerHTML =
    '<section class="hero"><div><div class="label">CEnT-S &nbsp; / &nbsp; 2027 · 2028</div><h1>Подготовка<br>к CEnT-S</h1><p>34 урока математики с нуля. Разберись в теории на интерактивных моделях, затем решай задания на английском.</p>' +
    flex(
      B("Курс математики →", "go(6)", "primary") +
        B("Тренировка · 10 задач", "start([...sample(0,5),...sample(1,5)])"),
    ) +
    '</div><div class="figure"><div class="scene"></div><small>↔ Вращай мышью</small></div></section>' +
    subjects() +
    row(
      '<h2 class="metal section">Мой план</h2>',
      "<small>" +
        uni.options[uni.selectedIndex].text +
        " · пройдено " +
        n +
        " из " +
        a.length +
        "</small>",
    ) +
    '<div class="grid">' +
    profile()
      .map((s) => {
        let b = a.filter((z) => z.s === s);
        return B(
          '<span class="num">0' +
            (s + 1) +
            " &nbsp; / &nbsp; " +
            new Set(b.map((z) => z.t)).size +
            " тем</span><h3>" +
            names[s] +
            "</h3>" +
            bar(calc(b), b.length) +
            row("<small>" + calc(b) + " из " + b.length + "</small>", "↗"),
          "filterBy(" + s + ")",
        );
      })
      .join("") +
    B(
      '<div class="label">Three.js</div><h3>Математика в 3D</h3><p>Меняй параметры фигур и графиков</p>',
      "go(2)",
    ) +
    '</div><p class="space">В каталоге ' +
    DB.length +
    " заданий. Прогресс хранится в этом браузере.</p>";
  app.insertAdjacentHTML("beforeend", packPanel());
  stop = model($(".scene"));
}
