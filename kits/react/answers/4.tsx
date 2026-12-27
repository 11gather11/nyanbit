import { useState } from "react";

/** 名前で絞り込む */
export function Search({ names }: { names: string[] }) {
  const [word, setWord] = useState("");
  const shown = names.filter((name) => name.includes(word));

  return (
    <>
      <label>
        名前 <input value={word} onChange={(event) => setWord(event.target.value)} />
      </label>
      <p>{shown.length}件</p>
      <ul>
        {shown.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </>
  );
}
