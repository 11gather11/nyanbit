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
      第{index + 1}章へ
      <ArrowRight aria-hidden size={21} />
    </Link>
  );
}

export function Hint({
  children,
  title = "ヒントを見る",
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
            第{part.number}部　{part.title}
          </span>
        </div>
        <div className="flex items-center gap-nav squeezed:ml-auto">
          <NavButton icon={List} size={20} onClick={() => show("contents")}>
            もくじ
          </NavButton>
          <NavButton icon={CircleHelp} size={19} divided onClick={() => show("help")}>
            使い方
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
            "この端末には保存できません。ページを閉じるか、読み込み直すと続きが消えます。"
          ) : (
            <>
              {nav.mode === "invalid"
                ? "前の記録を読み取れません。"
                : "別のタブで記録が変わりました。"}
              今の続きはこの画面だけに残ります。
              <Button variant="inline" onClick={() => show("replace")}>
                保存する内容を選ぶ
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
            <span>第{currentIndex + 1}章</span>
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
              aria-label={"第" + (currentIndex + 1) + "章の" + stage + "番目、" + current}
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
                ひとつ戻る
              </Button>
            ) : currentIndex > 0 ? (
              <Link
                className={buttonVariants({ variant: "back" })}
                to={lessonPath}
                params={{ chapter: chapters[currentIndex - 1]?.id ?? nav.id, scene: undefined }}
              >
                <ArrowLeft aria-hidden size={17} />
                前の章へ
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
                contents: "もくじ",
                help: "Nyanbitの使い方",
                restart: "この章をやり直す？",
                replace: "この章の記録",
              }[panel]
            }
          </h2>
          <Button variant="close" aria-label="閉じる" onClick={hide}>
            <X aria-hidden size={21} />
          </Button>
        </div>
        {panel === "contents" && (
          <>
            <p>PCやAIが初めての方は、第1章から始めてみましょう。</p>
            {parts
              .filter((unit) => chaptersIn(unit.number).length > 0)
              .map((unit) => (
                <div key={unit.number}>
                  <h3 className="mt-[1.15rem] text-primary">
                    第{unit.number}部　{unit.title}
                  </h3>
                  <nav
                    aria-label={`第${unit.number}部の章`}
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
                                  今ここ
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
              全6部の学習内容を見る
            </Link>
            <Button variant="text" onClick={() => setPanel("restart")}>
              <RotateCcw size={16} aria-hidden />
              今の章を最初から
            </Button>
          </>
        )}
        {panel === "help" && (
          <div className="flex min-w-0 flex-col gap-sheet small:text-sheet">
            <h3>押すには</h3>
            <p>
              マウスの矢印をボタンの上に重ねて、左側を一度押します。スマホなら指で一度触れます。
            </p>
            <h3>下の続きを見るには</h3>
            <p>マウスの真ん中の輪を手前に回します。スマホでは、画面に指を置いて上に動かします。</p>
            <h3>迷ったときは</h3>
            <p>
              「ひとつ戻る」で前の場面に戻れます。「もくじ」では好きな章を開いたり、今の章をやり直したりできます。
            </p>
            <h3>休むには</h3>
            <p>
              {nav.mode === "local"
                ? "同じ端末の同じブラウザで開くと、今の場面から再開できます。場面の途中で閉じたら、その操作はもう一度試してください。"
                : "今は保存できません。このページを開いたままにしてください。"}
              書いた相談文は章を離れたり、読み込み直したりすると消えます。
            </p>
            <Button variant="secondary" onClick={hide}>
              <Check aria-hidden size={18} />
              学習に戻る
            </Button>
          </div>
        )}
        {panel === "restart" && (
          <div className="flex min-w-0 flex-col gap-sheet small:text-sheet">
            <p>
              このブラウザにある「{chapter.title}
              」の続きと選択を消して、初めに戻ります。ほかの章やPCのファイルはそのままです。
            </p>
            <Button
              onClick={() => {
                hide();
                nav.restart();
                setIteration((n) => n + 1);
              }}
            >
              <RotateCcw aria-hidden size={18} />第{currentIndex + 1}章をやり直す
            </Button>
            <Button variant="secondary" onClick={hide}>
              今のまま続ける
            </Button>
          </div>
        )}
        {panel === "replace" && (
          <div className="flex min-w-0 flex-col gap-sheet small:text-sheet">
            <p>「今の続きで上書き」を押すと、前の記録がこの画面の内容に置き換わります。</p>
            <Button
              variant="secondary"
              onClick={() => {
                hide();
                nav.saveHere();
              }}
            >
              今の続きで上書き
            </Button>
            {nav.mode === "conflict" && (
              <Button variant="secondary" onClick={() => location.replace("/learn/" + nav.id)}>
                <House aria-hidden size={18} />
                今の続きは捨てて保存済みの場所へ
              </Button>
            )}
            <Button variant="text" onClick={hide}>
              上書きせずに閉じる
            </Button>
          </div>
        )}
      </dialog>
      <Arrival key={nav.id + ":" + nav.step + ":" + iteration} heading={heading} />
    </div>
  );
}
