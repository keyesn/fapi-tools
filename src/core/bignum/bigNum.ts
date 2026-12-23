/**
 * Arbitrary-exponent big number representation: value = m * 10^e
 * Handles FAPI numbers safely past 1e308 up to 1e100000+ without overflow.
 */
export interface BigNumValue {
  readonly m: number;
  readonly e: number;
}

export type BigNumInput =
  | BigNumValue
  | { mantissa: number; exponent: number }
  | { Mantissa: number; Exponent: number }
  | number
  | string
  | null
  | undefined;

const SUFFIXES: Record<string, number> = {
  k: 3,
  m: 6,
  b: 9,
  t: 12,
  qa: 15,
  q: 15,
  qi: 18,
  sx: 21,
  sp: 24,
  oc: 27,
  no: 30,
  dc: 33,
  ud: 36,
  dd: 39,
  td: 42,
  qad: 45,
  qid: 48,
};

export const BigNum = {
  ZERO: Object.freeze({ m: 0, e: 0 }) as BigNumValue,

  normalize(m: number, e: number): BigNumValue {
    if (!Number.isFinite(m) || !Number.isFinite(e) || m === 0) {
      return { m: 0, e: 0 };
    }
    const sign = m < 0 ? -1 : 1;
    let absM = Math.abs(m);
    const shift = Math.floor(Math.log10(absM));
    absM = absM / Math.pow(10, shift);
    let exp = Math.round(e + shift);
    if (absM >= 10) {
      absM /= 10;
      exp += 1;
    } else if (absM < 1 && absM > 0) {
      absM *= 10;
      exp -= 1;
    }
    return { m: sign * absM, e: exp };
  },

  fromNumber(num: number): BigNumValue {
    if (!Number.isFinite(num) || num === 0) return { m: 0, e: 0 };
    return this.normalize(num, 0);
  },

  parse(input: BigNumInput): BigNumValue {
    if (typeof input === 'object' && input !== null) {
      if ('m' in input && 'e' in input) {
        return this.normalize(Number(input.m), Number(input.e));
      }
      if ('mantissa' in input && 'exponent' in input) {
        return this.normalize(Number(input.mantissa), Number(input.exponent));
      }
      if ('Mantissa' in input && 'Exponent' in input) {
        return this.normalize(Number(input.Mantissa), Number(input.Exponent));
      }
    }
    if (typeof input === 'number') return this.fromNumber(input);
    if (!input || typeof input !== 'string') return { m: 0, e: 0 };

    const str = input.trim().replace(/,/g, '').toLowerCase();
    if (!str) return { m: 0, e: 0 };

    const sciMatch = str.match(/^([+-]?\d*\.?\d+)\s*e\s*([+-]?\d+)$/);
    if (sciMatch && sciMatch[1] !== undefined && sciMatch[2] !== undefined) {
      const m = parseFloat(sciMatch[1]);
      const e = parseInt(sciMatch[2], 10);
      return this.normalize(m, e);
    }

    const sufMatch = str.match(/^([+-]?\d*\.?\d+)\s*([a-z]+)$/);
    if (sufMatch && sufMatch[1] !== undefined && sufMatch[2] !== undefined) {
      const exp = SUFFIXES[sufMatch[2]];
      if (exp !== undefined) {
        const m = parseFloat(sufMatch[1]);
        return this.normalize(m, exp);
      }
    }

    const plain = parseFloat(str);
    return Number.isNaN(plain) ? { m: 0, e: 0 } : this.fromNumber(plain);
  },

  compare(a: BigNumValue, b: BigNumValue): -1 | 0 | 1 {
    if (a.m === 0 && b.m === 0) return 0;
    if (a.m === 0) return b.m > 0 ? -1 : 1;
    if (b.m === 0) return a.m > 0 ? 1 : -1;
    if (a.m > 0 && b.m < 0) return 1;
    if (a.m < 0 && b.m > 0) return -1;
    const sign = a.m > 0 ? 1 : -1;
    if (a.e !== b.e) return ((a.e > b.e ? 1 : -1) * sign) as -1 | 1;
    if (Math.abs(a.m - b.m) < 1e-12) return 0;
    return ((a.m > b.m ? 1 : -1) * sign) as -1 | 1;
  },

  gte(a: BigNumValue, b: BigNumValue): boolean {
    return this.compare(a, b) >= 0;
  },

  gt(a: BigNumValue, b: BigNumValue): boolean {
    return this.compare(a, b) > 0;
  },

  lte(a: BigNumValue, b: BigNumValue): boolean {
    return this.compare(a, b) <= 0;
  },

  add(a: BigNumValue, b: BigNumValue): BigNumValue {
    if (a.m === 0) return { ...b };
    if (b.m === 0) return { ...a };
    const diff = a.e - b.e;
    if (diff > 15) return { ...a };
    if (diff < -15) return { ...b };
    if (diff >= 0) {
      return this.normalize(a.m + b.m * Math.pow(10, -diff), a.e);
    }
    return this.normalize(b.m + a.m * Math.pow(10, diff), b.e);
  },

  sub(a: BigNumValue, b: BigNumValue): BigNumValue {
    return this.add(a, { m: -b.m, e: b.e });
  },

  mul(a: BigNumValue, b: BigNumValue): BigNumValue {
    if (a.m === 0 || b.m === 0) return { m: 0, e: 0 };
    return this.normalize(a.m * b.m, a.e + b.e);
  },

  div(a: BigNumValue, b: BigNumValue): BigNumValue {
    if (a.m === 0 || b.m === 0) return { m: 0, e: 0 };
    return this.normalize(a.m / b.m, a.e - b.e);
  },

  powScale(baseObj: BigNumValue, multNum: number, level: number): BigNumValue {
    if (baseObj.m === 0 || level <= 0) return { ...baseObj };
    const log10Total = Math.log10(baseObj.m) + baseObj.e + level * Math.log10(multNum);
    const e = Math.floor(log10Total);
    const m = Math.pow(10, log10Total - e);
    return this.normalize(m, e);
  },

  /**
   * Exact FAPI super-exponential shop cost: flatOffset + (c0 + c1 * L) * (r0 + r1 * L)^L
   */
  fapiPolyPow(
    c0: number,
    c1: number,
    r0: number,
    r1: number,
    level: number,
    flatOffset = 0,
  ): BigNumValue {
    const coeff = c0 + c1 * level;
    const rate = r0 + r1 * level;
    const base = flatOffset > 0 ? this.fromNumber(flatOffset) : { m: 0, e: 0 };
    if (coeff <= 0 || rate <= 0) return base;
    const log10Total = Math.log10(coeff) + level * Math.log10(rate);
    const e = Math.floor(log10Total);
    const m = Math.pow(10, log10Total - e);
    const term = this.normalize(m, e);
    return flatOffset > 0 ? this.add(base, term) : term;
  },

  log10(a: BigNumValue): number {
    if (a.m <= 0) return -Infinity;
    return Math.log10(a.m) + a.e;
  },

  ratioPercent(part: BigNumValue, total: BigNumValue): number {
    if (total.m <= 0 || part.m <= 0) return 0;
    const diff = part.e - total.e;
    if (diff < -6) return 0;
    if (diff > 2) return 100;
    const pct = (part.m / total.m) * Math.pow(10, diff) * 100;
    return Math.max(0, Math.min(100, pct));
  },

  format(a: BigNumValue | null | undefined): string {
    if (!a || a.m === 0) return '0';
    if (a.e >= 0 && a.e < 6) {
      const val = a.m * Math.pow(10, a.e);
      return Math.round(val).toLocaleString('en-US');
    }
    return `${a.m.toFixed(2)}e${a.e}`;
  },

  formatMultiplier(a: BigNumValue | null | undefined): string {
    if (!a || a.m === 0) return '0';
    if (a.e >= 0 && a.e < 4) {
      const val = a.m * Math.pow(10, a.e);
      return Number.isInteger(val) ? val.toLocaleString('en-US') : val.toFixed(val < 10 ? 2 : 1);
    }
    return `${a.m.toFixed(2)}e${a.e}`;
  },
};
