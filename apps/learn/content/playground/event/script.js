const button = document.querySelector("#send");
const list = document.querySelector("#list");

button.addEventListener("click", () => {
  const line = document.createElement("li");
  line.textContent = "押されました";
  list.append(line);
});
