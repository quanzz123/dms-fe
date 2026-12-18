export const toApiId = (value: string | number | null | undefined) => {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
};

export const toRequiredApiId = (value: string | number) => Number(value);

export const toUiId = (value: string | number | null | undefined) =>
  value == null ? '' : String(value);
