export type SelectOption = {
  label: string;
  value: string | number;
  options?: { label: string; value: string | number }[];
};

export function flattenSelectOptions(options: SelectOption[]) {
  const flat: { label: string; value: string | number }[] = [];

  for (const option of options) {
    if (option.options?.length) {
      flat.push(...option.options);
      continue;
    }

    if (option.value !== undefined && option.value !== null) {
      flat.push({ label: option.label, value: option.value });
    }
  }

  return flat;
}

export function valuesMatch(
  current: string | number | null | undefined,
  candidate: string | number,
) {
  return String(current ?? "") === String(candidate);
}
