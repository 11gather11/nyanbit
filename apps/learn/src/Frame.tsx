import { m } from "$paraglide/messages";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  CircleHelp,
  House,
  List,
  RotateCcw,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { cn } from "@/lib/utils";

import { lessonPath, chapters, chaptersIn, parts, partOf, type Chapter } from "./course";
import { Illustration } from "./Illustration";
import type { Navigation } from "./progress";
import { Brand } from "./Site";

type DialogName = "contents" | "help" | "restart" | "replace";
type Props = {
  nav: Navigation;
  stage: number;
  title: ReactNode;
  intro: ReactNode;
  tip?: ReactNode;
  /** 見比べる物が多い場面で、左の説明を上に移して実習の幅を広げる */
  wide?: boolean;
  pictureOnPhone?: boolean;
  children: ReactNode;
};

export function Next({
  children,
  onClick,
  disabled = false,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <Button disabled={disabled} onClick={onClick}>
      {children}
      <ArrowRight aria-hidden size={21} />
    </Button>
  );
}

export function NextChapter({ id }: { id: Chapter }) {
  const index = chapters.findIndex((c) => c.id === id);
  return (
    <Link className={buttonVariants()} to={lessonPath} params={{ chapter: id, scene: undefined }}>
      {m.frame_next_chapter({ number: index + 1 })}
      <ArrowRight aria-hidden size={21} />
    </Link>
  );
}

export function Hint({
  children,
  title = m.frame_hint_default_title(),
}: {
  children: ReactNode;
  title?: string;
}) {
  return (
    <details className="group [&+*]:-mt-[0.2rem]">
      <summary className="flex min-h-[44px] w-fit items-center gap-hint-icon text-hint-size font-semibold text-primary hover:text-primary-strong hover:underline [&::-webkit-details-marker]:hidden">
        <CircleHelp aria-hidden size={17} />
        {title}
        <ChevronRight aria-hidden className="group-open:rotate-90" size={17} />
      </summary>
      <div className="rounded-panel bg-hint px-4 py-hint-y text-hint-body [&_a]:mt-[0.55rem]">
        {children}
      </div>
    </details>
  );
}

export function Notice({ children, good = false }: { children: ReactNode; good?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const notice = ref.current;
    if (!notice || !children) return;
    const next = notice.nextElementSibling;
    const showNext =
      next &&
      next.matches('[data-variant="default"]') &&
      next.getBoundingClientRect().bottom - notice.getBoundingClientRect().top < window.innerHeight;
    const target = showNext ? next : notice;
    target.scrollIntoView({ block: "nearest" });
  }, [children]);
  return (
    <Callout ref={ref} variant={good ? "success" : "default"} role="status">
      {children}
    </Callout>
  );
}

function Arrival({ heading }: { heading: RefObject<HTMLHeadingElement | null> }) {
  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [heading]);
  return null;
}

function NavButton({
  icon: Icon,
  size,
  divided = false,
  children,
  onClick,
}: {
  icon: LucideIcon;
  size: number;
  divided?: boolean;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      className={cn(
        "flex items-center gap-nav-icon px-nav-item text-nav-size text-nav hover:text-primary-strong hover:underline squeezed:whitespace-nowrap",
        divided &&
          "before:relative before:-left-[1.06rem] before:h-[17px] before:w-px before:bg-nav-divider tablet:before:hidden",
      )}
      onClick={onClick}
    >
      <Icon aria-hidden className="small:w-[17px]" size={size} />
      {children}
    </button>
  );
}

export function Frame({
  nav,
  stage,
  title,
  intro,
  tip,
  wide = false,
  pictureOnPhone = true,
  children,
}: Props) {
  const [iteration, setIteration] = useState(0);
  const [panel, setPanel] = useState<DialogName>("contents");
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const currentIndex = chapters.findIndex((c) => c.id === nav.id);
  const chapter = chapters[currentIndex] ?? chapters[0];
  const last = useRef({ time: 0, x: 0, y: 0 });
  const current = chapter.stages[stage - 1];
  const part = partOf(nav.id);
  function show(which: DialogName) {
    setPanel(which);
    dialog.current?.showModal();
  }
  function hide() {
    dialog.current?.close();
  }
  function guard(e: MouseEvent) {
    if (e.detail === 0 || !(e.target instanceof Element) || !e.target.closest("button,a,summary"))
      return;
    const { time, x, y } = last.current;
    if (e.timeStamp - time < 300 && Math.hypot(x - e.clientX, y - e.clientY) < 8 && time) {
      e.stopPropagation();
      e.preventDefault();
      return;
    }
    last.current = { time: e.timeStamp, x: e.clientX, y: e.clientY };
  }
  return (
    <div
      className="@container flex min-h-svh flex-col"
      data-chapter={nav.id}
      onClickCapture={guard}
    >
      <header className="mx-auto flex min-h-[98px] w-page items-center justify-between gap-3 tablet:min-h-[72px] phone:min-h-[64px] small:min-h-[54px] tiny:flex-wrap tiny:gap-0 squeezed:flex-wrap squeezed:gap-topbar-squeezed squeezed:py-topbar-squeezed-y">
        <div className="flex items-center">
          <Brand />
          <span className="ml-[0.8rem] border-l-1 border-part-divider pl-5 font-part text-part font-semibold tracking-part text-muted-foreground tablet:hidden">
            {m.course_part_heading({ number: part.number, title: part.title })}
          </span>
        </div>
        <div className="flex items-center gap-nav squeezed:ml-auto">
          <NavButton icon={List} size={20} onClick={() => show("contents")}>
            {m.frame_nav_contents()}
          </NavButton>
          <NavButton icon={CircleHelp} size={19} divided onClick={() => show("help")}>
            {m.frame_nav_help()}
          </NavButton>
        </div>
      </header>
      {nav.mode !== "local" && (
        <div
          className="mx-auto w-page rounded-warning bg-warning px-4 py-warning-y text-warning-size"
          data-slot="record-status"
          role="status"
        >
          {nav.mode === "memory" ? (
            m.frame_record_memory()
          ) : (
            <>
              {nav.mode === "invalid" ? m.frame_record_invalid() : m.frame_record_conflict()}
              <Button variant="inline" onClick={() => show("replace")}>
                {m.frame_record_choose()}
              </Button>
            </>
          )}
        </div>
      )}
      <main
        className={cn(
          "mx-auto my-auto grid w-page grid-cols-[0.88fr_1.12fr] items-center gap-workspace pt-workspace-top pb-workspace-bottom tablet:my-0 tablet:grid-cols-[minmax(0,1fr)]",
          wide && "my-0 grid-cols-[minmax(0,1fr)] gap-4 pt-0",
        )}
      >
        <div
          className={cn(
            "min-w-0 pr-story-end pb-4 pl-story-start tablet:pb-0",
            pictureOnPhone &&
              "tablet:grid tablet:grid-cols-[minmax(0,1fr)_33%] tablet:items-center",
            wide && "pb-0",
          )}
        >
          <div
            className="flex items-center gap-kicker text-kicker font-bold text-primary tablet:col-span-full"
            data-slot="kicker"
          >
            <BookOpen aria-hidden size={18} />
            <span>{m.frame_chapter_number({ number: currentIndex + 1 })}</span>
            <i className="mx-[0.08rem] size-[4px] rounded-full bg-current" />
            {chapter.title}
          </div>
          <h1 className="tiny:col-span-full squeezed:col-span-full" ref={heading} tabIndex={-1}>
            {title}
          </h1>
          {intro && (
            <div
              className={cn(
                "max-w-[25em] text-intro font-medium text-foreground-soft tablet:col-span-full tablet:max-w-none phone:[&_br]:hidden",
                wide && "max-w-none",
              )}
            >
              {intro}
            </div>
          )}
          {!wide && (
            <div className={pictureOnPhone ? "contents" : "tablet:hidden"}>
              <Illustration chapter={nav.id} />
            </div>
          )}
        </div>
        <div className="relative min-w-0">
          <div className="notebook">
            <div className="binding" aria-hidden>
              {Array.from({ length: 9 }, (_, i) => (
                <i key={i} />
              ))}
            </div>
            <div
              className="stage"
              role="group"
              aria-label={m.frame_stage_label({
                chapter: currentIndex + 1,
                stage,
                name: current ?? "",
              })}
            >
              <span>{current}</span>
              <div className="segments" aria-hidden>
                {chapter.stages.map((name, i) => (
                  <i key={name} className={i < stage ? "filled" : ""} />
                ))}
              </div>
            </div>
            <div
              className="flex min-w-0 animate-appear flex-col gap-sheet small:text-sheet motion-reduce:animate-none"
              data-slot="sheet"
              key={nav.step + ":" + iteration}
            >
              {children}
            </div>
          </div>
          <div className="mt-[1.32rem] flex min-h-[2.7rem] items-center justify-between gap-subnav text-subnav text-muted-foreground tablet:mt-[1.1rem] small:mt-[0.91rem]">
            {nav.back ? (
              <Button variant="back" onClick={nav.back}>
                <ArrowLeft aria-hidden size={17} />
                {m.frame_back()}
              </Button>
            ) : currentIndex > 0 ? (
              <Link
                className={buttonVariants({ variant: "back" })}
                to={lessonPath}
                params={{ chapter: chapters[currentIndex - 1]?.id ?? nav.id, scene: undefined }}
              >
                <ArrowLeft aria-hidden size={17} />
                {m.frame_prev_chapter()}
              </Link>
            ) : null}
            {tip && <div className="mx-auto text-tip">{tip}</div>}
          </div>
        </div>
      </main>
      <dialog ref={dialog} aria-labelledby="dialog-title">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-dialog-title" id="dialog-title">
            {
              {
                contents: m.frame_dialog_contents(),
                help: m.frame_dialog_help(),
                restart: m.frame_dialog_restart(),
                replace: m.frame_dialog_replace(),
              }[panel]
            }
          </h2>
          <Button variant="close" aria-label={m.frame_dialog_close()} onClick={hide}>
            <X aria-hidden size={21} />
          </Button>
        </div>
        {panel === "contents" && (
          <>
            <p>{m.frame_contents_lead()}</p>
            {parts
              .filter((unit) => chaptersIn(unit.number).length > 0)
              .map((unit) => (
                <div key={unit.number}>
                  <h3 className="mt-[1.15rem] text-primary">
                    {m.course_part_heading({ number: unit.number, title: unit.title })}
                  </h3>
                  <nav
                    aria-label={m.course_part_chapters_label({ number: unit.number })}
                    className="mt-[0.59rem] mb-[0.9rem] grid gap-choice-chapter"
                  >
                    {chapters.map(
                      (item, index) =>
                        item.part === unit.number && (
                          <Link
                            className="flex items-center gap-chapter rounded-control border border-border px-chapter-x py-chapter-y text-inherit no-underline hover:border-primary hover:bg-secondary-hover aria-[current]:border-current-border aria-[current]:bg-current-page aria-[current]:hover:border-primary aria-[current]:hover:bg-secondary-hover"
                            key={item.id}
                            to={lessonPath}
                            params={{ chapter: item.id, scene: undefined }}
                            aria-current={item === chapter ? "page" : undefined}
                            onClick={hide}
                          >
                            <span className="px-1 text-chapter font-chapter text-primary">
                              {index + 1}
                            </span>
                            <span>
                              <b>{item.title}</b>
                              {item === chapter && (
                                <em className="ml-[0.6em] inline-block text-chapter-now text-primary not-italic">
                                  {m.frame_contents_current()}
                                </em>
                              )}
                              <small className="mt-[0.2em] block text-chapter-goal">
                                {item.goal}
                              </small>
                            </span>
                            <ChevronRight aria-hidden className="ml-auto" size={18} />
                          </Link>
                        ),
                    )}
                  </nav>
                </div>
              ))}
            <Link className={buttonVariants({ variant: "back" })} to="/course">
              {m.frame_contents_all_course()}
            </Link>
            <Button variant="text" onClick={() => setPanel("restart")}>
              <RotateCcw size={16} aria-hidden />
              {m.frame_contents_restart()}
            </Button>
          </>
        )}
        {panel === "help" && (
          <div className="flex min-w-0 flex-col gap-sheet small:text-sheet">
            <h3>{m.frame_help_click_title()}</h3>
            <p>{m.frame_help_click_body()}</p>
            <h3>{m.frame_help_scroll_title()}</h3>
            <p>{m.frame_help_scroll_body()}</p>
            <h3>{m.frame_help_lost_title()}</h3>
            <p>{m.frame_help_lost_body()}</p>
            <h3>{m.frame_help_pause_title()}</h3>
            <p>
              {nav.mode === "local" ? m.frame_help_pause_local() : m.frame_help_pause_ephemeral()}
            </p>
            <Button variant="secondary" onClick={hide}>
              <Check aria-hidden size={18} />
              {m.frame_help_back()}
            </Button>
          </div>
        )}
        {panel === "restart" && (
          <div className="flex min-w-0 flex-col gap-sheet small:text-sheet">
            <p>{m.frame_restart_body({ title: chapter.title })}</p>
            <Button
              onClick={() => {
                hide();
                nav.restart();
                setIteration((n) => n + 1);
              }}
            >
              <RotateCcw aria-hidden size={18} />
              {m.frame_restart_confirm({ number: currentIndex + 1 })}
            </Button>
            <Button variant="secondary" onClick={hide}>
              {m.frame_restart_cancel()}
            </Button>
          </div>
        )}
        {panel === "replace" && (
          <div className="flex min-w-0 flex-col gap-sheet small:text-sheet">
            <p>{m.frame_replace_body()}</p>
            <Button
              variant="secondary"
              onClick={() => {
                hide();
                nav.saveHere();
              }}
            >
              {m.frame_replace_overwrite()}
            </Button>
            {nav.mode === "conflict" && (
              <Button variant="secondary" onClick={() => location.replace("/learn/" + nav.id)}>
                <House aria-hidden size={18} />
                {m.frame_replace_discard()}
              </Button>
            )}
            <Button variant="text" onClick={hide}>
              {m.frame_replace_cancel()}
            </Button>
          </div>
        )}
      </dialog>
      <Arrival key={nav.id + ":" + nav.step + ":" + iteration} heading={heading} />
    </div>
  );
}
