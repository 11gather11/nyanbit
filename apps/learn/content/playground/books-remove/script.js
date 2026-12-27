let books = [
  { id: 'a', title: '料理の本', due: '2027-01-10', returned: false },
  { id: 'b', title: '料理の本', due: '2027-01-20', returned: false },
];

// 本を1冊足す
function add(title, due) {
  books.push({ id: crypto.randomUUID(), title: title, due: due, returned: false });
}

// 返した印を付けたり外したりする
function toggle(book) {
  for (const other of books) {
    if (other.id === book.id) {
      other.returned = !other.returned;
    }
  }
}

// ここに、本を消す関数を書く

// 1冊分の行を作る
function row(book) {
  const line = document.createElement('li');
  const button = document.createElement('button');
  line.textContent = `${book.title}（${book.due} まで） `;
  button.textContent = book.returned ? '借りている本に戻す' : '返した';
  button.addEventListener('click', () => {
    toggle(book);
    show();
  });
  line.append(button);
  // ここに、「消す」のボタンを足す
  return line;
}

// 2つの一覧を画面に出す
function show() {
  const borrowed = books.filter(book => !book.returned);
  const returned = books.filter(book => book.returned);
  document.querySelector('#borrowed').replaceChildren(...borrowed.map(row));
  document.querySelector('#returned').replaceChildren(...returned.map(row));
}

document.querySelector('#add').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.target;
  add(form.book.value, form.due.value);
  form.reset();
  show();
});

show();
