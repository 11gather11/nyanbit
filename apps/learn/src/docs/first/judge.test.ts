import { expect, test } from "vite-plus/test";

import { judge, type Way } from "./judge";

const type = (value: string, want: string, reading?: string) =>
  judge(value, { want, reading, way: "type", acted: false });
const paste = (value: string, acted: boolean) =>
  judge(value, { want: "レジの画面が動かない", way: "paste", acted });
const by = (way: Way, acted: boolean) => judge("メモ", { want: "メモ", way, acted });

test("見本と同じ文が入ったら、できたと分かる", () => {
  expect(type("hello", "hello")).toBe("done");
  expect(type("マウスが動かない ", "マウスが動かない")).toBe("done");
});

test("変換しないひらがなでも、読みが合っていればできたことにする", () => {
  expect(type("まうすがうごかない", "マウスが動かない", "まうすがうごかない")).toBe("done");
  expect(type("まうす", "マウスが動かない", "まうすがうごかない")).toBe("empty");
});

test("入れている途中では、間違いと言わない", () => {
  expect(type("", "hello")).toBe("empty");
  expect(type("he", "hello")).toBe("empty");
});

test("文字の種類が違うときは、切り替えるキーを案内できる", () => {
  expect(type("へっぉ", "hello")).toBe("kana");
  expect(type("mausu", "マウスが動かない")).toBe("latin");
});

test("余分な文字と、違う文字を見分ける", () => {
  expect(type("helloo", "hello")).toBe("extra");
  expect(type("hallo", "hello")).toBe("different");
});

test("数字は、全角で入れても合っている", () => {
  expect(type("２８０４", "2804")).toBe("done");
});

test("貼る練習と戻す練習では、手で入れた文を分ける", () => {
  expect(by("paste", false)).toBe("typed");
  expect(by("paste", true)).toBe("done");
  expect(by("undo", false)).toBe("retyped");
  expect(by("undo", true)).toBe("done");
});

test("足りない範囲を貼ったら、入力の途中とは言わずに選び直してもらう", () => {
  expect(paste("レジの画面", true)).toBe("repaste");
  expect(paste("", false)).toBe("empty");
});

test("⌘を押し損ねて入った文字では、日本語への切り替えを案内しない", () => {
  expect(paste("v", false)).toBe("slip");
  expect(judge("会議z", { want: "会議は3時から", way: "undo", acted: false })).toBe("slip");
  expect(judge("会議", { want: "会議は3時から", way: "undo", acted: false })).toBe("empty");
});
