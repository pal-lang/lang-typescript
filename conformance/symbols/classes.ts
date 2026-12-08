export class Cart extends Base {
  count = 0;

  total(items) {
    return items.length;
  }

  private _reset() {
    this.count = 0;
  }
}
