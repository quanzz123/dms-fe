import { Input } from '@/components/ui/input';

export type NumericInputFormat = 'integer' | 'grouped' | 'vnd' | 'decimal';

interface NumericInputProps extends Omit<
  React.ComponentProps<typeof Input>,
  'type' | 'value' | 'onChange' | 'inputMode' | 'pattern'
> {
  value: string | number | undefined;
  onValueChange: (value: string) => void;
  format?: NumericInputFormat;
  maxDigits?: number;
  maxValue?: number;
  maxDecimalDigits?: number;
}

export function NumericInput({
  value,
  onValueChange,
  format = 'integer',
  maxDigits,
  maxValue,
  maxDecimalDigits = 2,
  ...props
}: NumericInputProps) {
  const isDecimal = format === 'decimal';
  const rawValue = isDecimal
    ? sanitizeDecimalInput(String(value ?? ''), { maxDigits, maxValue, maxDecimalDigits })
    : sanitizeNumericInput(String(value ?? ''), { maxDigits, maxValue });
  const displayValue =
    format === 'integer'
      ? rawValue
      : isDecimal
        ? formatGroupedDecimalInput(rawValue)
        :
        formatGroupedInput(rawValue, format === 'vnd' ? '.' : ',');

  return (
    <Input
      {...props}
      type='text'
      value={displayValue}
      inputMode={isDecimal ? 'decimal' : 'numeric'}
      pattern={isDecimal ? undefined : '[0-9]*'}
      onChange={(event) =>
        onValueChange(
          isDecimal
            ? sanitizeDecimalInput(event.target.value, { maxDigits, maxValue, maxDecimalDigits })
            : sanitizeNumericInput(event.target.value, { maxDigits, maxValue })
        )
      }
    />
  );
}

interface NumericInputLimits {
  maxDigits?: number;
  maxValue?: number;
}

function sanitizeNumericInput(
  value: string,
  { maxDigits, maxValue }: NumericInputLimits = {}
): string {
  let sanitized = value.replace(/\D/g, '').replace(/^0+(?=\d)/, '');

  if (maxDigits !== undefined) {
    sanitized = sanitized.slice(0, maxDigits);
  }

  if (sanitized && maxValue !== undefined && Number(sanitized) > maxValue) {
    return String(maxValue);
  }

  return sanitized;
}

function sanitizeDecimalInput(
  value: string,
  { maxDigits, maxValue, maxDecimalDigits }: NumericInputLimits & { maxDecimalDigits: number }
): string {
  const cleaned = value.replace(/[^\d.]/g, '');
  const dotIndex = cleaned.indexOf('.');
  const [rawInteger, rawDecimal] =
    dotIndex === -1
      ? [cleaned, undefined]
      : [cleaned.slice(0, dotIndex), cleaned.slice(dotIndex + 1).replace(/\./g, '')];

  let integerPart = rawInteger.replace(/^0+(?=\d)/, '');
  if (maxDigits !== undefined) {
    integerPart = integerPart.slice(0, maxDigits);
  }
  const decimalPart = rawDecimal?.slice(0, maxDecimalDigits);

  const sanitized = decimalPart !== undefined ? `${integerPart}.${decimalPart}` : integerPart;

  if (sanitized && maxValue !== undefined && Number(sanitized) > maxValue) {
    return String(maxValue);
  }

  return sanitized;
}

function formatGroupedInput(value: string, separator = ','): string {
  return value.replace(/\B(?=(\d{3})+(?!\d))/g, separator);
}

function formatGroupedDecimalInput(value: string): string {
  const dotIndex = value.indexOf('.');
  if (dotIndex === -1) return formatGroupedInput(value);
  return `${formatGroupedInput(value.slice(0, dotIndex))}${value.slice(dotIndex)}`;
}
