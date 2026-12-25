import { ClientOnly, createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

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
  return (
    <Link className={buttonVariants()} to={lessonPath} params={{ chapter, scene: undefined }}>
      第{chapterNumber(chapter)}章{again ? "の続きから" : "を始める"}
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
            AIと学ぶ、
            <br />
            <mark>はじめてのアプリ開発</mark>
          </h1>
          <p className="text-intro font-medium text-foreground-soft">
            PCもAIもプログラミングも初めての人のための教材です。AIに頼み、返ってきたコードを試して、使うかどうかを自分で決めます。
          </p>
          <div className="grid min-h-[3.7rem]">
            {/* 記録を読む前に押せると、行き先が途中で変わってしまう */}
            <ClientOnly>
              <StartOrResume />
            </ClientOnly>
          </div>
          <small>登録はいりません。第1章はスマホでも進められます。</small>
          <div className="tablet:hidden">
            <Illustration chapter="tomorrow" />
          </div>
        </div>
        <section className="notebook grid min-w-0 gap-sheet">
          <SheetTitle>
            <h2>明日の持ち物</h2>
            <Badge>第1章で直すメモ</Badge>
          </SheetTitle>
          <MemoList items={basic} />
          <p>図書館に返した本が、明日の持ち物に残っています。あなたなら、AIに何と頼みますか？</p>
        </section>
      </div>
      <section className="grid gap-sheet">
        <h2>頼む、読む、自分で決める</h2>
        <ol className="grid list-none grid-cols-3 gap-lab-x p-0 tablet:grid-cols-[minmax(0,1fr)]">
          <li className="grid min-w-0 content-start gap-lab">
            <h3>1　AIに頼む</h3>
            <p>困っていることを、ふつうの言葉で伝えます。</p>
            <div className="your-line">
              <p>{text}</p>
            </div>
          </li>
          <li className="grid min-w-0 content-start gap-lab">
            <h3>2　コードを読む</h3>
            <p>AIが書いたコードの、大事な一か所だけを読みます。</p>
            <PlanCode plan={plan} />
          </li>
          <li className="grid min-w-0 content-start gap-lab">
            <h3>3　試して決める</h3>
            <p>コピーで動かして確かめます。本は消えました。ほかの物でも、うまくいくでしょうか。</p>
            <MemoList items={basic.slice(1)} shown={(item) => shows(plan, item)} />
          </li>
        </ol>
      </section>
      <section className="grid gap-sheet">
        <h2>メモの直しから、仕事のアプリまで</h2>
        <ol className="grid list-none grid-cols-2 gap-x-lab-x gap-y-lab p-0 tablet:grid-cols-[minmax(0,1fr)]">
          {parts.map((part) => (
            <li className="border-t border-border pt-3" key={part.number}>
              <h3>
                第{part.number}部　{part.title}
                {chaptersIn(part.number).length === 0 && (
                  <small className="ml-[0.8em] font-medium">準備中</small>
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
          学習内容を見る
        </Link>
      </section>
    </Site>
  );
}
