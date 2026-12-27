import { useEffect, useState } from "react";

type Ticket = { title: string };
type Props = { id: number; load: (id: number) => Promise<Ticket> };

/** 番号の依頼を読み込んで出す。load は、失敗するとエラーになる */
export function Detail({ id, load }: Props) {
  // 番号が変わったら、別の部品として最初から始める。前の題名は残らない
  return <Loaded key={id} id={id} load={load} />;
}

function Loaded({ id, load }: Props) {
  const [ticket, setTicket] = useState<Ticket>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    load(id).then(
      (loaded) => {
        if (current) setTicket(loaded);
      },
      () => {
        if (current) setFailed(true);
      },
    );
    return () => {
      current = false;
    };
  }, [id, load]);

  if (failed) return <p role="alert">読み込めませんでした</p>;
  if (!ticket) return <p role="status">読み込んでいます</p>;
  return <p>{ticket.title}</p>;
}
