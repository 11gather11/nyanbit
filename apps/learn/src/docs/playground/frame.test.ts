import { expect, test } from "vite-plus/test";

import { assemble } from "./frame";

test("書いた文字に閉じタグがあっても、コードの途中でページが切れない", () => {
  const page = assemble({
    "index.html": "<h1>メモ</h1>",
    "style.css": "",
    "script.js": 'console.log("</script><p>外に出た</p>");',
  });
  expect(page.match(/<\/script>/g)).toHaveLength(3);
  expect(page).toContain("<h1>メモ</h1>");
});
