import { m } from "$paraglide/messages";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";

import { chapterNumber, chaptersIn, lessonPath, parts } from "../course";
import { Site } from "../Site";

export const Route = createFileRoute("/course")({
  head: () => ({ meta: [{ title: m.route_course_page_title() }] }),
  component: Course,
});

/** 読む教材（/docs）だけがある章の、最後の番号 */
const lastReadable = 10;

/** 部ごとの、最初の章の番号 */
const firstNumbers = parts.map((_, index) =>
  parts
    .slice(0, index)
    .reduce((sum, part) => sum + chaptersIn(part.number).length + part.planned.length, 1),
);

function Course() {
  return (
    <Site>
      <div className="pt-6 tablet:pt-2">
        <h1>
          <mark>{m.route_course_heading()}</mark>
        </h1>
        <p className="max-w-[38em] text-intro font-medium text-foreground-soft">
          {m.route_course_intro()}
        </p>
      </div>
      {parts.map((part, index) => {
        const open = chaptersIn(part.number);
        const first = (firstNumbers[index] ?? 1) + open.length;
        return (
          <section className="grid gap-lab" key={part.number}>
            <h2>{m.course_part_heading({ number: part.number, title: part.title })}</h2>
            <p>{part.goal}</p>
            {open.length > 0 && (
              <nav
                className="grid gap-choice-chapter"
                aria-label={m.course_part_chapters_label({ number: part.number })}
              >
                {open.map((chapter) => (
                  <Link
                    className="flex items-center gap-chapter rounded-control border border-border bg-card px-chapter-x py-chapter-y text-inherit no-underline hover:border-primary hover:bg-secondary-hover"
                    key={chapter.id}
                    to={lessonPath}
                    params={{ chapter: chapter.id, scene: undefined }}
                  >
                    <span className="px-1 text-chapter font-chapter text-primary">
                      {chapterNumber(chapter.id)}
                    </span>
                    <span>
                      <b>{chapter.title}</b>
                      <small className="mt-[0.2em] block text-chapter-goal">{chapter.goal}</small>
                    </span>
                    <ChevronRight aria-hidden className="ml-auto" size={18} />
                  </Link>
                ))}
              </nav>
            )}
            {part.planned.length > 0 && (
              <h3 className="mt-2 text-muted-foreground">
                {first <= lastReadable
                  ? m.route_course_readable_heading()
                  : m.route_course_planned_heading()}
              </h3>
            )}
            {part.planned.length > 0 && (
              <ol className="m-0 list-none p-0 text-muted-foreground">
                {part.planned.map((title, i) => (
                  <li className="flex gap-chapter px-chapter-x py-1" key={title}>
                    <span className="min-w-[1.6em] text-center">{first + i}</span>
                    {first + i <= lastReadable ? (
                      <a href={`/docs/chapter-${first + i}`}>{title}</a>
                    ) : (
                      <span>{title}</span>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </section>
        );
      })}
    </Site>
  );
}
