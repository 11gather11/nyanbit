import { readFile } from "node:fs/promises";
import { createServer } from "node:http";

// このPCの中だけで開けるようにする
const host = "127.0.0.1";
const port = Number(process.env.PORT ?? 3000);

const pages = {
  "/": ["index.html", "text/html"],
  "/style.css": ["style.css", "text/css"],
  "/memo.js": ["memo.js", "text/javascript"],
  "/toggle.js": ["toggle.js", "text/javascript"],
};

async function answer(request, response) {
  const page = Object.hasOwn(pages, request.url) ? pages[request.url] : undefined;
  if (!page) {
    response.writeHead(404).end();
    return;
  }
  const [file, type] = page;
  try {
    // 頼まれるたびに読み直すので、保存した変更は再読み込みで画面に出る
    const body = await readFile(new URL(file, import.meta.url));
    response.writeHead(200, {
      "Content-Type": `${type}; charset=utf-8`,
      "Cache-Control": "no-store",
    });
    response.end(body);
  } catch {
    response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    response.end(`${file} を読めませんでした。ファイルの名前と場所を確かめてください。`);
  }
}

const server = createServer((request, response) => {
  void answer(request, response);
});

server.on("error", (error) => {
  if (error.code !== "EADDRINUSE") throw error;
  console.error(
    `${port} 番は、もう使われています。前に動かしたサーバーがあれば、そのターミナルで Ctrl + C（Macは control + C）を押して止めてください。`,
  );
  process.exitCode = 1;
});

server.listen(port, host, () => {
  process.stdout.write(
    `メモを開けます: http://localhost:${server.address().port}\n止めるときは Ctrl + C（Macは control + C）を押します。\n`,
  );
});
