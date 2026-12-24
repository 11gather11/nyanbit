import { ClientOnly, createFileRoute, Navigate } from "@tanstack/react-router";

import { lessonPath, startAt } from "../course";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <ClientOnly
      fallback={
        <div className="mx-auto my-[16vh] max-w-[34rem] p-6">
          <h1>Nyanbit</h1>
          <p>持ち物メモで学ぶ、はじめてのPCとAI</p>
        </div>
      }
    >
      <Resume />
    </ClientOnly>
  );
}

function Resume() {
  return <Navigate to={lessonPath} params={{ chapter: startAt() }} replace />;
}
