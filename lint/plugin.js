import noAwaitPerItem from "./rules/no-await-per-item.js";
import noFrameWaitsInBrowserTests from "./rules/no-frame-waits-in-browser-tests.js";
import noHooklessUseFunction from "./rules/no-hookless-use-function.js";
import noManualMemo from "./rules/no-manual-memo.js";
import noPollingLoopInTests from "./rules/no-polling-loop-in-tests.js";
import noRealTimeWaitInTests from "./rules/no-real-time-wait-in-tests.js";
import noTestInLoop from "./rules/no-test-in-loop.js";
import noTestTimeoutOrUnreasonedSkip from "./rules/no-test-timeout-or-unreasoned-skip.js";
import noUnreasonedStateSync from "./rules/no-unreasoned-state-sync.js";
import noWallClockInTests from "./rules/no-wall-clock-in-tests.js";
import requireSuppressionReason from "./rules/require-suppression-reason.js";

export default {
  rules: {
    "no-await-per-item": noAwaitPerItem,
    "no-hookless-use-function": noHooklessUseFunction,
    "no-manual-memo": noManualMemo,
    "no-unreasoned-state-sync": noUnreasonedStateSync,

    "no-real-time-wait-in-tests": noRealTimeWaitInTests,
    "no-polling-loop-in-tests": noPollingLoopInTests,
    "no-wall-clock-in-tests": noWallClockInTests,
    "no-frame-waits-in-browser-tests": noFrameWaitsInBrowserTests,
    "no-test-in-loop": noTestInLoop,
    "no-test-timeout-or-unreasoned-skip": noTestTimeoutOrUnreasonedSkip,
    "require-suppression-reason": requireSuppressionReason,
  },
};
