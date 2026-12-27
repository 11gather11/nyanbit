const tickets = [
  { title: "予約の電話がつながらない", urgent: true, done: true },
  { title: "名刺を追加で頼みたい", urgent: false, done: false },
  { title: "レジの画面が動かない", urgent: true, done: false },
];

for (const ticket of tickets) {
  const line = document.createElement("li");
  line.textContent = ticket.title;
  document.querySelector("#list").append(line);
}
