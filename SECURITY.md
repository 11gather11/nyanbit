# Security policy

[日本語](#日本語)

## Reporting a vulnerability

Please report security issues privately through GitHub: open the [Security tab](https://github.com/11gather11/nyanbit/security) and choose **Report a vulnerability**, or go straight to the [new advisory form](https://github.com/11gather11/nyanbit/security/advisories/new). Do not open a public issue or pull request for a vulnerability.

Helpful details:

- the page or lesson affected, for example `/en/lessons/playground/`
- steps or a small file that shows the problem
- what an attacker could do, and to whom

Examples of what we want to hear about: code in the playground that escapes the browser runtime, a cat name or note that runs as script, or a downloaded game file that makes network requests.

Nyanbit is maintained by one person in their spare time. Reports are read and fixed on a best-effort basis, and you will hear back through the advisory.

## Supported versions

Only the latest commit on `main` and the site built from it are supported.

## 日本語

### 脆弱性の報告

セキュリティの問題は GitHub で非公開に報告してください。[Security タブ](https://github.com/11gather11/nyanbit/security)で **Report a vulnerability** を選ぶか、[報告フォーム](https://github.com/11gather11/nyanbit/security/advisories/new)を直接開いてください。公開の Issue や Pull Request には書かないでください。

あると助かる情報:

- 問題が起きるページやレッスン(例: `/ja/lessons/playground/`)
- 再現する手順や、小さなファイル
- 攻撃者に何ができるか、誰が影響を受けるか

たとえば、プレイグラウンドのコードがブラウザのランタイムの外に出られる、猫の名前やメモがスクリプトとして動く、ダウンロードしたゲームのファイルが通信する、といった問題です。

Nyanbit は 1 人が空き時間に保守しています。報告は可能な範囲で確認・修正し、返信は報告ページで行います。

### 対象バージョン

`main` の最新コミットと、そこからビルドしたサイトだけが対象です。
