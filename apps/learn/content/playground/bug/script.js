const items = [
  { name: '鍵', daily: true, marked: false },
  { name: '財布', daily: true, marked: false },
  { name: '傘', daily: false, marked: false },
];

// 印を付けたり外したりする
function toggle(item) {
  item.marked = true;
}

// 2つの一覧とボタンを画面に出す
function show() {
  const remaining = items.filter(item => !item.marked);
  const tomorrow = items.filter(item => item.daily);
  document.querySelector('#remaining').textContent = names(remaining);
  document.querySelector('#tomorrow').textContent = names(tomorrow);

  const buttons = document.querySelector('#buttons');
  buttons.replaceChildren();
  for (const item of items) {
    const button = document.createElement('button');
    button.textContent = item.marked ? `✓ ${item.name}` : item.name;
    button.addEventListener('click', () => {
      toggle(item);
      show();
    });
    buttons.append(button);
  }
}

function names(list) {
  return list.map(item => item.name).join('、') || 'なし';
}

show();
