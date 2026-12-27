function toggle(item) {
  item.marked = true;
}

// 実際の結果と、なってほしい結果を比べる
function check(name, actual, expected) {
  const line = document.createElement('li');
  if (actual === expected) {
    line.textContent = 'OK ' + name;
  } else {
    line.textContent = 'NG ' + name;
  }
  document.querySelector('#results').append(line);
}

const key = { name: '鍵', marked: false };

toggle(key);
check('1回押すと印が付く', key.marked, true);

toggle(key);
check('2回押すと印が外れる', key.marked, false);
