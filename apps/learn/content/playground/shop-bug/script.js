let items = [{ name: '牛乳' }, { name: '卵' }, { name: 'パン' }];

// 押した物を、一覧から消す
function remove(item) {
  items = items.filter(other => other !== item);
}

// 一覧を画面に出す
function show() {
  const list = document.querySelector('#list');
  list.replaceChildren();
  for (const item of items) {
    const line = document.createElement('li');
    const button = document.createElement('button');
    line.textContent = item.name + ' ';
    button.textContent = '消す';
    button.addEventListener('click', () => {
      remove(items[0]);
      show();
    });
    line.append(button);
    list.append(line);
  }
}

// 「足す」が押されたときの動き
document.querySelector('#add').addEventListener('submit', event => {
  event.preventDefault();
  const box = document.querySelector('#name');
  items.push({ name: box.value });
  box.value = '';
  show();
});

show();
