export class Admin {
  get(key: string) {
    return key;
  }
}

export function makeAdmin(): Admin {
  return new Admin();
}

export function build() {
  const admin: Admin = makeAdmin();
  return admin.get("id");
}
