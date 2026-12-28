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
