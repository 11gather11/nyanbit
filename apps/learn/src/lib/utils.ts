import { createCn } from "cn/config";

// theme.css で足した名前のうち、部品の中で上書きし合うもの。書いておかないと、
// cn は文字の大きさと色を同じ種類とみなして片方を消し、余白の上書きには気づかない
export const cn = createCn({
  extend: {
    theme: { spacing: ["button-icon", "link-icon", "paired"] },
    classGroups: {
      "font-size": [
        {
          text: [
            "badge-size",
            "button",
            "button-secondary",
            "button-text",
            "callout",
            "nav-size",
            "paired",
          ],
        },
      ],
    },
  },
});
