import { DurableObject } from "cloudflare:workers";

const DAILY_LIMIT = 50;

type Usage = { day: string; count: number };

export class DailyBudget extends DurableObject {
  hasRoom(): boolean {
    return this.today().count < DAILY_LIMIT;
  }

  reserve(): boolean {
    const { day, count } = this.today();
    if (count >= DAILY_LIMIT) return false;
    this.ctx.storage.kv.put<Usage>("usage", { day, count: count + 1 });
    return true;
  }

  private today(): Usage {
    const day = new Date().toISOString().slice(0, 10);
    const usage = this.ctx.storage.kv.get<Usage>("usage");
    return usage?.day === day ? usage : { day, count: 0 };
  }
}
