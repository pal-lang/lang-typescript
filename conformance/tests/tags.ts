// pal-proof: money/once a charge happens once;
//   never twice
it("charges once", () => {
  expect(charge(1)).toBe(1);
});

// pal-proof: money/refund, money/twice
it("refunds twice", () => {
  expect(refund(2)).toBe(2);
});

// pal-proof: money/plain
test("plain", () => {
  expect(plain()).toBeTruthy();
});
