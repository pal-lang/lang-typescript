export class Runner {
  run() {
    return 1;
  }
}

export function make(config: unknown): Runner {
  return new Runner();
}

export function stamp() {
  return null;
}

export function prepare(config: unknown) {
  make(config).run();
  wrap(stamp().iso());
}
