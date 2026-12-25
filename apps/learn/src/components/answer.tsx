import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";

import { Next, Notice } from "../Frame";

/** 問いの答えを選ぶ。answers の値は違う答えへの返事で、正しい答えは null */
export function Answer({
  answers,
  explain,
  action,
  done,
}: {
  answers: Record<string, string | null>;
  explain: ReactNode;
  action: string;
  done: () => void;
}) {
  const [picked, select] = useState<string>();
  const feedback = picked && answers[picked];
  return (
    <>
      {Object.keys(answers).map((name) => (
        <Button
          variant="secondary"
          key={name}
          aria-pressed={picked === name}
          onClick={() => select(name)}
        >
          {name}
        </Button>
      ))}
      {feedback === null ? (
        <>
          <Notice good>{explain}</Notice>
          <Next onClick={done}>{action}</Next>
        </>
      ) : (
        feedback && <Notice>{feedback}</Notice>
      )}
    </>
  );
}
