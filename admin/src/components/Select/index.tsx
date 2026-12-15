import React, { forwardRef, ReactNode } from "react";
import { FieldError } from "react-hook-form";
import DropdownSelect from "./DropdownSelect";
import type { SelectOption } from "./types";

interface SelectProps extends Omit<
  React.ComponentProps<typeof DropdownSelect>,
  "options" | "variant"
> {
  options: SelectOption[];
  label?: string | ReactNode;
  error?: string | FieldError;
  className?: string;
  leftSection?: React.ReactNode;
  rightSection?: React.ReactNode;
  required?: boolean;
}

const Select = forwardRef<HTMLButtonElement, SelectProps>(
  (
    {
      label,
      error,
      className,
      leftSection,
      rightSection,
      options,
      isRequired,
      required,
      placeholder = "Select an option",
      ...rest
    },
    ref,
  ) => {
    return (
      <DropdownSelect
        ref={ref}
        variant="standard"
        label={label}
        error={error}
        className={className}
        leftSection={leftSection}
        rightSection={rightSection}
        options={options}
        placeholder={placeholder}
        isRequired={isRequired ?? Boolean(required)}
        {...rest}
      />
    );
  },
);

Select.displayName = "Select";

export default Select;
export { default as DropdownSelect } from "./DropdownSelect";
export type { SelectOption } from "./types";
