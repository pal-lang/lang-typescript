export function require_role(role: string) {
  function check(request: unknown) {
    return role;
  }
  return check;
}

export function make_value() {
  function helper() {
    return 1;
  }
  return helper();
}

export function plain() {
  return null;
}
