import { ArrowRight } from 'lucide-react'
import { useState } from 'react'

import { Cat } from '../components/Cat'
import { CodeBlock } from '../components/CodeBlock'
import { CatNick, CompanionPanel } from '../components/Companion'
import { ContinueLink } from '../components/ContinueLink'
import { Link } from '../components/Link'
import { Breakfast } from '../first-job/Cafe'
import { ui } from '../i18n'
import { activities, course, findActivity, mapPath, unitLabel, units } from '../lesson/activities'
import { lessonMarkdownPath, lessonPath } from '../lesson/catalog'
import { firstStepsEn } from '../lesson/firstSteps.en'
import { firstStepsJa } from '../lesson/firstSteps.ja'
import { clearedSet, useSaved } from '../lesson/saved'
import { sequenceEn } from '../lesson/sequence.en'
import { sequenceJa } from '../lesson/sequence.ja'
import type { Locale } from '../lesson/types'
import { variablesEn } from '../lesson/variables.en'
import { variablesJa } from '../lesson/variables.ja'
import { FirstProject } from '../notebook/FirstProject'
import { Header } from '../notebook/Header'
import { StudioBanner } from '../studio/Guide'

export function HomePage({ locale }: { readonly locale: Locale }) {
  const ja = locale === 'ja'
  const [typed, setName] = useState<string>()
  const name = typed ?? (ja ? 'きなこ' : 'Kinako')
  const trimmed = name.trim()
  const cleared = clearedSet(useSaved())
  const t = ui[locale]
  const variables = ja ? variablesJa : variablesEn
  const courseLink = ja
    ? `全${units.length}ステージ・${activities.length}課題を見る`
    : `See all ${activities.length} activities in ${units.length} stages`
  const lessons = [
    {
      activity: findActivity('first-steps'),
      lesson: ja ? firstStepsJa : firstStepsEn,
      name: undefined,
      start: ja ? 'なでてみる' : 'Pet the cat',
    },
    {
      activity: findActivity('sequence'),
      lesson: ja ? sequenceJa : sequenceEn,
      name: (ja ? sequenceJa : sequenceEn).catName,
      start: ja ? '並べ替えてみる' : 'Reorder the steps',
    },
    {
      activity: findActivity('variables'),
      lesson: variables,
      name: ja ? 'きなこ' : 'Kinako',
      start: ja ? '日本語ではじめる' : 'Start in English',
    },
  ]
  return (
    <div className="home">
      <Header locale={locale} page="home" />
      <main>
        <section className="fj-welcome" aria-labelledby="first-job-title">
          <div>
            <p className="nb-overline">
              <span className="nb-spark" aria-hidden="true" />
              {ja ? '絵と声で、ひとつずつ' : 'Try it in pictures. No typing.'}
            </p>
            <h1 id="first-job-title">
              {ja ? (
                <>
                  猫と学ぶ、
                  <br />
                  <span className="hl">AIとネット</span>のしくみ
                </>
              ) : (
                <>
                  Explore <span className="hl">AI and the web</span> with Mochi
                </>
              )}
            </h1>
            <p>
              {ja ? (
                <>
                  猫にごはんをあげたこと、
                  <br />
                  次の当番にどう伝える？
                </>
              ) : (
                'You fed the café cat. How will the next person know?'
              )}
            </p>
          </div>
          <div className="fj-welcome-art">
            <Breakfast eaten={false} />
          </div>
          <Link href={`/${locale}/first/`} className="fj-start">
            {ja ? 'もちの朝ごはんを始める' : 'Start breakfast for Mochi'}{' '}
            <ArrowRight aria-hidden="true" size={21} />
          </Link>
        </section>
        <FirstProject locale={locale} />
        <StudioBanner locale={locale} />
        <section className="hero" aria-labelledby="hero-title" id="course">
          <div className="hero-copy">
            <p className="eyebrow">{ja ? '猫と暮らす練習コース' : 'Practice with a cat'}</p>
            <h2 id="hero-title">
              {ja ? 'コードのしくみを、猫と1行ずつ。' : 'Learn to code, one line at a time.'}
            </h2>
            <p className="lead">
              {ja
                ? '名前を書き換えたら、どこが変わる？　予想して、動かして、結果を見比べよう。'
                : 'What changes when you rename the cat? Take a guess, try it and compare.'}
            </p>
            <div className="hero-actions">
              <ContinueLink locale={locale} cleared={cleared} className="btn primary big" />
              <Link className="btn big" href={mapPath(locale)}>
                {courseLink}
              </Link>
            </div>
            <nav className="hero-ways" aria-label={t.map.ways}>
              <Link className="text-link" href={`${mapPath(locale)}#troubles`}>
                {t.map.troubles.title}
              </Link>
              <Link className="text-link" href={`${mapPath(locale)}#skills`}>
                {t.map.skills.title}
              </Link>
            </nav>
            <p className="hero-sub">
              {ja ? 'コードから始めたい人は ' : 'Ready for code? '}
              <Link className="text-link" href={lessonPath(variables)}>
                {ja
                  ? `「${findActivity('variables').name.ja}」へ`
                  : findActivity('variables').name.en}
              </Link>
              {' ・ '}
              <Link className="text-link" href={lessonPath(variables) + '#practice'}>
                {ja
                  ? `「${findActivity('practice').name.ja}」へ`
                  : findActivity('practice').name.en}
              </Link>
            </p>
          </div>

          <div className="hero-play">
            <div className="hero-cat pixel-scene">
              <Cat
                label={
                  ja
                    ? `名札に「${trimmed || '?'}」と書かれた猫`
                    : `Cat wearing a tag that says “${trimmed || '?'}”`
                }
                mood={trimmed ? 'happy' : 'open'}
                name={trimmed || undefined}
                pulseKey={trimmed}
              />
              <CatNick locale={locale} />
            </div>
            <div className="hero-try">
              <label htmlFor="hero-name">
                {ja ? '名札に名前を書いてみて' : 'Try a name on the tag'}
              </label>
              <input
                id="hero-name"
                value={name}
                maxLength={10}
                autoComplete="off"
                onChange={(event) => setName(event.target.value)}
              />
              <section className="hero-code" aria-label={ja ? 'いまのコード' : 'Current code'}>
                <CodeBlock
                  lines={[`let catName = ${JSON.stringify(trimmed)};`]}
                  lineLabel={(n) => (ja ? `${n}行目` : `Line ${n}`)}
                />
              </section>
            </div>
          </div>
        </section>

        <CompanionPanel locale={locale} />
        <section className="project" aria-labelledby="project-title">
          <p className="eyebrow">
            {ja ? 'AIでアプリを作ったことがある人へ' : 'Built an app with AI?'}
          </p>
          <h2 id="project-title">
            {ja
              ? '名前を変えたのに、投稿だけ古いまま？'
              : 'Changed a name but posts still show the old one?'}
          </h2>
          <p>
            {ja
              ? '手元のアプリを使って、画面に出る値がどこから来るか調べてみよう。'
              : 'Trace where a value on the screen comes from in your own app.'}
          </p>
          <Link className="text-link" href={lessonPath(variables) + '#project'}>
            {variables.project.title} →
          </Link>
          <Link className="text-link" href={`${mapPath(locale)}#troubles`}>
            {ja ? 'ほかの困りごとから探す' : 'Explore other problems'} →
          </Link>
        </section>

        <section className="lessons" id="lessons" aria-labelledby="lessons-title">
          <div className="lessons-head">
            <h2 id="lessons-title">{ja ? '最初の課題' : 'First activities'}</h2>
            <Link className="text-link" href={mapPath(locale)}>
              {courseLink} →
            </Link>
          </div>
          {lessons.map(({ activity, lesson, name, start }) => {
            return (
              <article className="lesson-card" key={lesson.slug}>
                <div className="lesson-card-cat pixel-scene" aria-hidden="true">
                  <Cat
                    label=""
                    mood={lesson === variables ? 'wow' : 'happy'}
                    name={name}
                    toy={lesson === variables ? 'yarn' : undefined}
                  />
                </div>
                <div className="lesson-card-body">
                  <p className="eyebrow">
                    {unitLabel(locale, activity.id)} ・{' '}
                    {activity.code === 'none'
                      ? ja
                        ? 'コードなし'
                        : 'No code'
                      : ja
                        ? 'コードを読む'
                        : 'Read code'}{' '}
                    ・ {ja ? `約${activity.minutes}分` : `${activity.minutes} min`}
                  </p>
                  <h3>{lesson.title}</h3>
                  <p>{lesson.summary}</p>
                  <p className="lesson-goal">
                    <strong>{ja ? '学ぶこと' : 'Goal'}</strong> {lesson.goal}
                  </p>
                  <div className="lesson-links">
                    <Link className="btn primary" href={lessonPath(lesson)}>
                      {start}
                    </Link>
                    {lesson === variables && (
                      <>
                        <Link
                          className="btn ghost"
                          href={lessonPath(ja ? variablesEn : variablesJa)}
                          lang={t.otherLanguage.locale}
                        >
                          {ja ? 'Start in English' : '日本語ではじめる'}
                        </Link>
                        <Link className="text-link" href={lessonPath(variables) + '#practice'}>
                          {ja ? '自分で書く練習へ' : 'Practice writing code'}
                        </Link>
                      </>
                    )}
                    <a className="text-link" href={lessonMarkdownPath(lesson)}>
                      {ja ? 'Markdownで読む' : 'Read in Markdown'}
                    </a>
                  </div>
                </div>
              </article>
            )
          })}
        </section>

        <section className="about" id="about" aria-labelledby="about-title">
          <h2 id="about-title">{ja ? '育てたい力' : 'What we want you to learn'}</h2>
          <blockquote>
            {ja
              ? '将来、AIが今よりはるかに賢くなったとしても、新しい技術を理解し、使いこなし、自分で判断できる人を育てる。'
              : 'As AI advances, learn how to understand new tools, use them and make your own decisions.'}
          </blockquote>
          <p>
            {ja
              ? '使う人に、何に困っているか聞く。わからないことはAIに聞き直す。提案が役立つかは、条件を変えて自分で試す。猫のお世話から、エンジニアの仕事を体験できます。'
              : 'Start with a cat who needs breakfast. Ask someone what they need, get AI to explain an idea, then change one thing and try again. These are skills engineers use every day.'}
          </p>
          <p>
            {ja ? '猫の練習コース' : 'Cat course'} · {t.map.goal(course.goal[locale])}
          </p>
        </section>
      </main>
    </div>
  )
}
