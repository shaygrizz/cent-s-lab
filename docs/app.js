// shell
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

;
// content/admissions
function info() {
  return (
    '<div class="quiz links"><h1>Поступление в Италию</h1><p>2027/28 · Non-EU за пределами Италии · нужна виза</p>' +
    box(
      '<h3>Sapienza · Applied Computer Science and Artificial Intelligence</h3><p>Математика + логика и данные + физика. Для MoveIN сумма сырых баллов ≥ 0. Это минимум предварительного отбора. Затем подай заявку в Infostud по отдельному конкурсу.</p><p>Не менее 12 лет обучения, GPA от 80/100, английский B2 с возможными исключениями. Загрузи оригинальный PDF с результатом до отправки заявки. Используй один email на всех этапах. Срок MoveIN для визы — 30 апреля 2027.</p><a target="_blank" href="https://www.uniroma1.it/sites/default/files/field_file_allegati/admission_requirements_movein_2027-2028_0.pdf">Требования MoveIN ↗</a>',
    ) +
    "<br>" +
    box(
      '<h3>Trento · Computer Science</h3><p>35 мест. Математика, логика и данные, химия, физика. Приложение к конкурсу указывает 45 вопросов и не описывает новую секцию Reading. Её вклад стоит уточнить у вуза. Порог — 40% от максимального нормализованного результата среди заявок. Дальше действует рейтинг.</p><p>Тест с 1 января 2026 по 31 марта 2027. Заявка с 14 января по 2 апреля 2027, приложи лучший результат и документы об образовании. Диплом до 31 июля 2027, 18 лет к 30 сентября. Для образования короче 12 лет см. примечание 2. Английский B2 можно подтвердить эквивалентным тестом до конца первого курса.</p><a target="_blank" href="https://corsi.unitn.it/sites/cds/files/2026-12/admission-call-non-eu-disi-27-28-eng.pdf">Конкурс UniTrento ↗</a>',
    ) +
    "<br>" +
    box(
      '<h3>Ca’ Foscari · Computer Science</h3><p>Англоязычный профиль Data Science. В плане только математика и логика с анализом данных. Пройди тест до подачи заявки. Возможен устный этап. Английский B2. На странице программы пока прикреплён конкурс 2026/27, проверь обновление перед подачей.</p><a target="_blank" href="https://apply.unive.it/courses/course/652-bsc-computer-science---data-science-curriculum">Страница программы ↗</a>',
    ) +
    "<p>Прогресс хранится в этом браузере. Материалы из личного файла доступны только в этом браузере.</p></div>"
  );
}

const theory = [
  "При изменении на p% умножай исходную величину на 1 ± p/100. Например, после скидки 30% от 200 останется 140. В уравнениях сначала найди допустимые значения. При выборе без возвращения пересчитывай и числитель, и знаменатель.",
  "В условии A ⇒ B ищи нарушение A и не B. Если дождь всегда оставляет мокрый асфальт, по сухой дороге можно исключить дождь. Обратное неверно. В задачах на данные сначала определи, какую группу принимаешь за 100%.",
  "Сначала переведи данные в СИ. При постоянном ускорении путь равен времени, умноженному на среднюю скорость. Для сил выбери положительное направление и сложи проекции. Для цепей пользуйся I = U/R.",
  "Переводи массу в моли по n = m/M. Коэффициенты реакции задают отношения молей. Чтобы найти ограничивающий реагент, раздели количество каждого реагента на его коэффициент и выбери меньшее значение.",
  "Связывай структуру с функцией. ДНК хранит информацию, мРНК переносит её, рибосома собирает белок. В двойной цепи доли A и T равны, как и доли G и C.",
  "Сначала найди тему и вывод автора. Для вопросов о деталях вернись к нужному предложению. Слова may и suggests выражают осторожность. Ответ с always требует более сильных доказательств.",
];

;
// practice/catalog
function filterBy(s, src = -1) {
  subject = s;
  source = src;
  topic = query = "";
  status = 0;
  limit = 30;
  go(1);
}
function options(a, v, first) {
  return (
    '<option value="-1">' +
    first +
    "</option>" +
    a
      .map(
        (x, i) =>
          '<option value="' +
          i +
          '" ' +
          (v == i ? "selected" : "") +
          ">" +
          x +
          "</option>",
      )
      .join("")
  );
}
function catalog() {
  app.innerHTML =
    row(
      '<h1 class="metal section">Каталог заданий</h1>',
      B("Сбросить фильтры", "filterBy(-1)", "plain"),
    ) +
    subjects() +
    (subject === 0 ? B("Уроки с нуля →", "go(6)", "space") : "") +
    packPanel() +
    (subject >= 0
      ? "<details><summary>Краткая теория · " +
        names[subject] +
        "</summary><p>" +
        theory[subject] +
        "</p>" +
        (subject === 0 ? B("Визуальные объяснения →", "go(2)") : "") +
        "</details>"
      : "") +
    '<div class="filters"><input type="search" placeholder="Номер, тема или текст" value="' +
    esc(query) +
    '" oninput="query=this.value;results()" aria-label="Поиск"><select aria-label="Источник" onchange="source=+this.value;topic=\'\';catalog()">' +
    options(srcs, source, "Все источники") +
    '</select><select aria-label="Тема" id="topic" onchange="topic=this.value;results()"></select><select aria-label="Прогресс" onchange="status=+this.value;results()">' +
    [
      "Все статусы",
      "Новые",
      "Решено",
      "Ошибки",
      "Без оценки",
      "Изучено без оценки",
    ]
      .map(
        (x, i) =>
          '<option value="' +
          i +
          '" ' +
          (status === i ? "selected" : "") +
          ">" +
          x +
          "</option>",
      )
      .join("") +
    '</select></div><div id="results"></div>';
  let ts = [...new Set(DB.filter(base).map((z) => z.t))].sort((a, b) =>
    a.localeCompare(b, "ru"),
  );
  $("#topic").innerHTML =
    '<option value="">Все темы</option>' +
    ts
      .map(
        (t) =>
          "<option " +
          (topic === t ? "selected" : "") +
          ">" +
          esc(t) +
          "</option>",
      )
      .join("");
  results();
}
function base(z) {
  return (subject < 0 || subject === z.s) && (source < 0 || source === z.src);
}
function results(more = false) {
  if (!more) limit = 30;
  let q = query.trim().toLowerCase().replace(/^№\s*/, "");
  list = DB.filter(
    (z) =>
      base(z) &&
      (!topic || z.t === topic) &&
      [true, !state[z.id], ok(z), err(z), z.k < 0, state[z.id] === 2][status] &&
      (!q ||
        (/^\d+$/.test(q)
          ? idname(z).split("№")[1] === q
          : (
              z.id +
              " " +
              z.t +
              " " +
              z.q +
              " " +
              names[z.s] +
              " " +
              (z.search || [])
            )
              .toLowerCase()
              .includes(q))),
  );
  $("#results").innerHTML =
    row(
      "<small>Найдено " +
        list.length +
        " · без оценки " +
        list.filter((z) => z.k < 0).length +
        "</small>",
      list.length ? B("Пройти подборку →", "start(list)", "primary") : "",
    ) +
    list
      .slice(0, limit)
      .map((z, i) =>
        B(
          '<span class="num">' +
            idname(z) +
            "</span><div><b>" +
            esc(z.t) +
            "</b> " +
            (z.k < 0 ? '<small class="warn">Без оценки</small>' : "") +
            "<small>" +
            esc(z.q.split(" A)")[0].replace(/^\d+\. /, "")) +
            "</small></div><em>" +
            (done(z) ? "✓" : err(z) ? "↻" : "→") +
            "</em>",
          "start(list.slice(" + i + "))",
          "item",
        ),
      )
      .join("") +
    (list.length > limit
      ? B("Показать ещё", "limit+=30;results(true)", "space")
      : "") +
    (!list.length
      ? '<p class="space">Нет совпадений. Попробуй другую тему или сбрось фильтры.</p>'
      : "");
}
function mistakes() {
  let a = DB.filter(err);
  app.innerHTML =
    '<div class="quiz"><h1>Работа над ошибками</h1><p class="space">Верный ответ уберёт задачу из списка. Пропуски тоже можно повторить.</p>' +
    (a.length
      ? B("Повторить все · " + a.length, "start(DB.filter(err))", "primary") +
        a
          .map((z) =>
            B(
              '<span class="num">' +
                idname(z) +
                "</span><div>" +
                esc(z.t) +
                "</div>↗",
              "start([DB[" + DB.indexOf(z) + "]])",
              "item",
            ),
          )
          .join("")
      : box("Ошибок пока нет. " + B("К занятиям →", "go(0)"))) +
    "</div>";
}

;
// practice/exams
function mocks() {
  app.innerHTML =
    '<h1 class="metal section">Пробные экзамены</h1><p>На каждую секцию свой таймер. После сдачи нельзя вернуться. Разборы откроются в конце.</p><div class="grid space">' +
    [
      [
        "Полный CEnT-S",
        "65 заданий · 140 минут",
        "Все шесть секций, включая Reading.",
      ],
      [
        "По профилю",
        profile().reduce((n, s) => n + counts[s], 0) +
          " заданий · " +
          profile().reduce((n, s) => n + counts[s] * 2, 0) +
          " минут",
        profile()
          .map((s) => names[s])
          .join(" · "),
      ],
      [
        "EuCrack · 1",
        "55 заданий · 110 минут",
        "Первый пробник из книги 2025 года.",
      ],
      [
        "EuCrack · 2",
        "55 заданий · 110 минут",
        "Второй пробник из книги 2025 года.",
      ],
    ]
      .slice(0, hasPack() ? 4 : 2)
      .map(
        ([t, n, d], i) =>
          '<div class="box"><h3>' +
          t +
          '</h3><span class="num">' +
          n +
          "</span><p>" +
          d +
          "</p>" +
          B("Начать →", "exam(" + i + ")", "primary") +
          "</div>",
      )
      .join("") +
    '</div><div class="note">+1 за верный ответ, −0,25 за ошибку, 0 за пропуск. Книжные пробники доступны после подключения материалов. В каждом один вопрос без оценки. Баллы до нормализации. <a target="_blank" href="https://www.cisiaonline.it/en/cent/cent-s/structure-and-syllabus">Формат CISIA ↗</a></div>';
}
function exam(i) {
  let sections = order.filter(
    (s) => !i || (i === 1 ? profile().includes(s) : s !== 5),
  );
  start(
    sections.flatMap((s) =>
      i < 2
        ? sample(s, counts[s])
        : DB.filter((z) => z.src === i - 1 && z.s === s),
    ),
    sections,
  );
}

;
// practice/session
function start(items, sections) {
  clean();
  session = { items, sections, pos: 0, g: 0, answers: {}, locked: {} };
  if (sections) clock();
  draw();
}
function clock() {
  clearInterval(timer);
  let r = session,
    s = r.sections[r.g];
  r.end = Date.now() + counts[s] * (s === 5 ? 180000 : 120000);
  timer = setInterval(() => {
    if (Date.now() >= r.end) advance(true);
    else if ($("#time")) $("#time").textContent = time();
  }, 250);
}
function time() {
  let t = Math.max(0, Math.ceil((session.end - Date.now()) / 1000));
  return Math.floor(t / 60) + ":" + ("0" + (t % 60)).slice(-2);
}
function jump(i) {
  session.pos = i;
  draw();
}
function choose(k) {
  let r = session,
    z = r.items[r.pos];
  if (r.locked[z.id] || z.k < 0) return;
  r.answers[z.id] = r.answers[z.id] === k ? undefined : k;
  draw(false);
}
function record(z, r) {
  state[z.id] = z.k < 0 ? 2 : r.answers[z.id] === z.k ? 1 : -1;
}
function check() {
  let r = session,
    z = r.items[r.pos];
  r.locked[z.id] = 1;
  record(z, r);
  save();
  header();
  draw(false);
  $(".review").scrollIntoView({ block: "nearest" });
}
function media(z) {
  return (
    (z.passage ? '<p lang="en">' + z.passage + "</p>" : "") +
    (z.img
      ? (z.stem
          ? '<div class="question" lang="en">' + esc(z.stem) + "</div>"
          : '<img class="scan" alt="' +
            esc(z.q) +
            '" src="' +
            z.img +
            '" onclick="enlarge(this)">') +
        B(
          z.stem ? "Оригинал из книги ↗" : "Увеличить условие ⤢",
          "enlarge({src:DB[" + DB.indexOf(z) + "].img})",
          "tiny",
        )
      : '<div class="question" lang="en">' + esc(z.q) + "</div>") +
    (z.imgs
      ? '<details class="orig"><summary>Исходные снимки · ' +
        z.imgs.length +
        "</summary>" +
        z.imgs
          .map(
            (f) =>
              '<img loading="lazy" src="' +
              f +
              '" alt="Фото ' +
              "из архива" +
              '" onclick="enlarge(this)">',
          )
          .join("") +
        "</details>"
      : "")
  );
}
function enlarge(img) {
  $("#zoom img").src = img.src;
  $("#zoom").showModal();
}
function review(z, a) {
  return (
    '<div class="note review"><b class="' +
    (z.k < 0 ? "warn" : "") +
    '">' +
    (z.k < 0
      ? "Без оценки"
      : (a == null ? "Пропуск" : a === z.k ? "Верно" : "Ошибка") +
        " · Ответ " +
        letters[z.k] +
        (z.a ? " — " + esc(z.a[z.k]) : "")) +
    "</b><p>" +
    esc(z.x) +
    "</p>" +
    (z.wrong
      ? '<small class="warn">В ключе книги указан другой ответ. Здесь использован результат разбора.</small>'
      : "") +
    "</div>"
  );
}
function draw(up = true) {
  stop?.();
  stop = null;
  let r = session,
    i = r.pos,
    z = r.items[i],
    a = r.answers[z.id],
    locked = r.locked[z.id],
    e = r.sections,
    g = e ? r.items.filter((o) => o.s === z.s) : r.items,
    j = e ? g.indexOf(z) : i,
    last = j === g.length - 1;
  app.innerHTML =
    '<div class="quiz">' +
    row(
      returnLesson == null
        ? B("← Выйти", "go(page)", "plain")
        : B("← К уроку", "backToLesson()", "plain"),
      e
        ? '<span class="num" id="time">' + time() + "</span>"
        : "<small>Практика · " + (i + 1) + " из " + g.length + "</small>",
    ) +
    bar(j + 1, g.length) +
    row(
      "<b>" + names[z.s] + " · " + esc(z.t) + "</b>",
      "<small>" + idname(z) + (z.page ? " · стр. " + z.page : "") + "</small>",
    ) +
    box(
      media(z) +
        (z.k < 0
          ? '<p class="warn">Задание для самостоятельного разбора. Баллы не начисляются.</p>'
          : "") +
        '<div class="' +
        (!z.a ? "flex choices" : "stack") +
        '">' +
        Array.from({ length: z.opts || z.a.length }, (_, k) =>
          B(
            "<strong>" + letters[k] + "</strong>" + (z.a ? esc(z.a[k]) : ""),
            "choose(" + k + ")",
            locked
              ? k === z.k
                ? "good"
                : a === k
                  ? "bad"
                  : ""
              : a === k
                ? "on"
                : "",
          ),
        ).join("") +
        "</div>" +
        (locked ? review(z, a) + inlineModel(z) : "") +
        '<div class="space"></div>' +
        row(
          e
            ? j
              ? B("← Назад", "jump(session.pos-1)")
              : ""
            : locked || z.k < 0
              ? ""
              : B(
                  a == null ? "Пропустить" : "Снять выбор",
                  a == null ? "check()" : "choose(" + a + ")",
                  "plain",
                ),
          !e && !locked
            ? '<button class="primary" onclick="check()" ' +
                (a == null && z.k >= 0 ? "disabled" : "") +
                ">" +
                (z.k < 0 ? "Показать разбор" : "Проверить") +
                "</button>"
            : B(
                last
                  ? e && r.g < e.length - 1
                    ? "Сдать секцию"
                    : "Завершить"
                  : "Далее →",
                last ? "advance(false)" : "jump(session.pos+1)",
                "primary",
              ),
        ),
    ) +
    (e
      ? flex(
          g
            .map((o, k) =>
              B(
                k + 1,
                "jump(" + (i - j + k) + ")",
                "tiny " +
                  (k === j ? "primary" : r.answers[o.id] != null ? "on" : ""),
              ),
            )
            .join(""),
        )
      : "") +
    "</div>";
  if (up) scrollTo(0, 0);
}
function advance(auto) {
  let r = session;
  if (r.sections) {
    if (!auto && !confirm("Сдать секцию? Вернуться к ней будет нельзя."))
      return;
    clearInterval(timer);
    if (++r.g < r.sections.length) {
      r.pos = r.items.findIndex((z) => z.s === r.sections[r.g]);
      clock();
      draw();
      return;
    }
    r.items.forEach((z) => record(z, r));
    save();
  }
  let graded = r.items.filter((z) => z.k >= 0),
    wrong = graded.filter((z) => r.answers[z.id] !== z.k),
    skip = wrong.filter((z) => r.answers[z.id] == null).length,
    score = (a) =>
      a.reduce(
        (v, z) =>
          v +
          (r.answers[z.id] == null ? 0 : r.answers[z.id] === z.k ? 1 : -0.25),
        0,
      );
  session = null;
  clean();
  header();
  window.retry = wrong;
  app.innerHTML =
    '<div class="quiz"><h1>Результат</h1><div class="note"><h2>' +
    score(graded) +
    " из " +
    graded.length +
    " баллов</h2>Верно " +
    (graded.length - wrong.length) +
    " · Ошибки " +
    (wrong.length - skip) +
    " · Пропуски " +
    skip +
    " · Без оценки " +
    (r.items.length - graded.length) +
    "<br><small>До нормализации CISIA</small></div>" +
    box(
      [...new Set(graded.map((z) => z.s))]
        .map((s) => {
          let a = graded.filter((z) => z.s === s);
          return row(names[s], "<b>" + score(a) + " / " + a.length + "</b>");
        })
        .join(""),
    ) +
    flex(
      (returnLesson == null
        ? B("К плану", "go(0)")
        : B("К уроку", "backToLesson()")) +
        (wrong.length
          ? B("Повторить ошибки", "start(window.retry)", "primary")
          : ""),
    ) +
    '<h3 class="space">Разбор заданий</h3>' +
    r.items
      .map(
        (z) =>
          "<details><summary>" +
          (z.k < 0 ? "○ " : r.answers[z.id] === z.k ? "✓ " : "✗ ") +
          idname(z) +
          " · " +
          esc(z.t) +
          "</summary>" +
          media(z).replace("<img ", '<img loading="lazy" ') +
          (z.a
            ? z.a
                .map((x, i) => "<p>" + letters[i] + " · " + esc(x) + "</p>")
                .join("")
            : "") +
          "<p>Твой ответ — " +
          (letters[r.answers[z.id]] || "пропуск") +
          "</p>" +
          review(z, r.answers[z.id]) +
          "</details>",
      )
      .join("") +
    "</div>";
}

;
// visuals/controls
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

;
// course/lessons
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

;
// practice/materials
const hasPack = () => DB.some((z) => z.src === 0);
const bundled = hasPack();
function packPanel() {
  if (bundled) return "";
  return (
    '<div class="pack">' +
    (hasPack()
      ? row(
          "<span>✓ Личный набор подключён · " + DB.length + " заданий</span>",
          B("Отключить", "detach()", "tiny"),
        )
      : '<label>Личные задания из книги и фотографий<p>Выбери CEnT-S-materials.json один раз на этом устройстве. Файл обрабатывается и хранится в браузере.</p><input type="file" accept=".json" onchange="attach(this)"></label>') +
    '<p id="materialMessage"></p></div>'
  );
}
function storage(action, data) {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("cent-course-v3", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("bank");
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const connection = req.result,
        tx = connection.transaction(
          "bank",
          action === "read" ? "readonly" : "readwrite",
        ),
        store = tx.objectStore("bank");
      const op =
        action === "read"
          ? store.get("materials")
          : action === "write"
            ? store.put(data, "materials")
            : store.delete("materials");
      tx.oncomplete = () => {
        connection.close();
        resolve(op.result);
      };
      tx.onabort = () => {
        connection.close();
        reject(tx.error);
      };
    };
  });
}
function validatePack(data) {
  const image = (s) =>
    typeof s === "string" &&
    /^data:image\/(jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(s);
  if (
    !Array.isArray(data) ||
    data.length !== 735 ||
    new Set(data.map((x) => x.id)).size !== 735
  )
    throw Error("format");
  for (let z of data) {
    if (
      !/^(?:T[12]-|P)?\d+$/.test(z.id) ||
      ![0, 1, 2, 3].includes(z.src) ||
      ![0, 1, 2, 3, 4].includes(z.s) ||
      !["x", "t", "q"].every((k) => typeof z[k] === "string") ||
      !Number.isInteger(z.k) ||
      z.k < -1 ||
      z.k > 4
    )
      throw Error("question");
    if (
      (z.img && !image(z.img)) ||
      (z.imgs && (!Array.isArray(z.imgs) || !z.imgs.every(image)))
    )
      throw Error("image");
    if (
      (z.a &&
        (!Array.isArray(z.a) ||
          z.a.length > 5 ||
          !z.a.every((x) => typeof x === "string"))) ||
      (z.page != null && !Number.isInteger(z.page)) ||
      (z.opts != null && ![4, 5].includes(z.opts))
    )
      throw Error("choices");
    if ((!z.a && !z.opts) || z.k >= (z.a?.length || z.opts))
      throw Error("answer");
  }
  return data;
}
function updateView() {
  if (page === 6 && $(".lesson")) lesson(activeLesson);
  else go(page);
}
async function attach(input) {
  const file = input.files[0];
  if (!file) return;
  input.disabled = true;
  let data;
  try {
    if (file.size > 35000000) throw Error();
    data = validatePack(JSON.parse(await file.text()));
  } catch {
    input.disabled = false;
    $("#materialMessage").textContent =
      "Не удалось прочитать файл. Выбери исходный CEnT-S-materials.json.";
    return;
  }
  let saved = true;
  try {
    await storage("write", data);
  } catch {
    saved = false;
  }
  if (!hasPack()) DB.unshift(...data);
  if (!session) updateView();
  if (!saved && $("#materialMessage"))
    $("#materialMessage").textContent =
      "Набор подключён только до закрытия вкладки. Недостаточно места в браузере.";
}
async function detach() {
  if (
    !confirm(
      "Удалить локальную копию заданий из браузера? Сам файл и прогресс сохранятся.",
    )
  )
    return;
  try {
    await storage("delete");
  } catch {
    if ($("#materialMessage"))
      $("#materialMessage").textContent =
        "Не удалось удалить копию из хранилища браузера.";
    return;
  }
  DB.splice(0, DB.length, ...DB.filter((z) => z.src === 4));
  source = -1;
  topic = "";
  updateView();
}
async function boot() {
  if (!bundled)
    try {
      const data = await storage("read");
      if (data) DB.unshift(...validatePack(data));
    } catch {}
  go(location.hash === "#course" ? 6 : 0);
}
boot();
