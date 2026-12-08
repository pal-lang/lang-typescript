export function dispatch(handlers: Record<string, (order: unknown) => unknown>, order: unknown): unknown {
  return handlers["handle_refund"](order);
}

export class Events {
  @on("refund")
  on_refund(order: unknown): unknown {
    return order;
  }
}
