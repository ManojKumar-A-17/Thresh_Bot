import { __test } from '../controllers/tradeController.js';

describe('Quantity calculation', () => {
  test('floors to integer shares', () => {
    expect(__test.floorQuantity(1000, 333.33)).toBe(3);
    expect(__test.floorQuantity(500, 600)).toBe(0);
  });
});

describe('Target and stop calculations', () => {
  test('computes correct prices', () => {
    const { targetPrice, stopLossPrice } = __test.computeTargetAndStop({
      buyPrice: 100,
      targetMultiplier: 1.4,
      stopLossPct: 0.95,
    });
    expect(targetPrice).toBe(140);
    expect(stopLossPrice).toBe(95);
  });
});

