import { useState } from "react";

export type Task = { id: number; name: string };

/** 帰る前にすること。それぞれにメモを書ける */
export function Checklist({ first }: { first: Task[] }) {
  const [tasks, setTasks] = useState(first);

  return (
    <ul>
      {tasks.map((task) => (
        <li key={task.id}>
          {task.name}
          <input aria-label={`${task.name}のメモ`} />
          <button
            onClick={() => setTasks(tasks.filter(({ id }) => id !== task.id))}
            aria-label={`${task.name}を終える`}
          >
            終えた
          </button>
        </li>
      ))}
    </ul>
  );
}
