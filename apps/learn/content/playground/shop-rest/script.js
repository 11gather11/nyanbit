const items = [
  { name: '牛乳', done: false },
  { name: '卵', done: false },
];

// 一覧を画面に出す
function show() {
  const list = document.querySelector('#list');
  list.replaceChildren();
  for (const item of items) {
    const line = document.createElement('li');
    const button = document.createElement('button');
    line.textContent = item.name + ' ';
    button.textContent = item.done ? '買った' : 'まだ';
    button.addEventListener('click', () => {
      item.done = !item.done;
      show();
    });
    line.append(button);
    list.append(line);
  }
  // ここに、残りの数を出すコードを書く
}

// 「足す」が押されたときの動き
document.querySelector('#add').addEventListener('submit', event => {
  event.preventDefault();
  const box = document.querySelector('#name');
  items.push({ name: box.value, done: false });
  box.value = '';
  show();
});

show();
