// pal-proof: money/grouped
describe("checkout", () => {
  it("charges once", () => {
    expect(charge(1)).toBe(1);
  });
});

// pal-proof: money/refund, money/twice
it.each([1, 2])("refunds twice", (amount) => {
  expect(refund(amount)).toBe(2);
});
