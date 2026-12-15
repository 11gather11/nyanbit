import { Cat } from '../components/Cat'
import { homePath, Link } from '../components/Link'

export function NotFoundPage() {
  return (
    <main className="notfound">
      <div className="notfound-cat pixel-scene">
        <Cat label="首をかしげる猫" mood="hmm" name="404" />
      </div>
      <h1>ページが見つかりません</h1>
      <p lang="en">This page could not be found.</p>
      <Link className="btn primary" href={homePath('ja')}>
        トップへもどる
      </Link>
      <Link className="text-link" href={homePath('en')} lang="en">
        Back to the English home page
      </Link>
    </main>
  )
}
