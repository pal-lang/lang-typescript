export const ADMIN = "admin";
export const LIMIT = 10;
export let TWICE = "a";
TWICE = "b";

export function build(query: string) {
  const target = `/login?${query}`;
  const plain = "/home";
  let again = "/a";
  again = "/b";
  let grown = "/x";
  grown += "/y";
  query = "/q";
  return [target, plain, again, grown, query];
}
