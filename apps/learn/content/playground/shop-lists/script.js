const items = ['牛乳', '卵', 'パン'];

for (const item of items) {
  const line = document.createElement('li');
  line.textContent = item;
  document.querySelector('#list').append(line);
}
