import { useMemo, useState } from 'react';
import { Calculator, CalendarDays, Dices, Globe2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Label, Select } from '@/components/ui/Field';
import { ErrorMessage } from '@/components/tools/ErrorMessage';
import {
  calculateAge,
  calculateBmi,
  calculateDateDifference,
  calculatePercentage,
  convertTimeZone,
  convertUnit,
  fetchCurrencyRate,
  generateRandomNumbers,
  getTimeZones,
  type ConversionGroup,
} from '@/services/everydayProcessor';
import type { ToolDefinition } from '@/types/tool';

const unitOptions: Record<ConversionGroup, string[]> = {
  length: ['meter', 'kilometer', 'centimeter', 'millimeter', 'mile', 'yard', 'foot', 'inch'],
  weight: ['kilogram', 'gram', 'milligram', 'pound', 'ounce'],
  area: ['square-meter', 'square-kilometer', 'hectare', 'square-foot', 'acre'],
  volume: ['liter', 'milliliter', 'cubic-meter', 'gallon', 'fluid-ounce'],
  temperature: ['celsius', 'fahrenheit', 'kelvin'],
};

const currencies = ['USD', 'EUR', 'GBP', 'SAR', 'AED', 'EGP', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY', 'INR'];

export function EverydayTool({ tool }: { tool: ToolDefinition }) {
  const { t } = useTranslation();
  const [amount, setAmount] = useState(100);
  const [percentage, setPercentage] = useState(20);
  const [percentageType, setPercentageType] = useState<'of' | 'is'>('of');
  const [birthDate, setBirthDate] = useState('2000-01-01');
  const [targetDate, setTargetDate] = useState(new Date().toISOString().slice(0, 10));
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(new Date().toISOString().slice(0, 10));
  const [unitValue, setUnitValue] = useState(1);
  const [unitGroup, setUnitGroup] = useState<ConversionGroup>('length');
  const [fromUnit, setFromUnit] = useState('meter');
  const [toUnit, setToUnit] = useState('kilometer');
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('EUR');
  const [weight, setWeight] = useState(70);
  const [height, setHeight] = useState(175);
  const [dateTime, setDateTime] = useState(new Date().toISOString().slice(0, 16));
  const [fromZone, setFromZone] = useState('UTC');
  const [toZone, setToZone] = useState('Asia/Riyadh');
  const [minimum, setMinimum] = useState(1);
  const [maximum, setMaximum] = useState(100);
  const [quantity, setQuantity] = useState(1);
  const [output, setOutput] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);
  const timeZones = useMemo(() => getTimeZones(), []);

  const calculate = async () => {
    setError('');
    setOutput(null);
    setProcessing(true);
    try {
      switch (tool.id) {
        case 'percentage-calculator': setOutput({ result: calculatePercentage(amount, percentage, percentageType) }); break;
        case 'age-calculator': setOutput(calculateAge(birthDate, targetDate)); break;
        case 'date-difference-calculator': setOutput(calculateDateDifference(startDate, endDate)); break;
        case 'unit-converter': setOutput({ result: convertUnit(unitValue, fromUnit, toUnit, unitGroup) }); break;
        case 'currency-converter': {
          const result = await fetchCurrencyRate(amount, fromCurrency, toCurrency);
          setOutput(result);
          break;
        }
        case 'bmi-calculator': setOutput(calculateBmi(weight, height)); break;
        case 'time-zone-converter': setOutput(convertTimeZone(dateTime, fromZone, toZone)); break;
        case 'random-number-generator': setOutput({ values: generateRandomNumbers(minimum, maximum, quantity) }); break;
        default: setError(t('common.error'));
      }
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : t('common.error');
      const known = ['DATE_INVALID', 'NUMBER_INVALID', 'UNIT_INVALID', 'CURRENCY_UNAVAILABLE', 'BMI_INVALID'];
      setError(known.includes(message) ? t(`common.${message}`) : message);
    } finally {
      setProcessing(false);
    }
  };

  const changeUnitGroup = (group: ConversionGroup) => {
    setUnitGroup(group);
    setFromUnit(unitOptions[group][0]);
    setToUnit(unitOptions[group][1]);
  };

  const renderOutput = () => {
    if (!output) return null;
    if (tool.id === 'bmi-calculator') {
      const data = output as { bmi: number; category: string };
      return <><p className="text-4xl font-extrabold text-brand">{data.bmi.toFixed(1)}</p><p className="mt-2 font-semibold text-ink">{t(`forms.everyday.bmiCategories.${data.category}`)}</p></>;
    }
    if (tool.id === 'age-calculator') {
      const data = output as { years: number; months: number; days: number; totalDays: number };
      return <p className="text-2xl font-extrabold text-brand">{data.years} {t('forms.everyday.yearsShort')} · {data.months} {t('forms.everyday.monthsShort')} · {data.days} {t('forms.everyday.daysShort')}</p>;
    }
    if (tool.id === 'random-number-generator') {
      const data = output as { values: number[] };
      return <p className="font-mono text-lg font-bold text-brand" dir="ltr">{data.values.join(' · ')}</p>;
    }
    if (tool.id === 'currency-converter') {
      const data = output as { amount: number; base: string; date: string; rates: Record<string, number> };
      return <><p className="text-3xl font-extrabold text-brand">{data.rates[toCurrency].toFixed(4)} {toCurrency}</p><p className="mt-2 text-sm text-muted">{data.date}</p></>;
    }
    if (tool.id === 'date-difference-calculator') {
      const data = output as { totalDays: number; weeks: number; months: number };
      return <><p className="text-3xl font-extrabold text-brand">{data.totalDays}</p><p className="mt-2 text-sm text-muted">{data.weeks} {t('forms.everyday.weeksShort')} · {data.months} {t('forms.everyday.monthsLong')}</p></>;
    }
    if (tool.id === 'time-zone-converter') {
      const data = output as { target: string; iso: string };
      return <><p className="text-xl font-extrabold text-brand">{data.target}</p><p className="mt-2 text-xs text-muted" dir="ltr">{data.iso}</p></>;
    }
    const data = output as { result: number };
    return <p className="text-3xl font-extrabold text-brand" dir="ltr">{Number.isInteger(data.result) ? data.result : data.result.toFixed(6)}</p>;
  };

  return (
    <div className="space-y-6">
      {tool.id === 'percentage-calculator' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div><Label htmlFor="percentage-type">{t('forms.everyday.percentageType')}</Label><Select id="percentage-type" value={percentageType} onChange={(event) => setPercentageType(event.target.value as typeof percentageType)}><option value="of">{t('forms.everyday.percentageOf')}</option><option value="is">{t('forms.everyday.valueIsPercent')}</option></Select></div>
          <div><Label htmlFor="percentage-value">{t('common.percentage')}</Label><Input id="percentage-value" type="number" value={percentage} onChange={(event) => setPercentage(Number(event.target.value))} /></div>
          <div><Label htmlFor="percentage-amount">{t('forms.everyday.value')}</Label><Input id="percentage-amount" type="number" value={amount} onChange={(event) => setAmount(Number(event.target.value))} /></div>
        </div>
      )}

      {tool.id === 'age-calculator' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div><Label htmlFor="birth-date">{t('forms.everyday.birthDate')}</Label><Input id="birth-date" type="date" value={birthDate} onChange={(event) => setBirthDate(event.target.value)} /></div>
          <div><Label htmlFor="target-date">{t('forms.everyday.targetDate')}</Label><Input id="target-date" type="date" value={targetDate} onChange={(event) => setTargetDate(event.target.value)} /></div>
        </div>
      )}

      {tool.id === 'date-difference-calculator' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div><Label htmlFor="start-date">{t('forms.everyday.date')}</Label><Input id="start-date" type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} /></div>
          <div><Label htmlFor="end-date">{t('forms.everyday.targetDate')}</Label><Input id="end-date" type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} /></div>
        </div>
      )}

      {tool.id === 'unit-converter' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><Label htmlFor="unit-group">{t('forms.everyday.unit')}</Label><Select id="unit-group" value={unitGroup} onChange={(event) => changeUnitGroup(event.target.value as ConversionGroup)}>{(Object.keys(unitOptions) as ConversionGroup[]).map((group) => <option key={group} value={group}>{t(`forms.everyday.unitGroups.${group}`)}</option>)}</Select></div>
          <div><Label htmlFor="unit-value">{t('forms.everyday.value')}</Label><Input id="unit-value" type="number" value={unitValue} onChange={(event) => setUnitValue(Number(event.target.value))} /></div>
          <div className="sm:col-span-2 grid gap-4 sm:grid-cols-2">
            <div><Label htmlFor="from-unit">{t('forms.everyday.fromUnit')}</Label><Select id="from-unit" value={fromUnit} onChange={(event) => setFromUnit(event.target.value)}>{unitOptions[unitGroup].map((unit) => <option key={unit} value={unit}>{t(`forms.everyday.units.${unit}`)}</option>)}</Select></div>
            <div><Label htmlFor="to-unit">{t('forms.everyday.toUnit')}</Label><Select id="to-unit" value={toUnit} onChange={(event) => setToUnit(event.target.value)}>{unitOptions[unitGroup].map((unit) => <option key={unit} value={unit}>{t(`forms.everyday.units.${unit}`)}</option>)}</Select></div>
          </div>
        </div>
      )}

      {tool.id === 'currency-converter' && (
        <div className="space-y-4">
          <div><Label htmlFor="currency-amount">{t('forms.everyday.amount')}</Label><Input id="currency-amount" type="number" min="0" value={amount} onChange={(event) => setAmount(Number(event.target.value))} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><Label htmlFor="base-currency">{t('forms.everyday.baseCurrency')}</Label><Select id="base-currency" value={fromCurrency} onChange={(event) => setFromCurrency(event.target.value)}>{currencies.map((currency) => <option key={currency}>{currency}</option>)}</Select></div>
            <div><Label htmlFor="target-currency">{t('forms.everyday.targetCurrency')}</Label><Select id="target-currency" value={toCurrency} onChange={(event) => setToCurrency(event.target.value)}>{currencies.map((currency) => <option key={currency}>{currency}</option>)}</Select></div>
          </div>
          <p className="text-xs leading-5 text-muted">{t('forms.everyday.currencyProvider')}</p>
        </div>
      )}

      {tool.id === 'bmi-calculator' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div><Label htmlFor="bmi-weight">{t('forms.everyday.weight')}</Label><Input id="bmi-weight" type="number" min="1" value={weight} onChange={(event) => setWeight(Number(event.target.value))} /></div>
          <div><Label htmlFor="bmi-height">{t('forms.everyday.height')}</Label><Input id="bmi-height" type="number" min="1" value={height} onChange={(event) => setHeight(Number(event.target.value))} /></div>
        </div>
      )}

      {tool.id === 'time-zone-converter' && (
        <div className="space-y-4">
          <div><Label htmlFor="timezone-date">{t('forms.everyday.date')}</Label><Input id="timezone-date" type="datetime-local" value={dateTime} onChange={(event) => setDateTime(event.target.value)} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><Label htmlFor="from-timezone">{t('forms.everyday.fromTimeZone')}</Label><Select id="from-timezone" value={fromZone} onChange={(event) => setFromZone(event.target.value)}>{timeZones.map((zone) => <option key={zone}>{zone}</option>)}</Select></div>
            <div><Label htmlFor="to-timezone">{t('forms.everyday.toTimeZone')}</Label><Select id="to-timezone" value={toZone} onChange={(event) => setToZone(event.target.value)}>{timeZones.map((zone) => <option key={zone}>{zone}</option>)}</Select></div>
          </div>
        </div>
      )}

      {tool.id === 'random-number-generator' && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div><Label htmlFor="random-min">{t('forms.everyday.min')}</Label><Input id="random-min" type="number" value={minimum} onChange={(event) => setMinimum(Number(event.target.value))} /></div>
          <div><Label htmlFor="random-max">{t('forms.everyday.max')}</Label><Input id="random-max" type="number" value={maximum} onChange={(event) => setMaximum(Number(event.target.value))} /></div>
          <div><Label htmlFor="random-quantity">{t('forms.everyday.quantity')}</Label><Input id="random-quantity" type="number" min="1" max="1000" value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} /></div>
        </div>
      )}

      <ErrorMessage message={error} />

      <Button type="button" onClick={calculate} loading={processing}>
        {tool.id === 'time-zone-converter' ? <Globe2 className="size-4" /> : tool.id === 'random-number-generator' ? <Dices className="size-4" /> : tool.id === 'date-difference-calculator' || tool.id === 'age-calculator' ? <CalendarDays className="size-4" /> : <Calculator className="size-4" />}
        {t('common.calculate')}
      </Button>

      {output && <Card className="p-6 text-center" aria-live="polite">{renderOutput()}</Card>}
    </div>
  );
}
