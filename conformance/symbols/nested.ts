export function register(email) {
  const validate = (email) => email.includes("@");

  return validate(email);
}
