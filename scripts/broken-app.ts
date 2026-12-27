import type { Files } from "./lesson-app.ts";

type Bug = { path: string; right: string; wrong: string };

/** 完成版に仕込む不具合。直し方は、本文の「壊れたアプリを直す」にある */
export const bugs: readonly Bug[] = [
  {
    path: "server/app.ts",
    right: "       left join users as staff on staff.id = tickets.assigned_to\n",
    wrong: "       join users as staff on staff.id = tickets.assigned_to\n",
  },
  {
    path: "server/app.ts",
    right: "case $1 when 'open' then null when 'working' then $2 else assigned_to end",
    wrong: "case $1 when 'open' then assigned_to else $2 end",
  },
  {
    path: "server/app.ts",
    right: "value.length <= 100;",
    wrong: "value.length < 100;",
  },
  {
    path: "server/auth.ts",
    right: "where sessions.token = $1 and sessions.expires_at > now()",
    wrong: "where sessions.token = $1",
  },
  {
    path: "src/TicketForm.tsx",
    right: '    if (!(await add(title, urgent, reason))) return;\n    setTitle("");\n',
    wrong: '    setTitle("");\n    if (!(await add(title, urgent, reason))) return;\n',
  },
  {
    path: "src/tickets.ts",
    right: "    if (a.status !== b.status) {\n",
    wrong:
      "    if (a.urgent !== b.urgent) return a.urgent ? -1 : 1;\n    if (a.status !== b.status) {\n",
  },
];

/** 不具合を入れる。only を渡すと、その番号の不具合だけを入れる */
export function breakApp(files: Files, only?: number): Files {
  const broken = new Map(files);
  for (const [index, { path, right, wrong }] of bugs.entries()) {
    if (only !== undefined && only !== index) continue;
    const code = broken.get(path) ?? "";
    if (code.split(right).length !== 2) throw new Error(`${path} に、直す前の形が見つかりません`);
    broken.set(
      path,
      code.replace(right, () => wrong),
    );
  }
  return broken;
}
