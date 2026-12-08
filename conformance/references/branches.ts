export class Manager {
  redirect() {
    return 1;
  }
}

export function pick(result: any, now: Date) {
  const manager = result ? result.manager : new Manager();
  const fallback = result.manager ?? new Manager();
  const plain = result.manager;
  return [manager, fallback, plain, now];
}
