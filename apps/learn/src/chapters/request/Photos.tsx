import { m } from "$paraglide/messages";
import { useState } from "react";

import { SheetTitle } from "@/components/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { Hint, Next, Notice } from "../../Frame";

type Scene = "海" | "駅" | "山";
type Photo = { id: number; name: Scene };
const sceneLabel: Record<Scene, () => string> = {
  海: () => m.ch3_photos_scene_sea(),
  駅: () => m.ch3_photos_scene_station(),
  山: () => m.ch3_photos_scene_mountain(),
};
function Picture({ name }: { name: Scene }) {
  return (
    <div className="picture">
      <svg
        viewBox="0 0 112 86"
        fill="none"
        stroke="var(--art-teal-37)"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        aria-hidden
      >
        <path fill="var(--art-teal-92)" d="M0 0h112v86H0Z" stroke="none" />
        <circle cx="84" cy="21" r="12" fill="var(--art-yellow-87)" stroke="none" />
        <path d="M9 23h30m13 0h6" stroke="var(--art-white)" strokeWidth="4" />
        {name === "海" ? (
          <>
            <path d="M-2 46h116v44H-2Z" fill="var(--art-blue-75)" stroke="none" />
            <path d="M11 64h24M61 72h21m-2-17h21" stroke="var(--art-white)" />
            <path d="M28 49h40l-8 7H36Z" fill="var(--art-orange-69)" />
            <path d="M44 46V16l-12 28Zm4-22 13 21H48Z" fill="var(--art-yellow-99)" />
          </>
        ) : name === "駅" ? (
          <>
            <path d="M0 68h112v18H0Z" fill="var(--art-yellow-89c)" stroke="none" />
            <path d="M21 43h70v30H21z" fill="var(--art-yellow-97b)" />
            <path d="m12 44 11-16h65l12 16Zm20-16 24-13 24 13" fill="var(--art-orange-72)" />
            <path
              d="M45 73V53h22v20M56 54v18m-29-19h10v10H27zm48 0h10v10H75z"
              fill="var(--art-teal-75)"
            />
            <circle cx="56" cy="35" r="10" fill="var(--art-gray-100)" />
            <path d="M56 30v6l3 1" />
            <path d="M12 74h87" />
          </>
        ) : (
          <>
            <path d="M-4 75 35 15l41 60" fill="var(--art-green-73)" />
            <path d="m18 42 17-27 17 25-10-3-8 6-8-6Z" fill="var(--art-white)" />
            <path d="M40 80 81 35l33 40" fill="var(--art-green-63)" />
            <path d="M0 68q62-12 112 7v15H0Z" fill="var(--art-lime-82)" />
          </>
        )}
      </svg>
      {sceneLabel[name]()}
    </div>
  );
}
function Album({ photos }: { photos: readonly Photo[] }) {
  return (
    <div className="album">
      {photos.map(({ id, name }) => (
        <Picture key={id} name={name} />
      ))}
    </div>
  );
}

const situations = {
  hide: {
    photos: [
      { id: 1, name: "海" },
      { id: 2, name: "駅" },
      { id: 3, name: "山" },
    ],
    reply: () => m.ch3_photos_reply_hide(),
  },
  remove: {
    photos: [
      { id: 1, name: "海" },
      { id: 2, name: "駅" },
      { id: 3, name: "駅" },
      { id: 4, name: "山" },
    ],
    reply: () => m.ch3_photos_reply_remove(),
  },
} as const;
type Want = keyof typeof situations;
export function PhotoRequest({ done }: { done: () => void }) {
  const [thought, set] = useState("");
  return (
    <>
      <h2>{m.ch3_photos_request_heading()}</h2>
      <blockquote>{m.ch3_photos_request_quote()}</blockquote>
      <p>{m.ch3_photos_request_lead()}</p>
      <label className="text-caption text-muted-foreground">
        {m.ch3_photos_request_label()}
        <textarea rows={2} value={thought} onChange={(e) => set(e.target.value)} maxLength={160} />
      </label>
      <Next onClick={done}>{m.ch3_photos_request_next()}</Next>
    </>
  );
}

export function PhotoTrial({ want, done }: { want: Want; done: () => void }) {
  const [decision, act] = useState<Want>();
  const [album, open] = useState(false);
  const situation = situations[want];
  const before: readonly Photo[] = situation.photos;
  const station = before.find(({ name }) => name === "駅");
  const less = before.filter((photo) => photo !== station);
  const saved = decision === "remove" ? less : before;
  const ok = saved.filter(({ name }) => name === "駅").length === 1;
  return (
    <>
      <SheetTitle>
        <h2>
          {want === "hide"
            ? m.ch3_photos_trial_heading_first()
            : m.ch3_photos_trial_heading_second()}
        </h2>
        <Badge>{m.ch3_photos_trial_badge()}</Badge>
      </SheetTitle>
      <blockquote>{situation.reply()}</blockquote>
      <b>
        {!decision
          ? m.ch3_photos_trial_label_before()
          : album
            ? m.ch3_photos_trial_label_saved()
            : m.ch3_photos_trial_label_shown()}
      </b>
      <Album photos={!decision ? before : album ? saved : less} />
      {!decision ? (
        <>
          <Button variant="secondary" onClick={() => act("hide")}>
            {m.ch3_photos_trial_action_hide()}
          </Button>
          <Button variant="secondary" onClick={() => act("remove")}>
            {m.ch3_photos_trial_action_remove()}
          </Button>
        </>
      ) : !album ? (
        <>
          <p>{m.ch3_photos_trial_check_prompt()}</p>
          <Next onClick={() => open(true)}>{m.ch3_photos_trial_open_saved()}</Next>
        </>
      ) : ok ? (
        <>
          <Notice good>
            {want === "hide" ? m.ch3_photos_trial_ok_hide() : m.ch3_photos_trial_ok_remove()}
          </Notice>
          <Next onClick={done}>
            {want === "hide"
              ? m.ch3_photos_trial_next_another()
              : m.ch3_photos_trial_next_reflect()}
          </Next>
        </>
      ) : (
        <>
          <Notice>
            {want === "hide" ? m.ch3_photos_trial_ng_hide() : m.ch3_photos_trial_ng_remove()}
          </Notice>
          <Button
            variant="secondary"
            onClick={() => {
              act(undefined);
              open(false);
            }}
          >
            {m.ch3_photos_trial_retry()}
          </Button>
        </>
      )}
      <Hint title={m.ch3_photos_trial_hint_title()}>{m.ch3_photos_trial_hint_body()}</Hint>
    </>
  );
}
