import { m } from "$paraglide/messages";
import { ClientOnly, createFileRoute, notFound } from "@tanstack/react-router";
import { Suspense } from "react";

import { chapters } from "../course";

export const Route = createFileRoute("/learn/$chapter/{-$scene}")({
  loader: ({ params }) => {
    const index = chapters.findIndex(
      (chapter) =>
        chapter.id === params.chapter &&
        (!params.scene ||
          [...chapter.pages, ...("retired" in chapter ? chapter.retired : [])].some(
            (page) => page === params.scene,
          )),
    );
    if (index === -1) notFound({ throw: true });
    return { index, title: chapters[index]?.title };
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData?.title
          ? m.route_learn_page_title({ title: loaderData.title, number: loaderData.index + 1 })
          : m.site_name(),
      },
    ],
  }),
  component: Learn,
});

function Learn() {
  const { index } = Route.useLoaderData();
  const chapter = chapters[index];
  if (!chapter) return null;
  const Lesson = chapter.component;
  const opening = (
    <div className="mx-auto my-[16vh] max-w-[34rem] p-6">
      <h1>{chapter.title}</h1>
      <p>{chapter.goal}</p>
    </div>
  );
  return (
    <ClientOnly fallback={opening}>
      <Suspense fallback={opening}>
        <Lesson key={chapter.id} />
      </Suspense>
    </ClientOnly>
  );
}
