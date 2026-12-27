import { useState } from "react";

/** 名前で絞り込む */
export function Search({ names }: { names: string[] }) {
  const [word, setWord] = useState("");
  const [shown, setShown] = useState(names);
  const [count, setCount] = useState(names.length);

  function search(text: string) {
    setWord(text);
    setShown(names.filter((name) => name.includes(word)));
    setCount(shown.length);
  }

  return (
    <>
      <label>
        名前 <input value={word} onChange={(event) => search(event.target.value)} />
      </label>
      <p>{count}件</p>
      <ul>
        {shown.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </>
  );
}
