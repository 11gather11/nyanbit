import { expect, it } from "vite-plus/test";

import { newDesk, operate, type Action } from "./desk.ts";

const after = (...actions: Action[]) => actions.reduce(operate, newDesk());
const write: Action = { type: "write", to: "明日のかばん" };

it("shows a change only after it is saved and the page is loaded again", () => {
  const open: Action[] = [{ type: "run" }, { type: "load" }];
  expect(after(...open, write, { type: "load" }).tab).toBe("明日の持ち物");
  expect(after(...open, write, { type: "save" }).tab).toBe("明日の持ち物");
  expect(after(...open, write, { type: "save" }, { type: "load" }).tab).toBe("明日のかばん");
});

it("keeps showing the page after the server stops, until it is loaded again", () => {
  const stopped: Action[] = [{ type: "run" }, { type: "load" }, { type: "stop" }];
  expect(after(...stopped).tab).toBe("明日の持ち物");
  expect(after(...stopped, { type: "load" }).tab).toBe("refused");
});

it("keeps the saved file when the server starts again", () => {
  const saved: Action[] = [{ type: "run" }, write, { type: "save" }, { type: "stop" }];
  expect(after(...saved, { type: "run" }, { type: "load" }).tab).toBe("明日のかばん");
});
