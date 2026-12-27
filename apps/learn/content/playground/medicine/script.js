const medicines = [
  { name: '白い粒', time: '朝', left: 3, taken: false },
  { name: '黄色い粒', time: '朝', left: 2, taken: true },
  { name: '赤い粒', time: '夜', left: 5, taken: false },
  { name: '青い粒', time: '朝', left: 1, taken: true },
];

const now = medicines.filter(medicine => medicine.time === '朝');
const few = medicines.filter(medicine => medicine.left < 2);

// ここから下は、画面に出すコードです
function show(place, list) {
  for (const medicine of list) {
    const line = document.createElement('li');
    line.textContent = medicine.name;
    document.querySelector(place).append(line);
  }
}
show('#now', now);
show('#few', few);
