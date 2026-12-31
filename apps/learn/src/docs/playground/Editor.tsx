import { css } from "@codemirror/lang-css";
import { html } from "@codemirror/lang-html";
import { javascript } from "@codemirror/lang-javascript";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import { tags } from "@lezer/highlight";
import { basicSetup, EditorView } from "codemirror";
import { useEffect, useEffectEvent, useRef } from "react";

import type { Files } from "./examples";

const languages = { "index.html": html, "style.css": css, "script.js": javascript };

/** CodeMirror は自分の CSS を後から足すので、見た目もここで渡す */
const look = EditorView.theme({
  "&": {
    border: "1px solid var(--color-input)",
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

/** 書き換えは change で知らせる。書いた文字と違う text が渡ったら、その文字で開き直す */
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
  const start = useEffectEvent((kind: keyof Files, name: string) =>
    EditorState.create({
      doc: text,
      extensions: [
        basicSetup,
        languages[kind](),
        look,
        colors,
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({ "aria-label": name, tabindex: "0" }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) changed(update.state.doc.toString());
        }),
      ],
    }),
  );
  useEffect(() => {
    if (!place.current) return undefined;
    const view = new EditorView({ parent: place.current, state: start(file, label) });
    return () => view.destroy();
  }, [file, label]);
  useEffect(() => {
    const view = place.current && EditorView.findFromDOM(place.current);
    if (view && view.state.doc.toString() !== text) view.setState(start(file, label));
  }, [file, label, text]);
  return <div ref={place} />;
}
