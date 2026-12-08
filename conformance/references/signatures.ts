export function fallback() {
  return 10;
}

export function run(limit: number) {
  return limit;
}

export function handler(limit = fallback()) {
  return run(limit);
}
