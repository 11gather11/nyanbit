import { createFileRoute } from "@tanstack/react-router";

import { openPage, Page, pageHead } from "../../docs/Page";

export const Route = createFileRoute("/docs/$")({
  component: Opened,
  loader: ({ params: { _splat: path = "" } }) => openPage(path.split("/").filter(Boolean)),
  head: ({ loaderData }) => pageHead(loaderData?.title),
});

function Opened() {
  return <Page {...Route.useLoaderData()} />;
}
