function log(text) {
  const line = document.createElement("li");
  line.textContent = text;
  document.querySelector("#log").append(line);
}
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

async function cook(name, ms) {
  log(name + "を始めた");
  await wait(ms);
  log(name + "ができた");
}

await cook("ごはん", 900);
await cook("みそ汁", 300);
log("テーブルをふいた");
