import { useState } from 'react'

import { Cat, CatFace } from '../components/Cat'
import { CodeBlock } from '../components/CodeBlock'
import { CatNick, CompanionPanel } from '../components/Companion'
import { ContinueLink } from '../components/ContinueLink'
import { Link } from '../components/Link'
import { ThemeToggle } from '../components/ThemeToggle'
import { ui } from '../i18n'
import {
  activities,
  course,
  findActivity,
  mapPath,
  unitLabel,
  units,
  type ActivityId,
} from '../lesson/activities'
import { lessonMarkdownPath, lessonPath } from '../lesson/catalog'
import { firstStepsEn } from '../lesson/firstSteps.en'
import { firstStepsJa } from '../lesson/firstSteps.ja'
import { clearedSet, useSaved } from '../lesson/saved'
import { sequenceJa } from '../lesson/sequence.ja'
import { variablesEn } from '../lesson/variables.en'
import { variablesJa } from '../lesson/variables.ja'
import { useSettings } from '../settings'

const variables = findActivity('variables')
const practice = findActivity('practice')
const eyebrow = (id: ActivityId, detail: string) =>
  `${unitLabel('ja', id)} ・ ${detail} ・ 約${findActivity(id).minutes}分`
const courseLink = `全${units.length}ステージ・${activities.length}課題を見る`

const features = [
  {
    mark: '?',
    title: '予想してから動かす',
    body: 'ボタンを押す前に「どうなる？」を選ぶ。外れても、ヒントを見てもう一度。',
  },
  {
    mark: '↓',
    title: '1行ずつ進む・戻る',
    body: 'コードを1行動かすたびに、名札と箱の中身が変わる。戻れば前の値に。',
  },
  {
    mark: 'AI',
    title: 'いつものAIにそのまま渡せる',
    body: '本文・習ったこと・まだ習っていないことを、確かめてからコピーできる。',
  },
] as const

export function HomePage() {
  const [name, setName] = useState('きなこ')
  const trimmed = name.trim()
  const [settings, updateSettings] = useSettings()
  const cleared = clearedSet(useSaved())

  return (
    <div className="home">
      <header className="site-bar">
        <Link className="brand" href="/">
          <CatFace className="brand-mark" />
          Nyanbit
        </Link>
        <nav className="site-nav" aria-label="サイト">
          <a href="#lessons">最初の課題</a>
          <Link href={mapPath('ja')}>{ui.ja.mapLink}</Link>
          <a href="#about">Nyanbitについて</a>
          <Link href={lessonPath(firstStepsEn)} lang="en">
            English
          </Link>
        </nav>
        <ThemeToggle
          theme={settings.theme}
          choose={(theme) => updateSettings({ theme })}
          labels={ui.ja.theme}
        />
      </header>

      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">猫と学ぶ、はじめてのソフトウェア開発</p>
            <h1 id="hero-title">
              コードのしくみを、
              <br />
              猫と<span className="hl">1行ずつ</span>。
            </h1>
            <p className="lead">
              猫の名前を書き換えたら、どこが変わる？
              予想して、動かして、プログラミングを無料で学べます。
            </p>
            <div className="hero-actions">
              <ContinueLink locale="ja" cleared={cleared} className="btn primary big" />
              <Link className="btn big" href={mapPath('ja')}>
                {courseLink}
              </Link>
            </div>
            <p className="hero-goal">
              コース「{course.title.ja}」のゴールは、{course.goal.ja}こと。
            </p>
            <nav className="hero-ways" aria-labelledby="hero-ways">
              <span id="hero-ways">{ui.ja.map.ways}</span>
              <Link className="text-link" href={`${mapPath('ja')}#troubles`}>
                {ui.ja.map.troubles.title}
              </Link>
              <Link className="text-link" href={`${mapPath('ja')}#skills`}>
                {ui.ja.map.skills.title}
              </Link>
            </nav>
            <p className="hero-sub">
              コードから始めたい人は{' '}
              <a className="text-link" href={lessonPath(variablesJa)}>
                「{variables.name.ja}」へ
              </a>
              {' ・ '}
              <a className="text-link" href={lessonPath(variablesJa) + '#practice'}>
                「{practice.name.ja}」へ
              </a>
            </p>
          </div>

          <div className="hero-play">
            <div className="hero-cat pixel-scene">
              <Cat
                label={trimmed ? `名札に「${trimmed}」と書かれた猫` : '名札が「？」の猫'}
                mood={trimmed ? 'happy' : 'open'}
                name={trimmed || undefined}
                pulseKey={trimmed}
              />
              <CatNick locale="ja" />
            </div>
            <div className="hero-try">
              <label htmlFor="hero-name">名札に名前を書いてみて</label>
              <input
                id="hero-name"
                value={name}
                maxLength={10}
                autoComplete="off"
                onChange={(event) => setName(event.target.value)}
              />
              <section className="hero-code" aria-label="いまのコード">
                <CodeBlock
                  lines={[`let catName = ${JSON.stringify(trimmed)};`]}
                  lineLabel={(n) => `${n}行目`}
                />
              </section>
            </div>
          </div>
        </section>

        <CompanionPanel locale="ja" />

        <section className="project" aria-labelledby="project-title">
          <p className="eyebrow">AIでアプリを作ったことがある人へ</p>
          <h2 id="project-title">名前を変えたのに、投稿だけ古いまま？</h2>
          <p>手元のアプリを使って、画面に出る値がどこから来るか調べてみよう。</p>
          <a className="text-link" href={lessonPath(variablesJa) + '#project'}>
            {variablesJa.project.title} →
          </a>
          <Link className="text-link" href={`${mapPath('ja')}#troubles`}>
            ほかの困りごとから探す →
          </Link>
        </section>
        <section className="features" aria-label="特長">
          {features.map((feature) => (
            <article className="feature" key={feature.title}>
              <span className="feature-mark" aria-hidden="true">
                {feature.mark}
              </span>
              <h2>{feature.title}</h2>
              <p>{feature.body}</p>
            </article>
          ))}
        </section>

        <section className="lessons" id="lessons" aria-labelledby="lessons-title">
          <div className="lessons-head">
            <h2 id="lessons-title">最初の課題</h2>
            <Link className="text-link" href={mapPath('ja')}>
              {courseLink} →
            </Link>
          </div>
          <article className="lesson-card first-card">
            <div className="lesson-card-cat pixel-scene" aria-hidden="true">
              <Cat label="" mood="happy" name={undefined} />
            </div>
            <div className="lesson-card-body">
              <p className="eyebrow">{eyebrow('first-steps', 'コードなし')}</p>
              <h3>{firstStepsJa.title}</h3>
              <p>{firstStepsJa.summary}</p>
              <p className="lesson-goal">
                <strong>学ぶこと</strong> {firstStepsJa.goal}
              </p>
              <div className="lesson-links">
                <Link className="btn primary" href={lessonPath(firstStepsJa)}>
                  なでてみる
                </Link>
                <a className="text-link" href={lessonMarkdownPath(firstStepsJa)}>
                  Markdownで読む
                </a>
              </div>
            </div>
          </article>
          <article className="lesson-card">
            <div className="lesson-card-cat pixel-scene" aria-hidden="true">
              <Cat label="" mood="happy" name={sequenceJa.catName} />
            </div>
            <div className="lesson-card-body">
              <p className="eyebrow">{eyebrow('sequence', 'コードなし')}</p>
              <h3>{sequenceJa.title}</h3>
              <p>{sequenceJa.summary}</p>
              <p className="lesson-goal">
                <strong>学ぶこと</strong> {sequenceJa.goal}
              </p>
              <div className="lesson-links">
                <Link className="btn primary" href={lessonPath(sequenceJa)}>
                  並べ替えてみる
                </Link>
                <a className="text-link" href={lessonMarkdownPath(sequenceJa)}>
                  Markdownで読む
                </a>
              </div>
            </div>
          </article>
          <article className="lesson-card">
            <div className="lesson-card-cat pixel-scene" aria-hidden="true">
              <Cat label="" mood="wow" name="きなこ" toy="yarn" />
            </div>
            <div className="lesson-card-body">
              <p className="eyebrow">{eyebrow('variables', 'コードを読む')}</p>
              <h3>{variablesJa.title}</h3>
              <p>{variablesJa.summary}</p>
              <p className="lesson-goal">
                <strong>学ぶこと</strong> {variablesJa.goal}
              </p>
              <div className="lesson-links">
                <Link className="btn primary" href={lessonPath(variablesJa)}>
                  日本語ではじめる
                </Link>
                <Link className="btn ghost" href={lessonPath(variablesEn)} lang="en">
                  Start in English
                </Link>
                <a className="text-link" href={lessonPath(variablesJa) + '#practice'}>
                  自分で書く練習へ
                </a>
                <a className="text-link" href={lessonMarkdownPath(variablesJa)}>
                  Markdownで読む
                </a>
              </div>
            </div>
          </article>
        </section>

        <section className="about" id="about" aria-labelledby="about-title">
          <h2 id="about-title">育てたい力</h2>
          <blockquote>
            将来、AIが今よりはるかに賢くなったとしても、新しい技術を理解し、使いこなし、自分で判断できる人を育てる。
          </blockquote>
          <p>
            卒業するときには、身近な人の困りごとを一つ選び、AIと一緒に自分でもコードを書いて、実際に使ってもらえるアプリを作ります。誰の何が楽になったか、なぜそう動くか、どう確かめたかを自分の言葉で話せることを大切にしています。
          </p>
        </section>
      </main>
    </div>
  )
}
