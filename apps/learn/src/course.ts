import { chapter as files } from "./chapters/files/chapter";
import { chapter as request } from "./chapters/request/chapter";
import { chapter as run } from "./chapters/run/chapter";
import { chapter as tomorrow } from "./chapters/tomorrow/chapter";
export const lessonPath = "/learn/$chapter/{-$scene}";

export const chapters = [tomorrow, files, request, run] as const;
export type Chapter = (typeof chapters)[number]["id"];

/** 部の並び。planned は、まだ開けない章の題名 */
export const parts = [
  {
    number: 1,
    title: "持ち物メモを直す",
    goal: "AIが出した案をコピーで試し、使うかどうかを自分で決めます。",
    planned: [],
  },
  {
    number: 2,
    title: "自分のPCで動かす",
    goal: "同じメモを自分のPCで動かし、AIが変えた所を一行ずつ確かめます。",
    planned: [
      "変えた所を見つけて、元に戻す",
      "コードを読んで、動きを変える",
      "AIに直してもらい、テストで確かめる",
    ],
  },
  {
    number: 3,
    title: "自分のアプリを作る",
    goal: "ふだんの用事に使う小さなアプリを作り、次の日に使って直します。",
    planned: ["何を作るか決める", "入力した内容を保存して表示する", "次の日に使って、一か所直す"],
  },
  {
    number: 4,
    title: "頼まれたアプリを直す",
    goal: "困っている人の話を聞き、働いた時間の集計を直して、先輩に見てもらいます。",
    planned: [
      "仕事の流れを聞く",
      "同じ合計になる二つの計算を見分ける",
      "変えた所を先輩に見てもらう",
      "別のPCで動かして、頼んだ人に渡す",
    ],
  },
  {
    number: 5,
    title: "みんなで使うアプリを守る",
    goal: "二人が同時に同じ物を予約しても、記録が正しく残るようにします。",
    planned: [
      "予約が届くまでをたどる",
      "保存された記録を調べる",
      "誰に何を許すか決める",
      "同時に予約が入ったときを試す",
      "不具合に気づいて、元に戻す",
    ],
  },
  {
    number: 6,
    title: "仕事として引き受ける",
    goal: "会社の勤怠アプリの修正を引き受け、確かめて、次の人に引き継ぎます。",
    planned: [
      "依頼を聞いて、直す範囲を決める",
      "AIの案を読んで、自分で直す",
      "頼んだ人と確かめて、引き継ぐ",
    ],
  },
] as const;

export function partOf(id: Chapter) {
  const part = chapters.find((chapter) => chapter.id === id)?.part;
  return parts.find((item) => item.number === part) ?? parts[0];
}
export const chaptersIn = (part: number) => chapters.filter((chapter) => chapter.part === part);
export const chapterNumber = (id: Chapter) =>
  chapters.findIndex((chapter) => chapter.id === id) + 1;

export const addressKey = "nyanbit:learn:last";
export const progressKey = (id: Chapter) => "nyanbit:learn:v1:" + id;

/** このブラウザで最後に開いた章。まだ開いていないか、記録を読めないときは undefined */
export function lastOpened(): Chapter | undefined {
  try {
    const id = localStorage.getItem(addressKey);
    return chapters.find((chapter) => chapter.id === id)?.id;
  } catch {
    return undefined;
  }
}
