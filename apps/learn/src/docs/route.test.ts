import { expect, test } from "vite-plus/test";

import { isDetour, isStop, stages, whereIs } from "./route";

test("段階は番号順に並び、名前から番号を外す", () => {
  expect(stages.map(({ number, name }) => `${number} ${name}`)).toEqual([
    "1 触ってみる",
    "2 画面を作る",
    "3 裏側を作る",
    "4 仕事の進め方を知る",
    "5 世に出す",
  ]);
});

test("段階の最初のページと途中のページの場所が分かる", () => {
  expect(whereIs("/docs/screen")).toMatchObject({ stage: { number: 2 }, page: 1 });
  expect(whereIs("/docs/screen/css")).toMatchObject({ stage: { number: 2 }, page: 3 });
  expect(whereIs("/docs/screen/css")?.next).toBeUndefined();
});

test("段階の最後のページは次の段階を知っていて、最後の段階には次がない", () => {
  expect(whereIs("/docs/screen/practice")?.next?.slug).toBe("server");
  const last = whereIs("/docs/release/next");
  expect(last).toMatchObject({ stage: { number: 5 }, page: last?.pages, next: undefined });
});

test("段階の外のページには場所がない", () => {
  expect(whereIs("/docs/guide/http")).toBeUndefined();
  expect(whereIs("/docs/playground")).toBeUndefined();
  expect(whereIs("/docs")).toBeUndefined();
});

test("解説と技術の歴史だけを、よりみちとして見分ける", () => {
  expect(["/docs/guide", "/docs/history/git"].map(isDetour)).toEqual([true, true]);
  expect(["/docs", "/docs/start", "/docs/drills/sql"].map(isDetour)).toEqual([false, false, false]);
});

test("目次と、別のタブで見せるだけのページは、続きの場所にしない", () => {
  expect(["/docs", "/docs/start/number"].filter(isStop)).toEqual([]);
  const stops = ["/docs/start", "/docs/start/own-page", "/docs/playground", "/docs/guide/http"];
  expect(stops.filter(isStop)).toEqual(stops);
});
