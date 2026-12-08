export function spread(first, ...rest) {
  rest.count();
  return first.value;
}
