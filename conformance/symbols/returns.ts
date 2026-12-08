export function total(items: number[]): Money {
  return sum(items);
}

export function log(message: string) {
  console.log(message);
}

export async function fetch(url: string): Promise<Page> {
  return await get(url);
}

export function stop(flag: boolean) {
  if (flag) {
    return;
  }
  run();
}

export function each(items: Item[]) {
  items.forEach((item) => {
    return item.rank;
  });
  items.map(function (item) {
    return item.rank;
  });
}

export const double = (n: number) => n * 2;

export class Cart {
  total(): Money {
    return this.sum;
  }
}
