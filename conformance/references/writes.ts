export function mark(request: any, claims: any) {
  request.state.user_role = Boolean(claims);
  request.state.user = claims;
  request.state.count += 1;
  let name = "x";
  name = "y";
  request.state.read_only;
  request.state.update(name);
  return name;
}

export const FLAGS: any = {};
FLAGS.debug = true;
