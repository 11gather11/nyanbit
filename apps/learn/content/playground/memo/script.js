const items = ['鍵', '財布'];

// 一覧を画面に出す
function show() {
  const list = document.querySelector('#list');
  list.replaceChildren();
  for (const item of items) {
    const line = document.createElement('li');
    line.textContent = item;
    list.append(line);
  }
}

// 「足す」を押したときの動き
document.querySelector('#add').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.target;
  items.push(form.item.value);
  form.reset();
  show();
});

show();
