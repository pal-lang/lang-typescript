export function total(items: number[], discount = 0) {
  return items.length - discount;
}

export async function fetch(url) {
  return url;
}

export const spread = (first, ...rest) => first;

function _hidden() {}
