import { describe, expect, it } from 'vitest';
import {
  calculateAge,
  calculateBmi,
  calculateDateDifference,
  calculatePercentage,
  convertTimeZone,
  convertUnit,
  generateRandomNumbers,
} from '@/services/everydayProcessor';

describe('everyday tools', () => {
  it('calculates percentages in both directions', () => {
    expect(calculatePercentage(250, 20, 'of')).toBe(50);
    expect(calculatePercentage(50, 20, 'is')).toBe(250);
  });

  it('calculates exact calendar age', () => {
    expect(calculateAge('2000-01-15', '2026-12-06')).toEqual({ years: 26, months: 10, days: 21, totalDays: 9822 });
  });

  it('calculates date differences', () => {
    const result = calculateDateDifference('2026-01-01', '2026-03-01');
    expect(result.totalDays).toBe(59);
    expect(result.weeks).toBe(8);
    expect(result.months).toBe(2);
  });

  it('converts supported units', () => {
    expect(convertUnit(1000, 'meter', 'kilometer', 'length')).toBe(1);
    expect(convertUnit(1, 'kilogram', 'gram', 'weight')).toBe(1000);
    expect(convertUnit(32, 'fahrenheit', 'celsius', 'temperature')).toBeCloseTo(0);
  });

  it('calculates BMI and a category', () => {
    const result = calculateBmi(70, 175);
    expect(result.bmi).toBeCloseTo(22.86, 2);
    expect(result.category).toBe('normal');
  });

  it('converts a wall-clock time between IANA zones', () => {
    const result = convertTimeZone('2026-01-01T12:00', 'UTC', 'Asia/Riyadh');
    expect(result.target).toContain('3:00');
  });

  it('generates bounded random integers', () => {
    const values = generateRandomNumbers(5, 10, 50);
    expect(values).toHaveLength(50);
    expect(values.every((value) => value >= 5 && value <= 10)).toBe(true);
  });
});
