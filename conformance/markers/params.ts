export function register(email: string, password: string, plan: string) {
  email = normalize(email);
  // pal-anchor: create_user
  const user = signUp({ email, password: password, plan: defaultPlan });
  // pal-anchor: notify
  send(user.plan);
  return user;
}
