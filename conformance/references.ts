export function checkout(cart, amount) {
  cart.total();
  charge(amount, cart);
  send(receipt(cart));
  return cart.owner;
}

export class Shop {
  pay(amount) {
    this.charge(amount);
  }
}

setup();
