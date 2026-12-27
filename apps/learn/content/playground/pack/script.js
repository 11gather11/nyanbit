const items = [
  { name: '鍵', daily: true, marked: true },
  { name: '財布', daily: true, marked: false },
  { name: '傘', daily: false, marked: false },
];

const remaining = items.filter(item => !item.marked);
const tomorrow = items.filter(item => item.daily);

// ここから下は、画面に出すコードです
function show(place, list) {
  for (const item of list) {
    const line = document.createElement('li');
    line.textContent = item.name;
    document.querySelector(place).append(line);
  }
}
show('#remaining', remaining);
show('#tomorrow', tomorrow);
