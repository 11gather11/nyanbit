import { expect, test } from "vite-plus/test";

import { leaveRoom } from "./remark-diagrams";

test("箱のすぐ手前で曲がる線は、矢印の前にまっすぐな線を残す", () => {
  expect(leaveRoom("0,0 0,90 50,90 50,100")).toBe("0,0 0,70 50,70 50,100");
  expect(leaveRoom("100,0 10,0 10,20 0,20")).toBe("100,0 30,0 30,20 0,20");
});

test("短い線は真ん中で曲げ、余裕のある線とまっすぐな線は変えない", () => {
  expect(leaveRoom("0,0 0,35 50,35 50,40")).toBe("0,0 0,20 50,20 50,40");
  expect(leaveRoom("0,0 0,20 50,20 50,100")).toBe("0,0 0,20 50,20 50,100");
  expect(leaveRoom("0,0 100,0")).toBe("0,0 100,0");
});
