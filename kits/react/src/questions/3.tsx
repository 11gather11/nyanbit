import { useState, type FormEvent } from "react";

/** 依頼を1件出す。add は、うまくいけば true、だめなら false を返す */
export function Request({ add }: { add: (title: string) => Promise<boolean> }) {
  const [title, setTitle] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setTitle("");
    await add(title);
  }

  return (
    <form onSubmit={submit}>
      <label>
        困っていること <input value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>
      <button>出す</button>
    </form>
  );
}
