import type { Root } from "fumadocs-core/page-tree";
import { createContext, use } from "react";

/** 目次の全体。ページの並びを知りたい部品が読む */
export const Tree = createContext<Root | undefined>(undefined);

export function useTree() {
  const tree = use(Tree);
  if (!tree) throw new Error("教材のページは Frame の中に置いてください");
  return tree;
}
