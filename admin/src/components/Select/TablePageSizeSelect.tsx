import DropdownSelect from "./DropdownSelect";

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100].map((size) => ({
  label: String(size),
  value: size,
}));

type TablePageSizeSelectProps = {
  value: number;
  onChange: (limit: number) => void;
};

export default function TablePageSizeSelect({
  value,
  onChange,
}: TablePageSizeSelectProps) {
  return (
    <DropdownSelect
      variant="compact"
      value={value}
      onValueChange={(nextValue) => onChange(Number(nextValue))}
      options={PAGE_SIZE_OPTIONS}
      triggerClassName="h-8 w-[4.75rem] px-2"
      contentClassName="min-w-[4.75rem]"
    />
  );
}
