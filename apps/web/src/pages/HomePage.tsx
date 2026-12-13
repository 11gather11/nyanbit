import { useState } from 'react'

import { Cat } from '../components/Cat'
import { Link } from '../components/Link'
import { CodeLine } from '../components/Rich'
import { lessonMarkdownPath, lessonPath } from '../lesson/catalog'
import { variablesEn } from '../lesson/variables.en'
import { variablesJa } from '../lesson/variables.ja'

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

  return (
    <div className="home">
      <header className="site-bar">
        <Link className="brand" href="/">
          <span className="brand-mark" aria-hidden="true" />
          Nyanbit
        </Link>
        <nav className="site-nav" aria-label="サイト">
          <a href="#lessons">レッスン</a>
          <Link href={lessonPath(variablesEn)} lang="en">
            English
          </Link>
        </nav>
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
              <Link className="btn primary big" href={lessonPath(variablesJa)}>
                レッスン1をはじめる
              </Link>
              <a className="btn ghost big" href="#about">
                Nyanbitについて
              </a>
            </div>
          </div>

          <div className="hero-play">
            <div className="hero-cat">
              <span className="hero-sun" aria-hidden="true" />
              <Cat
                label={trimmed ? `名札に「${trimmed}」と書かれた猫` : '名札が「？」の猫'}
                mood={trimmed ? 'happy' : 'open'}
                name={trimmed || undefined}
                pulseKey={trimmed}
              />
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
              <pre className="hero-code" aria-label="いまのコード">
                <code>
                  <CodeLine code={`let catName = ${JSON.stringify(trimmed)};`} />
                </code>
              </pre>
            </div>
          </div>
        </section>

        <section className="project" aria-labelledby="project-title">
          <p className="eyebrow">AIでアプリを作ったことがある人へ</p>
          <h2 id="project-title">名前を変えたのに、投稿だけ古いまま？</h2>
          <p>手元のアプリを使って、画面に出る値がどこから来るか調べてみよう。</p>
          <a className="text-link" href={lessonPath(variablesJa) + '#project'}>
            {variablesJa.project.title} →
          </a>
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
          <h2 id="lessons-title">レッスン</h2>
          <article className="lesson-card">
            <div className="lesson-card-cat" aria-hidden="true">
              <Cat label="" mood="wow" name="きなこ" toy="yarn" />
            </div>
            <div className="lesson-card-body">
              <p className="eyebrow">レッスン1 ・ 変数 ・ 約5分</p>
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

      <footer className="site-foot">
        <p>Nyanbit ・ 猫と学ぶ無料のWeb教材</p>
      </footer>
    </div>
  )
}
