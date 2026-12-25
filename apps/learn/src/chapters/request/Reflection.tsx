import { m } from "$paraglide/messages";
import { Download } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";

import { NextChapter, Notice } from "../../Frame";

export function Reflection({
  withPerson,
  ai,
  pc,
}: {
  withPerson: boolean;
  ai: boolean;
  pc: boolean;
}) {
  const [first, writeFirst] = useState("");
  const [next, writeNext] = useState("");
  const [saved, save] = useState(false);
  const who = withPerson ? m.ch3_reflection_who_person() : m.ch3_reflection_who_sample();
  const via = ai ? m.ch3_reflection_via_ai() : m.ch3_reflection_via_sample();
  const where = pc ? m.ch3_reflection_where_pc() : m.ch3_reflection_where_screen();
  function download() {
    const summary = [
      m.ch3_reflection_file_header(),
      m.ch3_reflection_section_path(),
      who,
      where,
      via,
      "",
      m.ch3_reflection_section_tried(),
      first.trim() || m.ch3_reflection_later(),
      "",
      m.ch3_reflection_section_next(),
      next.trim() || m.ch3_reflection_later(),
      "",
    ].join("\n");
    const url = URL.createObjectURL(new Blob([summary], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = m.ch3_reflection_filename();
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    save(true);
  }
  return (
    <>
      <h2>{m.ch3_reflection_heading()}</h2>
      <Callout variant="success">
        <b>{m.ch3_reflection_section_path()}</b>
        <ul className="ps-callout-indent text-callout-list [&>li]:mt-[0.4rem]">
          <li>{who}</li>
          <li>{where}</li>
          <li>{via}</li>
        </ul>
      </Callout>
      <label>
        {m.ch3_reflection_section_tried()}
        <textarea
          value={first}
          onChange={(e) => {
            save(false);
            writeFirst(e.target.value);
          }}
          rows={2}
          maxLength={400}
        />
      </label>
      <label>
        {m.ch3_reflection_section_next()}
        <textarea
          value={next}
          onChange={(e) => {
            save(false);
            writeNext(e.target.value);
          }}
          rows={2}
          maxLength={400}
        />
      </label>
      <Button onClick={download}>
        <Download size={19} aria-hidden />
        {m.ch3_reflection_download()}
      </Button>
      {saved && <Notice good>{m.ch3_reflection_downloaded_notice()}</Notice>}
      <small>{m.ch3_reflection_note()}</small>
      <p>{m.ch3_reflection_next_chapter()}</p>
      <NextChapter id="run" />
    </>
  );
}
