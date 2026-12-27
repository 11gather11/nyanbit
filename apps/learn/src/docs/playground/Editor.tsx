import { css } from "@codemirror/lang-css";
import { html } from "@codemirror/lang-html";
import { javascript } from "@codemirror/lang-javascript";
import { basicSetup, EditorView } from "codemirror";
import { useEffect, useEffectEvent, useRef } from "react";

import type { Files } from "./examples";

const languages = { "index.html": html, "style.css": css, "script.js": javascript };

/** CodeMirror は自分の CSS を後から足すので、見た目もここで渡す */
const look = EditorView.theme({
  "&": {
    border: "1px solid var(--color-input-border)",
    borderRadius: "var(--radius-button)",
    backgroundColor: "var(--art-white)",
    color: "var(--art-teal-34)",
    fontSize: "0.9rem",
    maxHeight: "26rem",
    overflow: "hidden",
  },
  ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "transparent" },
});

/** text は最初に出す文字。あとの変更は change で知らせる。別の文字に替えるときは key を変える */
export default function Editor({
  file,
  text,
  change,
}: {
  file: keyof Files;
  text: string;
  change: (text: string) => void;
}) {
  const place = useRef<HTMLDivElement>(null);
  const changed = useEffectEvent(change);
  const first = useEffectEvent(() => text);
  useEffect(() => {
    if (!place.current) return undefined;
    const view = new EditorView({
      parent: place.current,
      doc: first(),
      extensions: [
        basicSetup,
        languages[file](),
        look,
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({ "aria-label": file, tabindex: "0" }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) changed(update.state.doc.toString());
        }),
      ],
    });
    return () => view.destroy();
  }, [file]);
  return <div ref={place} />;
}
