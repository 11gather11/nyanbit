import { expect, test } from "vite-plus/test";

import { adviseOn } from "./advice";

test.for([
  ["Uncaught ReferenceError: itmes is not defined", "name"],
  ["ReferenceError: Can't find variable: itmes", "name"],
  ["Uncaught TypeError: Cannot set properties of null (setting 'textContent')", "part"],
  ["TypeError: null is not an object (evaluating 'x.append')", "part"],
  ["Uncaught SyntaxError: Invalid or unexpected token", "symbol"],
  ["Uncaught TypeError: items.fliter is not a function", "other"],
] as const)("%s なら %s を見直してもらう", ([error, advice]) => {
  expect(adviseOn(error)).toBe(advice);
});
