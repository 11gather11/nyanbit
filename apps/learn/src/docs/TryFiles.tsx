import { m } from "$paraglide/messages";
import { useReducer } from "react";

import { Choices, Output, Practice, Press, Step } from "./practice";
import { change, paths, untouched } from "./two-files";

export function TryFiles() {
  const [{ open, text, saved }, act] = useReducer(change, untouched);
  const unsaved = text !== saved[open];
  return (
    <Practice label={m.docs_files_label()}>
      <div className="p-4">
        <Choices
          title={m.docs_files_step1()}
          options={paths.map((path) => ({ value: path, label: path }))}
          value={open}
          choose={(path) => act({ type: "open", path })}
        />
      </div>
      <Step title={m.docs_files_step2()}>
        <p>
          {m.docs_files_editor()}：{open}
        </p>
        <Output>{`鍵\n財布\n${text}`}</Output>
        <p className="text-caption text-muted-foreground" role="status">
          {unsaved ? m.docs_files_unsaved() : m.docs_files_saved()}
        </p>
        <div className="flex flex-wrap gap-2">
          <Press
            onClick={() => act({ type: "write", text: text === "傘" ? "青い傘" : "傘" })}
            disabled={text === "青い傘" && !unsaved}
          >
            {text === "傘" ? m.docs_files_write() : m.docs_files_undo()}
          </Press>
          <Press onClick={() => act({ type: "save" })} disabled={!unsaved}>
            {m.docs_files_save()}
          </Press>
          <Press onClick={() => act({ type: "open", path: open })} disabled={!unsaved}>
            {m.docs_files_reopen()}
          </Press>
        </div>
      </Step>
      <Step title={m.docs_files_disk()}>
        <table className="w-full text-left">
          <thead className="text-muted-foreground">
            <tr>
              <th className="py-1 font-normal">{m.docs_files_column_file()}</th>
              <th className="font-normal">{m.docs_files_column_text()}</th>
            </tr>
          </thead>
          <tbody>
            {paths.map((path) => (
              <tr className="border-t border-border" key={path}>
                <th className="py-2 font-medium">{path}</th>
                <td>{["鍵", "財布", saved[path]].join("、")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Step>
    </Practice>
  );
}
