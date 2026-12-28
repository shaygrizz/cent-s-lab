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
