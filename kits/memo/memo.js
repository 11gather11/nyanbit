const items = [
  { name: "鍵", when: "毎日" },
  { name: "財布", when: "毎日" },
  { name: "本", when: "今日だけ" },
];

// 明日の持ち物に出す物を選ぶ。「AIの案を試す」の章で試したコードと同じ
function forTomorrow() {
  return items.filter((item) => item.when === "毎日");
}

function row(text) {
  const line = document.createElement("li");
  line.textContent = text;
  return line;
}

function changeButton(item) {
  const button = document.createElement("button");
  button.textContent = item.when;
  button.setAttribute("aria-label", `${item.name}の設定　${item.when}`);
  button.addEventListener("click", () => {
    item.when = item.when === "毎日" ? "今日だけ" : "毎日";
    show();
  });
  return button;
}

function show() {
  document
    .querySelector("#tomorrow")
    .replaceChildren(...forTomorrow().map(({ name }) => row(name)));
  document.querySelector("#all").replaceChildren(
    ...items.map((item) => {
      const line = row(`${item.name}　`);
      line.append(changeButton(item));
      return line;
    }),
  );
}

document.querySelector("#add").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const name = new FormData(form).get("item").trim();
  if (name !== "") items.push({ name, when: "今日だけ" });
  form.reset();
  show();
});

show();
