import { m } from "$paraglide/messages";
import { ClientOnly, createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen } from "lucide-react";

import { SheetTitle } from "@/components/sheet";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { MemoList, PlanCode } from "../chapters/tomorrow/Code";
import { basic, requests, shows } from "../chapters/tomorrow/model";
import { chapterNumber, chaptersIn, lastOpened, lessonPath, parts, type Chapter } from "../course";
import { Illustration } from "../Illustration";
import { Site } from "../Site";

export const Route = createFileRoute("/")({ component: Home });

function Start({ chapter, again }: { chapter: Chapter; again: boolean }) {
  const number = chapterNumber(chapter);
  return (
    <Link
      className={buttonVariants({ variant: "secondary" })}
      to={lessonPath}
      params={{ chapter, scene: undefined }}
    >
      {again ? m.route_home_resume({ number }) : m.route_home_start({ number })}
      <ArrowRight aria-hidden size={21} />
    </Link>
  );
}

function StartOrResume() {
  const last = lastOpened();
  return <Start chapter={last ?? "tomorrow"} again={last !== undefined} />;
}

const { text, plan } = requests.book;

function Home() {
  return (
    <Site>
      <div className="grid grid-cols-[0.95fr_1.05fr] items-center gap-workspace pt-6 tablet:grid-cols-[minmax(0,1fr)] tablet:pt-2">
        <div className="grid min-w-0 gap-sheet">
          <h1>
            {m.route_home_hero_line1()}
            <br />
            <mark>{m.route_home_hero_line2()}</mark>
          </h1>
          <p className="text-intro font-medium text-foreground-soft">{m.route_home_hero_intro()}</p>
          <a className={buttonVariants()} href="/docs/chapter-1">
            <BookOpen aria-hidden size={21} />
            {m.route_home_read()}
          </a>
          <div className="grid min-h-[3.7rem]">
            {/* 記録を読む前に押せると、行き先が途中で変わってしまう */}
            <ClientOnly>
              <StartOrResume />
            </ClientOnly>
          </div>
          <small>{m.route_home_hero_note()}</small>
          <div className="tablet:hidden">
            <Illustration chapter="tomorrow" />
          </div>
        </div>
        <section className="notebook grid min-w-0 gap-sheet">
          <SheetTitle>
            <h2>{m.route_home_memo_title()}</h2>
            <Badge>{m.route_home_memo_badge()}</Badge>
          </SheetTitle>
          <MemoList items={basic} />
          <p>{m.route_home_memo_caption()}</p>
        </section>
      </div>
      <section className="grid gap-sheet">
        <h2>{m.route_home_steps_title()}</h2>
        <ol className="grid list-none grid-cols-3 gap-lab-x p-0 tablet:grid-cols-[minmax(0,1fr)]">
          <li className="grid min-w-0 content-start gap-lab">
            <h3>{m.route_home_step1_title()}</h3>
            <p>{m.route_home_step1_body()}</p>
            <div className="your-line">
              <p>{text}</p>
            </div>
          </li>
          <li className="grid min-w-0 content-start gap-lab">
            <h3>{m.route_home_step2_title()}</h3>
            <p>{m.route_home_step2_body()}</p>
            <PlanCode plan={plan} />
          </li>
          <li className="grid min-w-0 content-start gap-lab">
            <h3>{m.route_home_step3_title()}</h3>
            <p>{m.route_home_step3_body()}</p>
            <MemoList items={basic} shown={(item) => shows(plan, item)} />
          </li>
        </ol>
      </section>
      <section className="grid gap-sheet">
        <h2>{m.route_home_curriculum_title()}</h2>
        <ol className="grid list-none grid-cols-2 gap-x-lab-x gap-y-lab p-0 tablet:grid-cols-[minmax(0,1fr)]">
          {parts.map((part) => (
            <li className="border-t border-border pt-3" key={part.number}>
              <h3>
                {m.course_part_heading({ number: part.number, title: part.title })}
                {chaptersIn(part.number).length === 0 && (
                  <small className="ml-[0.8em] font-medium">{m.route_home_coming_soon()}</small>
                )}
              </h3>
              <p className="text-caption text-muted-foreground">{part.goal}</p>
            </li>
          ))}
        </ol>
        <Link
          className={cn(buttonVariants({ variant: "secondary" }), "w-full max-w-[24rem]")}
          to="/course"
        >
          {m.route_home_view_course()}
        </Link>
      </section>
    </Site>
  );
}
