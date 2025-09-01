function calcUnrealizedPL(buyPrice, currentPrice, quantity) {
  return Number(((currentPrice - buyPrice) * quantity).toFixed(2));
}

describe('P/L arithmetic', () => {
  test('unrealized profits and losses', () => {
    expect(calcUnrealizedPL(100, 110, 3)).toBe(30.0);
    expect(calcUnrealizedPL(50.55, 49.55, 10)).toBe(-10.0);
  });
});

