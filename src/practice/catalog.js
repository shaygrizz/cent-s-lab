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
