const snacks = [
  { name: 'あめ', price: 120 },
  { name: 'クッキー', price: 500 },
  { name: 'ケーキ', price: 620 },
];

const cheap = snacks.filter(snack => snack.price < 500);

// ここから下は、選んだ物を画面に出すコードです
for (const snack of cheap) {
  const line = document.createElement('li');
  line.textContent = `${snack.name}（${snack.price}円）`;
  document.querySelector('#list').append(line);
}
