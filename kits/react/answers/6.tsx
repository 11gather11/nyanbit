import { useEffect, useState } from "react";

type Ticket = { title: string };
type Answer = { id: number; ticket?: Ticket };

/** 番号の依頼を読み込んで出す。load は、失敗するとエラーになる */
export function Detail({ id, load }: { id: number; load: (id: number) => Promise<Ticket> }) {
  const [answer, setAnswer] = useState<Answer>();

  useEffect(() => {
    let current = true;
    load(id).then(
      (ticket) => {
        if (current) setAnswer({ id, ticket });
      },
      () => {
        if (current) setAnswer({ id });
      },
    );
    return () => {
      current = false;
    };
  }, [id, load]);

  // 前の番号への返事は、今の番号の画面には出さない
  if (answer?.id !== id) return <p role="status">読み込んでいます</p>;
  if (!answer.ticket) return <p role="alert">読み込めませんでした</p>;
  return <p>{answer.ticket.title}</p>;
}
