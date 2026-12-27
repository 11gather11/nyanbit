import contents from "../../content/docs/meta.json" with { type: "json" };

/** 章の並び。番号はここから付くので、並べ替えるときは content/docs/meta.json だけを直す */
export const chapters: readonly { slug: string; part: string; number: number }[] = (() => {
  let part = "";
  return contents.pages
    .flatMap((entry) => {
      const title = /^---(.*)---$/.exec(entry)?.[1];
      if (title === undefined) return part === "" ? [] : [{ slug: entry, part }];
      part = title.startsWith("第") ? title : "";
      return [];
    })
    .map(({ slug, part: title }, index) => ({ slug, part: title, number: index + 1 }));
})();

export const chapterOf = (slug: string | undefined) =>
  chapters.find((chapter) => chapter.slug === slug);
