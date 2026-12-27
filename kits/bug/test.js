import assert from 'node:assert/strict';
import { test } from 'node:test';

import { toggle } from './toggle.js';

await test('1回押すと印が付く', () => {
  const key = { name: '鍵', marked: false };
  toggle(key);
  assert.equal(key.marked, true);
});
