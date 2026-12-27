const items = [
  { name: '鍵', when: '毎日' },
  { name: '財布', when: '毎日' },
  { name: '本', when: '今日だけ' },
  { name: 'ハンカチ', when: '今日だけ' },
];

// 書き換えるのは、この行だけです
const tomorrow = items.filter(item => item.name !== '本');

// ここから下は、選んだ物を画面に出すコードです
for (const item of tomorrow) {
  const line = document.createElement('li');
  line.textContent = item.name;
  document.querySelector('#list').append(line);
}
