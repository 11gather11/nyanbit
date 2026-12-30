import { createFromSource } from "fumadocs-core/search/server";

import { source } from "./source";

/** 並べ替えの表は検索に使わないので、索引に入れない。作る側と読む側で揃える */
export const sort = { enabled: false };

export const built = createFromSource(source, { sort });
