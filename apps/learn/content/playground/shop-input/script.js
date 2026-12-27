const items = ['牛乳', '卵'];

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

// 「足す」が押されたときの動き
document.querySelector('#add').addEventListener('submit', event => {
  event.preventDefault();
  const box = document.querySelector('#name');
  // ここに、一覧に足すコードを書く
  box.value = '';
  show();
});

show();
