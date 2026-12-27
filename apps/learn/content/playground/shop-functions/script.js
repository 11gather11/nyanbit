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

show();

items.push('パン');
