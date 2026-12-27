import { useEffect, useState } from "react";

type Ticket = { title: string };

/** 番号の依頼を読み込んで出す。load は、失敗するとエラーになる */
export function Detail({ id, load }: { id: number; load: (id: number) => Promise<Ticket> }) {
  const [ticket, setTicket] = useState<Ticket>();

  useEffect(() => {
    load(id).then(setTicket);
  }, []);

  return <p>{ticket?.title}</p>;
}
