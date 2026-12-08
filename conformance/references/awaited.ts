export class User {
  get(key: string) {
    return key;
  }
}

export async function load(): Promise<User> {
  return new User();
}

export async function build() {
  const user = await load();
  return user.get("id");
}
