import { m } from "$paraglide/messages";
import { lazy, Suspense, type ComponentProps } from "react";

const Editor = lazy(() => import("./Editor"));

/** コードを書く欄。残したコードを読み終わる前に開くと、見本が一瞬出てから入れ替わる */
export function CodeField({
  ready,
  ...editor
}: ComponentProps<typeof Editor> & { ready: boolean }) {
  const loading = <p role="status">{m.docs_play_loading()}</p>;
  return ready ? (
    <Suspense fallback={loading}>
      <Editor {...editor} />
    </Suspense>
  ) : (
    loading
  );
}
