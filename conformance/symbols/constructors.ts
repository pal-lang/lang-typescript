export class Account {
  owner: string;
  constructor(owner: string) {
    this.owner = owner;
  }
}

export class Plain {
  name() {
    return "plain";
  }
}

export function open_account(owner: string) {
  return new Account(owner);
}
