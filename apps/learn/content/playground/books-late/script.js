const today = '2027-01-15';
document.querySelector('#today').textContent = '今日は ' + today;

const books = [
  { title: '犬の本', due: '2027-01-08', returned: false },
  { title: '星の本', due: '2027-01-15', returned: false },
  { title: '料理の本', due: '2027-01-20', returned: false },
  { title: '海の本', due: '2027-01-05', returned: true },
];

for (const book of books) {
  // 返す日を過ぎていて、まだ返していない本なら true にする
  const late = false;

  const line = document.createElement('li');
  line.textContent = late ? book.title + '　過ぎています' : book.title;
  document.querySelector('#list').append(line);
}
