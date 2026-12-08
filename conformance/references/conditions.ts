export function route(state: { grant: string }, waiting: boolean) {
  if (state.grant === "token") {
    issue(state);
  } else {
    succeed(state);
  }
  while (waiting) {
    poll(waiting);
  }
  finish(state);
}

export function issue(state: unknown) {
  return state;
}

export function succeed(state: unknown) {
  return state;
}

export function poll(waiting: boolean) {
  return waiting;
}

export function finish(state: unknown) {
  return state;
}

export function gate(state: { ready: boolean; count: number; name: string }) {
  if (!state.ready && state.count >= 3 || state.name !== "x") {
    allow(state);
  }
  return state.count < 10 && state.ready;
}

export function allow(state: unknown) {
  return state;
}
