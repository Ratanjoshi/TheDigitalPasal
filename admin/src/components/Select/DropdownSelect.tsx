import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ChevronDown } from "lucide-react";
import { FieldError } from "react-hook-form";
import { cn } from "@/lib/utils";
import useTranslation from "@/locale/useTranslation";
import { useHoverDropdown } from "@/hooks/useHoverDropdown";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  flattenSelectOptions,
  type SelectOption,
  valuesMatch,
} from "./types";

export type DropdownSelectVariant = "standard" | "floating" | "compact";

export interface DropdownSelectProps {
  value?: string | number | null;
  onChange?: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  onValueChange?: (value: string | number) => void;
  onBlur?: () => void;
  name?: string;
  id?: string;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
  contentClassName?: string;
  variant?: DropdownSelectVariant;
  label?: string | ReactNode;
  error?: string | FieldError;
  openOnHover?: boolean;
  isRequired?: boolean;
  leftSection?: ReactNode;
  rightSection?: ReactNode;
}

const DropdownSelect = forwardRef<HTMLButtonElement, DropdownSelectProps>(
  (
    {
      value,
      onChange,
      onValueChange,
      onBlur,
      name,
      id,
      options,
      placeholder = "Select an option",
      disabled = false,
      className,
      triggerClassName,
      contentClassName,
      variant = "standard",
      label,
      error,
      openOnHover = false,
      isRequired = false,
      leftSection,
      rightSection,
    },
    ref,
  ) => {
    const translate = useTranslation();
    const triggerRef = useRef<HTMLButtonElement>(null);
    const [menuWidth, setMenuWidth] = useState<number | undefined>();
    const flatOptions = useMemo(() => flattenSelectOptions(options), [options]);
    const { isOpen, setIsOpen, hoverHandlers } = useHoverDropdown(
      openOnHover && !disabled,
    );

    useEffect(() => {
      if (!isOpen || !triggerRef.current) return;
      setMenuWidth(triggerRef.current.offsetWidth);
    }, [isOpen, flatOptions.length]);

    useImperativeHandle(ref, () => triggerRef.current as HTMLButtonElement);

    const hasValue = flatOptions.some((option) => valuesMatch(value, option.value));
    const selectedOption = flatOptions.find((option) =>
      valuesMatch(value, option.value),
    );
    const displayLabel = selectedOption?.label || placeholder;
    const errorMessage =
      typeof error === "string" ? error : error?.message;

    const emitChange = (nextValue: string | number) => {
      onValueChange?.(nextValue);
      onChange?.({
        target: { value: String(nextValue), name: name ?? "" },
      } as React.ChangeEvent<HTMLSelectElement>);
      onBlur?.();
    };

    const triggerClasses = cn(
      "flex w-full items-center justify-between gap-2 border bg-white text-left text-[16px] transition outline-none",
      variant === "floating" &&
        "rounded-md border-gray-300 px-3 py-3 focus:border-inputBg focus:ring-[0.5px] focus:ring-inputBg",
      variant === "standard" &&
        "h-10 rounded-lg border-gray-300 px-3 py-2 focus:border-primaryColor/40 focus:ring-2 focus:ring-primaryColor/15",
      variant === "compact" &&
        "h-9 rounded-lg border-gray-200 bg-gray-50/80 px-3 py-2 focus:border-primaryColor/40 focus:bg-white focus:ring-2 focus:ring-primaryColor/15",
      errorMessage && "border-red-500 focus:border-red-500 focus:ring-red-500/15",
      disabled
        ? "cursor-not-allowed opacity-60"
        : "hover:border-gray-400",
      triggerClassName,
    );

    const content = (
      <>
        <DropdownMenu
          open={isOpen && !disabled}
          onOpenChange={setIsOpen}
          modal={false}
        >
          <DropdownMenuTrigger asChild>
            <button
              ref={triggerRef}
              id={id}
              type="button"
              disabled={disabled}
              aria-haspopup="listbox"
              aria-expanded={isOpen}
              className={triggerClasses}
            >
              {leftSection}
              <span
                className={cn(
                  "min-w-0 flex-1 truncate text-gray-900",
                  !hasValue && variant === "floating" && "text-transparent",
                  !hasValue && variant !== "floating" && "text-gray-400",
                )}
              >
                {hasValue ? selectedOption?.label : displayLabel}
              </span>
              <ChevronDown className="h-4 w-4 shrink-0 text-gray-500" />
              {rightSection}
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="start"
            sideOffset={2}
            collisionPadding={16}
            style={{
              minWidth: menuWidth ? `${menuWidth}px` : undefined,
              width: menuWidth ? `${menuWidth}px` : undefined,
              maxWidth: "calc(100vw - 2rem)",
            }}
            className={cn(
              "max-h-60 overflow-y-auto overflow-x-hidden bg-white p-1 text-gray-900",
              contentClassName,
            )}
            {...hoverHandlers}
          >
            {flatOptions.length === 0 ? (
              <div className="px-2 py-1.5 text-sm text-gray-500">
                No options
              </div>
            ) : (
              flatOptions.map((option) => {
                const selected = valuesMatch(value, option.value);
                return (
                  <DropdownMenuItem
                    key={String(option.value)}
                    className={cn(
                      "cursor-pointer text-gray-900",
                      selected && "bg-gray-100 font-medium",
                    )}
                    title={option.label}
                    onSelect={(event) => {
                      event.preventDefault();
                      emitChange(option.value);
                      setIsOpen(false);
                    }}
                  >
                    <span className="min-w-0 flex-1 truncate text-gray-900">
                      {option.label}
                    </span>
                    {selected ? (
                      <span className="shrink-0 text-xs text-primaryColor">
                        ✓
                      </span>
                    ) : null}
                  </DropdownMenuItem>
                );
              })
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        {variant === "floating" && label ? (
          <label
            className={cn(
              "pointer-events-none absolute left-3 bg-white px-1 text-gray-500 transition-all duration-200 ease-in-out",
              isOpen || hasValue
                ? "-top-2 text-xs font-medium text-black"
                : "top-3 text-base",
            )}
          >
            {typeof label === "string" ? translate(label) : label}
          </label>
        ) : null}
      </>
    );

    if (variant === "floating") {
      return (
        <div className={cn("relative", className)} {...hoverHandlers}>
          {content}
          {errorMessage ? (
            <span className="mt-1 block text-sm text-red-500">
              {errorMessage}
            </span>
          ) : null}
        </div>
      );
    }

    return (
      <div className={cn("flex flex-col gap-1", className)} {...hoverHandlers}>
        {label ? (
          <label
            className={cn(
              "flex flex-col gap-1",
              variant === "compact"
                ? "text-xs font-medium text-gray-500"
                : undefined,
            )}
            htmlFor={id}
          >
            <span
              className={cn(
                variant === "compact"
                  ? "mb-0.5 block text-xs font-medium text-gray-500"
                  : "input-label",
              )}
            >
              {typeof label === "string" ? translate(label) : label}
              {isRequired ? <span className="text-red-500"> *</span> : null}
            </span>
            <div className="flex items-center gap-2">{content}</div>
          </label>
        ) : (
          <div className="flex items-center gap-2">{content}</div>
        )}

        {errorMessage ? (
          <span className="text-sm text-red-500">{errorMessage}</span>
        ) : null}
      </div>
    );
  },
);

DropdownSelect.displayName = "DropdownSelect";

export default DropdownSelect;
