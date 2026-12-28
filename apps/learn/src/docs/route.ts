import contents from "../../content/docs/meta.json" with { type: "json" };

type Meta = { title: string; description: string; pages: string[] };
const metas = import.meta.glob<Meta>("../../content/docs/*/meta.json", {
  eager: true,
  import: "default",
});
/** 「つくりみち」の見出しから、次の見出しまでが段階 */
const path = contents.pages.slice(contents.pages.indexOf("---つくりみち---") + 1);

/** 段階の並び。順番は content/docs/meta.json、題名と説明は各フォルダの meta.json で決まる */
export const stages = path
  .slice(
    0,
    path.findIndex((entry) => entry.startsWith("---")),
  )
  .map((slug, index) => {
    const meta = metas[`../../content/docs/${slug}/meta.json`];
    if (!meta) throw new Error(`段階の meta.json がありません: ${slug}`);
    // 目次では題名に番号が要るが、道の絵では番号を丸の中に描く
    return {
      slug,
      number: index + 1,
      name: meta.title.replace(/^\d+\.\s*/, ""),
      description: meta.description,
      pages: meta.pages,
    };
  });

/** 開いているページが、道のどこにあるか。段階の外のページなら undefined */
export function whereIs(url: string) {
  const [slug = "", page = "index"] = url.replace(/^\/docs\//, "").split("/");
  const stage = stages.find((one) => one.slug === slug);
  const at = stage ? stage.pages.indexOf(page) : -1;
  if (!stage || at === -1) return undefined;
  return {
    stage,
    page: at + 1,
    pages: stage.pages.length,
    next: at + 1 === stage.pages.length ? stages[stage.number] : undefined,
  };
}
