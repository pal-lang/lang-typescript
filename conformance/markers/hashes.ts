export function first(amount) {
  // pal-intent: outer_first
  if (amount) {
    // pal-intent: inner the first wording
    charge(amount);
    log(amount);
  }
}

export function second(amount) {
  // pal-intent: outer_second
  if (amount) {
    // pal-intent: inner:prove{2} @second -> charge a second,
    //   longer wording
    charge(amount);
    log(amount);
  }
}

export function renamed(amount) {
  // pal-intent: outer_renamed
  if (amount) {
    // pal-intent: other the first wording
    charge(amount);
    log(amount);
  }
}

export function moved(amount) {
  // pal-intent: outer_moved
  if (amount) {
    charge(amount);
    // pal-intent: inner the first wording
    log(amount);
  }
}

export function removed(amount) {
  // pal-intent: outer_removed
  if (amount) {
    charge(amount);
    log(amount);
  }
}
