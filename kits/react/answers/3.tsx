import { useState, type FormEvent } from "react";

/** 依頼を1件出す。add は、うまくいけば true、だめなら false を返す */
export function Request({ add }: { add: (title: string) => Promise<boolean> }) {
  const [title, setTitle] = useState("");
  const [state, setState] = useState<"writing" | "sending" | "failed">("writing");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setState("sending");
    const added = await add(title);
    if (added) setTitle("");
    setState(added ? "writing" : "failed");
  }

  return (
    <form onSubmit={submit}>
      <label>
        困っていること{" "}
        <input
          value={title}
          disabled={state === "sending"}
          onChange={(event) => setTitle(event.target.value)}
        />
      </label>
      <button disabled={state === "sending"}>出す</button>
      {state === "failed" && <p role="alert">出せませんでした</p>}
    </form>
  );
}
