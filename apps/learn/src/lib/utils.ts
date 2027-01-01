import { createCn } from "cn/config";

/** theme.css で決めた文字の大きさ。教えないと色の指定とみなされ、文字の色と並べたときに消える */
export const cn = createCn({
  extend: { theme: { text: ["wordmark", "heading", "title", "hint-size", "caption"] } },
});
