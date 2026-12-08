export class Cart {
  // pal-intent: money
  @cached()
  total(items) {
    return charge(items);
  }

  reset() {}
}
