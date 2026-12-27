// 記録に付ける名前
const place = 'nyanbit-return';
// 前の記録を読めたか。読めなかったら、上書きしない
let readable = true;
let books = load();

// 前の記録を読む
function load() {
  try {
    const text = localStorage.getItem(place);
    if (text === null) {
      return [];
    }
    return JSON.parse(text);
  } catch {
    readable = false;
    document.querySelector('#message').textContent = '前の記録を読めませんでした。';
    return [];
  }
}

// 今の記録を残す
function save() {
  const message = document.querySelector('#message');
  if (!readable) {
    message.textContent = '前の記録を守るため、保存していません。閉じると、今の変更は消えます。';
    return;
  }
  try {
    localStorage.setItem(place, JSON.stringify(books));
    message.textContent = '';
  } catch {
    message.textContent = '保存できませんでした。この画面を閉じると、今の変更は消えます。';
  }
}

// 本を1冊足す
function add(title, due) {
  books.push({ id: crypto.randomUUID(), title: title, due: due, returned: false });
  save();
}

// 返した印を付けたり外したりする
function toggle(book) {
  for (const other of books) {
    if (other.id === book.id) {
      other.returned = !other.returned;
    }
  }
  save();
}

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
