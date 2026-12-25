import { CloudSun, LibraryBig, Notebook, RotateCw } from "lucide-react";
import { useState } from "react";

import { Next, Notice } from "../../Frame";

const tabs = [
  { label: "天気予報", address: "weather", image: CloudSun, content: "今日は雨、明日は晴れです。" },
  {
    label: "持ち物メモ",
    address: "memo",
    image: Notebook,
    content: "今日の持ち物　鍵（入れた）・財布・傘",
  },
  { label: "図書館", address: "library", image: LibraryBig, content: "本の返却を受け付けました。" },
] as const;
export function TabPractice({ done }: { done: () => void }) {
  const [index, select] = useState(2);
  const [pressed, setPressed] = useState(false);
  const active = tabs[index] ?? tabs[2];
  return (
    <>
      <h2>「持ち物メモ」のタブを開く</h2>
      <p>
        上に並ぶ名札が<strong>タブ</strong>です。「持ち物メモ」を押してください。
      </p>
      <div className="browser">
        <div className="tabs">
          {tabs.map(({ label }, i) => (
            <button
              key={label}
              aria-pressed={i === index}
              onClick={() => {
                select(i);
                setPressed(true);
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="address">
          <RotateCw size={15} aria-hidden />
          https://{active.address}.example/
        </div>
        <div className="site">
          <active.image aria-hidden size={28} />
          {active.content}
        </div>
      </div>
      {active.address === "memo" ? (
        <>
          <Notice good>
            メモが開きました。「https://」から始まる部分がページの住所（<strong>URL</strong>
            ）です。
          </Notice>
          <Next onClick={done}>持ち物メモで試す</Next>
        </>
      ) : pressed ? (
        <Notice>今は「{active.label}」です。別のタブを押してください。</Notice>
      ) : null}
      <small>これは練習用の画面です。URLも架空のものです。</small>
    </>
  );
}
