interface Account {
  balance: number;
}

export function withdraw(account: Account, amount: number): number {
  if (amount > account.balance) {
    throw new Error("insufficient funds");
  }
  return account.balance - amount;
}

export function balance(account: Account): number {
  return account.balance;
}
