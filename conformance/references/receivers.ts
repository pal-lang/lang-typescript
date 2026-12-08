export class User {
  get(key: string) {
    return key;
  }
}

export class Admin extends User {}

export class Service {
  client: User;
  constructor() {
    this.client = new User();
  }

  read(key: string) {
    return this.client.get(key);
  }
}

export function plain(user: User) {
  return user.get("id");
}

export function optional(user: User | undefined) {
  return user?.get("id");
}

export function either(user: User | Admin) {
  return user.get("id");
}

export function anything(value: any) {
  return value.get("id");
}

export function mapping(value: Map<string, number>) {
  return value.get("id");
}

export function build() {
  const cache = [];
  const user = new User();
  return cache.at(user.get("id").length);
}
