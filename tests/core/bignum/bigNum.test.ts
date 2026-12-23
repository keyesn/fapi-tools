import { describe, expect, it } from 'vitest';
import { BigNum } from '../../../src/core/bignum/bigNum';

describe('BigNum', () => {
  it('parses scientific notation, suffixes, plain numbers, and object shapes', () => {
    expect(BigNum.parse('2.17e19')).toEqual({ m: 2.17, e: 19 });
    expect(BigNum.parse('1e3125')).toEqual({ m: 1, e: 3125 });
    expect(BigNum.parse('2.5m')).toEqual({ m: 2.5, e: 6 });
    expect(BigNum.parse('15k')).toEqual({ m: 1.5, e: 4 });
    expect(BigNum.parse('1,250')).toEqual({ m: 1.25, e: 3 });
    expect(BigNum.parse({ mantissa: 4.2, exponent: 500 })).toEqual({ m: 4.2, e: 500 });
    expect(BigNum.parse('')).toEqual(BigNum.ZERO);
  });

  it('handles arithmetic past IEEE-754 double overflow (> 1e308)', () => {
    const a = BigNum.parse('2e500');
    const b = BigNum.parse('3e500');
    const sum = BigNum.add(a, b);
    expect(sum.e).toBe(500);
    expect(sum.m).toBeCloseTo(5, 10);

    const prod = BigNum.mul(a, b);
    expect(prod.e).toBe(1000);
    expect(prod.m).toBeCloseTo(6, 10);

    const diff = BigNum.sub(b, a);
    expect(diff.e).toBe(500);
    expect(diff.m).toBeCloseTo(1, 10);
  });

  it('computes exact FAPI super-exponential poly-pow cost', () => {
    const lvl0 = BigNum.fapiPolyPow(5, 1, 1.075, 0.00375, 0);
    expect(lvl0.e).toBe(0);
    expect(lvl0.m).toBeCloseTo(5, 6);

    const lvl97 = BigNum.fapiPolyPow(5, 1, 1.075, 0.00375, 97);
    expect(lvl97.e).toBeGreaterThan(15);
    expect(Number.isFinite(lvl97.m)).toBe(true);
  });

  it('computes ratioPercent and formats values cleanly', () => {
    expect(BigNum.ratioPercent(BigNum.parse('1e18'), BigNum.parse('1e19'))).toBeCloseTo(10, 5);
    expect(BigNum.format(BigNum.parse('12500'))).toBe('12,500');
    expect(BigNum.format(BigNum.parse('2.17e19'))).toBe('2.17e19');
    expect(BigNum.formatMultiplier(BigNum.parse('44.4'))).toBe('44.4');
  });
});
