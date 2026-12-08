import { Channel, Event, Receipt, Status } from "./events";

export function publish(event: Event, channels: Array<Channel>): Receipt {
  return send(event, channels);
}

export class Outbox {
  status: Status | null = null;
}
