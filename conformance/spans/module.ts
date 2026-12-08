#!/usr/bin/env node
// pal-intent: money
import * as payments from "./payments";

export function checkout(amount) {
  payments.charge(amount);
}
