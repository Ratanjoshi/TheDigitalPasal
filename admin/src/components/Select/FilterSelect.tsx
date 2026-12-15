import { forwardRef } from "react";
import DropdownSelect from "./DropdownSelect";
import type { SelectOption } from "./types";

interface FilterSelectProps {
  label: string;
  value: string | number | null | undefined;
  handleChange: (value: string | number) => void;
  options: SelectOption[];
  className?: string;
  triggerClassName?: string;
  openOnHover?: boolean;
}

export const FilterSelect = forwardRef<HTMLDivElement, FilterSelectProps>(
  (
    {
      label,
      value,
      handleChange,
      options,
      className,
      triggerClassName,
      openOnHover = false,
    },
    ref,
  ) => {
    return (
      <div ref={ref} className={className}>
        <DropdownSelect
          variant="floating"
          label={label}
          value={value}
          onValueChange={handleChange}
          options={options}
          triggerClassName={triggerClassName}
          openOnHover={openOnHover}
        />
      </div>
    );
  },
);

FilterSelect.displayName = "FilterSelect";
