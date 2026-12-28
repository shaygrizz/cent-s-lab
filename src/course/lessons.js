let activeLesson = 0,
  returnLesson = null,
  lessonTasks = [];
const modules = [
  "Числа и вычисления",
  "Алгебра и системы",
  "Функции и графики",
  "Геометрия и тригонометрия",
  "Вероятность и статистика",
  "Дополнительно · математический анализ",
];
const numberOf = (i) => String(i + 1).padStart(2, "0");
const solvedLesson = (i) => state["question" + i] && state["example" + i];
function courseHome() {
  const total = COURSE.filter((_, i) => solvedLesson(i)).length;
  const next = COURSE.findIndex((_, i) => !solvedLesson(i));
  app.innerHTML =
    '<div class="courseIntro"><div><div class="label">Математика / CEnT-S</div><h1 class="metal">От дробей до интегралов</h1><p>34 урока в шести разделах. На каждом шаге изучай модель, разбирай примеры и проверяй себя. Два верных ответа отмечают урок пройденным.</p>' +
    flex(
      B(
        next < 0
          ? "Начать повторение"
          : (!total ? "Начать · " : "Продолжить · ") + numberOf(next),
        "lesson(" + Math.max(0, next) + ")",
        "primary",
      ) + B("Банк задач", "filterBy(0)"),
    ) +
    '</div><div class="counter"><strong>' +
    total +
    "</strong> / 34" +
    bar(total, 34) +
    "<small>Пройдено уроков</small></div></div>" +
    packPanel() +
    modules
      .map(
        (name, m) =>
          '<h2 class="section"><span class="num">0' +
          (m + 1) +
          "</span> " +
          name +
          '</h2><div class="courseGrid">' +
          COURSE.map((l, i) =>
            l.section === m
              ? B(
                  '<span class="num">' +
                    numberOf(i) +
                    "</span><b>" +
                    l.title +
                    "</b><span>" +
                    (solvedLesson(i) ? "✓" : "→") +
                    "</span>",
                  "lesson(" + i + ")",
                  "unit",
                )
              : "",
          ).join("") +
          "</div>",
      )
      .join("");
}
function lesson(i) {
  if (!COURSE[i]) return;
  clean();
  session = null;
  returnLesson = null;
  activeLesson = i;
  page = 6;
  header();
  const l = COURSE[i],
    c = l.control;
  lessonTasks = DB.filter(
    (z) => z.s === 0 && (z.t === l.topic || l.ids.includes(z.id)),
  ).sort(
    (a, b) =>
      Number(a.k < 0) - Number(b.k < 0) ||
      Number(b.src === 3) - Number(a.src === 3),
  );
  app.innerHTML =
    '<article class="lesson">' +
    row(
      B("← Все уроки", "go(6)", "plain"),
      "<small>Урок " + numberOf(i) + " из 34</small>",
    ) +
    bar(i + 1, 34) +
    '<div class="label section">' +
    modules[l.section] +
    '</div><h1 class="metal">' +
    l.title +
    "</h1>" +
    '<div class="jumpLinks">' +
    ["Теория", "Модель", "Примеры", "Практика"]
      .map((x, k) => B(x, "toBlock(" + k + ")", "tiny"))
      .join("") +
    "</div>" +
    '<section id="part0"><h2>Как это работает</h2>' +
    l.theory.map((x) => "<p>" + esc(x) + "</p>").join("") +
    '<div class="equation">' +
    esc(l.formula) +
    "</div><div class=terms>" +
    esc(l.terms) +
    "</div></section>" +
    '<section id="part1"><div class="demo"><div class="scene" id="model"></div><div class="settings"><span class="label">Three.js · эксперимент</span><p>' +
    l.guide +
    '</p><div id="caption" aria-live="polite"></div><label>' +
    row(c.label, '<output id="value"></output>') +
    '<input id="slider" type="range" oninput="renderDiagram()" min="' +
    c.min +
    '" max="' +
    c.max +
    '" value="' +
    c.value +
    '"></label>' +
    B("Сбросить", "resetDiagram()", "tiny") +
    "</div></div></section>" +
    '<section id="part2"><h2>Два примера по шагам</h2>' +
    l.examples
      .map(
        ([problem, ...steps], j) =>
          '<div class="worked"><div class="num">ПРИМЕР 0' +
          (j + 1) +
          "</div><h3>" +
          esc(problem) +
          "</h3><ol>" +
          steps.map((x) => "<li>" + esc(x) + "</li>").join("") +
          "</ol></div>",
      )
      .join("") +
    "</section>" +
    '<section id="part3"><h2>Проверь себя</h2><div class="worked"><p>' +
    esc(l.check.question) +
    '</p><form class="flex" onsubmit="answerNumber(event)"><input aria-label="Числовой ответ" placeholder="Твой ответ" id="ans" required autocomplete="off"><button class="primary">Проверить</button></form><div id="numeric" aria-live="polite"></div></div>' +
    '<div class="worked"><div class="label">В формате экзамена</div><p lang="en">' +
    esc(l.test.q) +
    '</p><div class="stack">' +
    l.test.a
      .map((a, k) =>
        B(
          "<strong>" + letters[k] + "</strong>" + esc(a),
          "checkEnglish(" + k + ")",
        ),
      )
      .join("") +
    '</div><div id="english" aria-live="polite"></div></div><div id="passed"></div>' +
    "<h2>Практика по теме</h2>" +
    practiceButtons() +
    packPanel() +
    "</section>" +
    row(
      i ? B("← Предыдущий", "lesson(" + (i - 1) + ")") : "",
      i < 33
        ? B("Следующий урок →", "lesson(" + (i + 1) + ")", "primary")
        : B("К программе", "go(6)", "primary"),
    ) +
    "</article>";
  renderDiagram();
  showPassed();
}
function practiceButtons() {
  if (!lessonTasks.length)
    return "<p>Для дополнительных задач подключи материалы. Проверка по двум заданиям выше доступна без файла.</p>";
  const counts = [0, 1, 2, 3, 4].map(
    (s) => lessonTasks.filter((z) => z.src === s).length,
  );
  return (
    "<p>" +
    counts
      .map((n, s) => (n ? srcs[s] + " · " + n : ""))
      .filter(Boolean)
      .join(" &nbsp; / &nbsp; ") +
    "</p>" +
    flex(
      B("Пройти все · " + lessonTasks.length, "fromLesson(-1)", "primary") +
        B("Выбрать задание", "toggleTasks()"),
    ) +
    '<div hidden id="choices">' +
    lessonTasks
      .map((z, n) =>
        B(
          '<span class="num">' +
            idname(z) +
            "</span><div>" +
            esc(z.t) +
            "<small>" +
            esc(z.q.split(" A)")[0]) +
            "</small></div><em>" +
            (done(z) ? "✓" : "→") +
            "</em>",
          "fromLesson(" + n + ")",
          "item",
        ),
      )
      .join("") +
    "</div>"
  );
}
function toggleTasks() {
  let list = $("#choices");
  list.hidden = !list.hidden;
}
function fromLesson(n) {
  returnLesson = activeLesson;
  start(n < 0 ? lessonTasks : [lessonTasks[n]]);
}
function backToLesson() {
  lesson(returnLesson);
  toBlock(3);
}
function toBlock(n) {
  $("#part" + n).scrollIntoView({ block: "start" });
}
function resetDiagram() {
  $("#slider").value = COURSE[activeLesson].control.value;
  renderDiagram();
}
function renderDiagram() {
  stop?.();
  let v = Number($("#slider").value);
  $("#value").textContent = activeLesson === 14 && v === 0 ? "0,25" : v;
  let [caption, dispose] = illustrate($("#model"), activeLesson, v);
  stop = dispose;
  $("#caption").textContent = caption;
}
function showPassed() {
  $("#passed").innerHTML = solvedLesson(activeLesson)
    ? '<div class="note">✓ Обе проверки пройдены. Прогресс сохранён.</div>'
    : "<p>Пройдено проверок " +
      (Number(!!state["question" + activeLesson]) +
        Number(!!state["example" + activeLesson])) +
      " из 2</p>";
}
function answerNumber(e) {
  e.preventDefault();
  const l = COURSE[activeLesson].check,
    s = $("#ans").value.trim().replace(",", ".").replace("−", "-"),
    parts = s.split("/");
  let valid =
      parts.length <= 2 &&
      parts.every((x) => /^[-+]?(?:\d+\.?\d*|\.\d+)$/.test(x)),
    n = Number(parts[0]) / (parts.length > 1 ? Number(parts[1]) : 1),
    right = valid && Math.abs(n - l.answer) < 1e-7;
  $("#numeric").innerHTML =
    '<div class="note">' +
    (right ? "Верно. " + esc(l.hint) : "Попробуй ещё раз. " + esc(l.hint)) +
    "</div>";
  if (right) {
    state["question" + activeLesson] = 1;
    save();
    showPassed();
  }
}
function checkEnglish(k) {
  let test = COURSE[activeLesson].test,
    right = k === test.k;
  document
    .querySelectorAll(".worked .stack button")
    .forEach((b, j) => (b.className = j === k ? (right ? "good" : "bad") : ""));
  $("#english").innerHTML =
    '<div class="note">' +
    (right ? "Верно. " : "Проверь вычисления. ") +
    esc(test.x) +
    "</div>";
  if (right) {
    state["example" + activeLesson] = 1;
    save();
    showPassed();
  }
}
