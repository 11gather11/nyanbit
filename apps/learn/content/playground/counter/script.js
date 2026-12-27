let count = 0;

document.querySelector('#plus').addEventListener('click', () => {
  count = count + 1;
  document.querySelector('#count').textContent = count;
});
