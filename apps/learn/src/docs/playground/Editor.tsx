import { css } from "@codemirror/lang-css";
import { html } from "@codemirror/lang-html";
import { javascript } from "@codemirror/lang-javascript";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags } from "@lezer/highlight";
import { basicSetup, EditorView } from "codemirror";
import { useEffect, useEffectEvent, useRef } from "react";

import type { Files } from "./examples";

const languages = { "index.html": html, "style.css": css, "script.js": javascript };

/** CodeMirror は自分の CSS を後から足すので、見た目もここで渡す */
const look = EditorView.theme({
  "&": {
    border: "1px solid var(--color-input-border)",
    borderRadius: "var(--radius-button)",
    backgroundColor: "var(--color-white)",
    color: "var(--art-navy-26)",
    fontSize: "0.9rem",
    maxHeight: "26rem",
    overflow: "hidden",
  },
  ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "transparent" },
});

/** 既定の色には、白い背景で読みにくいものがある */
const colors = syntaxHighlighting(
  HighlightStyle.define([
    { tag: [tags.keyword, tags.operatorKeyword, tags.modifier], color: "#7a3e9d" },
    { tag: [tags.string, tags.special(tags.string), tags.regexp, tags.escape], color: "#a3341c" },
    { tag: [tags.number, tags.bool, tags.null, tags.color, tags.unit], color: "#1c5fa8" },
    { tag: [tags.propertyName, tags.attributeName], color: "#1c5fa8" },
    { tag: [tags.tagName, tags.definition(tags.variableName)], color: "#006b57" },
    { tag: tags.comment, color: "#5f6b66" },
    { tag: tags.invalid, color: "#b3261e" },
  ]),
);

/** text は最初に出す文字。あとの変更は change で知らせる。別の文字に替えるときは key を変える */
export default function Editor({
  file,
  label = file,
  text,
  change,
}: {
  file: keyof Files;
  label?: string;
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
        colors,
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({ "aria-label": label, tabindex: "0" }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) changed(update.state.doc.toString());
        }),
      ],
    });
    return () => view.destroy();
  }, [file, label]);
  return <div ref={place} />;
}
