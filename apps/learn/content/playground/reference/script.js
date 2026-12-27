const morning = { name: "朝の当番", people: ["木村"] };
const evening = morning;
evening.name = "夜の当番";
evening.people.push("谷");

document.querySelector("#morning").textContent = JSON.stringify(morning);
document.querySelector("#evening").textContent = JSON.stringify(evening);
