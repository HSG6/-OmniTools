export function calculatePercentage(value: number, percentage: number, type: 'of' | 'is'): number {
  if (type === 'of') return (value * percentage) / 100;
  return percentage === 0 ? 0 : (value / percentage) * 100;
}

export function calculateAge(birthDateValue: string, targetDateValue: string) {
  const birth = new Date(`${birthDateValue}T00:00:00`);
  const target = new Date(`${targetDateValue}T00:00:00`);
  if (Number.isNaN(birth.getTime()) || Number.isNaN(target.getTime()) || birth > target) throw new Error('DATE_INVALID');
  let years = target.getFullYear() - birth.getFullYear();
  let months = target.getMonth() - birth.getMonth();
  let days = target.getDate() - birth.getDate();
  if (days < 0) {
    months -= 1;
    days += new Date(target.getFullYear(), target.getMonth(), 0).getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  const totalDays = Math.floor((target.getTime() - birth.getTime()) / 86_400_000);
  return { years, months, days, totalDays };
}

export function calculateDateDifference(startValue: string, endValue: string) {
  const start = new Date(`${startValue}T00:00:00`);
  const end = new Date(`${endValue}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) throw new Error('DATE_INVALID');
  const [earlier, later] = start <= end ? [start, end] : [end, start];
  const totalDays = Math.floor((later.getTime() - earlier.getTime()) / 86_400_000);
  let months = (later.getFullYear() - earlier.getFullYear()) * 12 + later.getMonth() - earlier.getMonth();
  if (later.getDate() < earlier.getDate()) months -= 1;
  let years = Math.floor(months / 12);
  let remainingMonths = months % 12;
  const anniversary = new Date(earlier);
  anniversary.setFullYear(earlier.getFullYear() + years);
  if (anniversary > later) {
    years -= 1;
    remainingMonths += 12;
  }
  return { totalDays, weeks: Math.floor(totalDays / 7), months, years, remainingMonths };
}

const conversionGroups = {
  length: {
    base: 'meter',
    units: { meter: 1, kilometer: 1000, centimeter: 0.01, millimeter: 0.001, mile: 1609.344, yard: 0.9144, foot: 0.3048, inch: 0.0254 },
  },
  weight: {
    base: 'kilogram',
    units: { kilogram: 1, gram: 0.001, milligram: 0.000001, pound: 0.45359237, ounce: 0.028349523125 },
  },
  area: {
    base: 'square-meter',
    units: { 'square-meter': 1, 'square-kilometer': 1_000_000, hectare: 10_000, 'square-foot': 0.09290304, acre: 4046.8564224 },
  },
  volume: {
    base: 'liter',
    units: { liter: 1, milliliter: 0.001, 'cubic-meter': 1000, gallon: 3.785411784, 'fluid-ounce': 0.0295735295625 },
  },
  temperature: { base: 'celsius', units: { celsius: 1, fahrenheit: 1, kelvin: 1 } },
} as const;

export type ConversionGroup = keyof typeof conversionGroups;

export function convertUnit(value: number, from: string, to: string, group: ConversionGroup): number {
  if (!Number.isFinite(value)) throw new Error('NUMBER_INVALID');
  if (group === 'temperature') {
    const celsius = from === 'fahrenheit' ? (value - 32) * (5 / 9) : from === 'kelvin' ? value - 273.15 : value;
    return to === 'fahrenheit' ? (celsius * 9) / 5 + 32 : to === 'kelvin' ? celsius + 273.15 : celsius;
  }
  const units = conversionGroups[group].units as Record<string, number>;
  if (!(from in units) || !(to in units)) throw new Error('UNIT_INVALID');
  return (value * units[from]) / units[to];
}

export async function fetchCurrencyRate(amount: number, from: string, to: string, signal?: AbortSignal) {
  if (!Number.isFinite(amount) || amount < 0) throw new Error('NUMBER_INVALID');
  const query = new URLSearchParams({ amount: String(amount), from, to });
  const response = await fetch(`https://api.frankfurter.app/latest?${query}`, { signal });
  if (!response.ok) throw new Error('CURRENCY_UNAVAILABLE');
  const data = (await response.json()) as { amount: number; base: string; date: string; rates: Record<string, number> };
  if (!data.rates?.[to]) throw new Error('CURRENCY_UNAVAILABLE');
  return data;
}

export function calculateBmi(weightKg: number, heightCm: number) {
  if (weightKg <= 0 || heightCm <= 0) throw new Error('BMI_INVALID');
  const bmi = weightKg / (heightCm / 100) ** 2;
  let category = 'normal';
  if (bmi < 18.5) category = 'underweight';
  else if (bmi < 25) category = 'normal';
  else if (bmi < 30) category = 'overweight';
  else category = 'obesity';
  return { bmi, category };
}

export function getTimeZones() {
  if ('supportedValuesOf' in Intl) return Intl.supportedValuesOf('timeZone');
  return ['UTC', 'Asia/Riyadh', 'Asia/Dubai', 'Europe/London', 'Europe/Paris', 'America/New_York', 'America/Los_Angeles', 'Asia/Tokyo'];
}

function zonedParts(date: Date, timeZone: string) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hourCycle: 'h23',
  });
  const values = Object.fromEntries(formatter.formatToParts(date).map((part) => [part.type, part.value]));
  return {
    year: Number(values.year), month: Number(values.month), day: Number(values.day),
    hour: Number(values.hour), minute: Number(values.minute), second: Number(values.second),
  };
}

function timeZoneOffset(date: Date, timeZone: string) {
  const parts = zonedParts(date, timeZone);
  const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  return asUtc - date.getTime();
}

export function convertTimeZone(dateTimeValue: string, fromZone: string, toZone: string) {
  const [datePart, timePart = '00:00'] = dateTimeValue.split('T');
  const [year, month, day] = datePart.split('-').map(Number);
  const [hour, minute] = timePart.split(':').map(Number);
  if (![year, month, day, hour, minute].every(Number.isFinite)) throw new Error('DATE_INVALID');
  const localAsUtc = Date.UTC(year, month - 1, day, hour, minute, 0);
  let utcTime = localAsUtc - timeZoneOffset(new Date(localAsUtc), fromZone);
  utcTime = localAsUtc - timeZoneOffset(new Date(utcTime), fromZone);
  const date = new Date(utcTime);
  const target = new Intl.DateTimeFormat(undefined, {
    timeZone: toZone,
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(date);
  return { iso: date.toISOString(), target };
}

export function generateRandomNumbers(minimum: number, maximum: number, quantity: number) {
  if (!Number.isFinite(minimum) || !Number.isFinite(maximum) || minimum > maximum) throw new Error('NUMBER_INVALID');
  const count = Math.max(1, Math.min(1000, Math.floor(quantity)));
  const range = maximum - minimum + 1;
  const values = new Uint32Array(count);
  crypto.getRandomValues(values);
  return Array.from(values, (value) => minimum + (value % range));
}
