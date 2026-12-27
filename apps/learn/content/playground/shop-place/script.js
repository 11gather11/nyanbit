const items = [
  { name: '牛乳', place: 'スーパー' },
  { name: '卵', place: 'スーパー' },
  { name: '歯みがき粉', place: '薬局' },
  { name: 'ばんそうこう', place: '薬局' },
];

// 書き換えるのは、この行です
const today = items.filter(item => item.name !== '歯みがき粉');

// ここから下は、選んだ物を画面に出すコードです
for (const item of today) {
  const line = document.createElement('li');
  line.textContent = item.name;
  document.querySelector('#list').append(line);
}
