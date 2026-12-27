import { useState } from "react";

export type Task = { id: number; name: string };

/** 帰る前にすること。それぞれにメモを書ける */
export function Checklist({ first }: { first: Task[] }) {
  const [tasks, setTasks] = useState(first);

  function finish(index: number) {
    tasks.splice(index, 1);
    setTasks([...tasks]);
  }

  return (
    <ul>
      {tasks.map((task, index) => (
        <li key={index}>
          {task.name}
          <input aria-label={`${task.name}のメモ`} />
          <button onClick={() => finish(index)} aria-label={`${task.name}を終える`}>
            終えた
          </button>
        </li>
      ))}
    </ul>
  );
}
