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
