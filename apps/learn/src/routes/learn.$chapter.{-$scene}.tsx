import { ClientOnly, createFileRoute, notFound } from '@tanstack/react-router'
import { Suspense } from 'react'

import { chapters } from '../course'

export const Route = createFileRoute('/learn/$chapter/{-$scene}')({
  loader: ({ params }) => {
    const index = chapters.findIndex((chapter) => chapter.id === params.chapter)
    const chapter = chapters[index]
    if (!chapter || (params.scene && !chapter.pages.some((page) => page === params.scene)))
      throw notFound()
    return { index, title: chapter.title }
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData
          ? loaderData.title + '｜第' + (loaderData.index + 1) + '章 · Nyanbit'
          : 'Nyanbit',
      },
    ],
  }),
  component: Learn,
})

function Learn() {
  const { index } = Route.useLoaderData()
  const chapter = chapters[index]
  if (!chapter) throw notFound()
  const Lesson = chapter.component
  const opening = (
    <div className="entry">
      <h1>{chapter.title}</h1>
      <p>{chapter.goal}</p>
    </div>
  )
  return (
    <ClientOnly fallback={opening}>
      <Suspense fallback={opening}>
        <Lesson key={chapter.id} />
      </Suspense>
    </ClientOnly>
  )
}
