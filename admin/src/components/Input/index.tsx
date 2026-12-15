import React, { forwardRef, useId, useState } from "react";
import { FieldError } from "react-hook-form";
import "./input.css";
import useTranslation from "@/locale/useTranslation";
import {
  MOBILE_DIGIT_COUNT,
  normalizeMobilePrefix,
  normalizePhoneDigits,
} from "@/utils/phoneValidation";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string | React.ReactNode;
  error?: string | FieldError;
  className?: string;
  leftSection?: React.ReactNode;
  rightSection?: React.ReactNode;
  isRequired?: boolean;
  /** Keep digits only (for mobile / phone numbers). */
  digitsOnly?: boolean;
  /** Allow + and digits (for mobile prefix like +977). */
  phonePrefix?: boolean;
  /** Max digits when digitsOnly is true (default 10). */
  maxDigits?: number;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      className,
      leftSection,
      rightSection,
      type = "text",
      isRequired,
      id,
      digitsOnly = false,
      phonePrefix = false,
      maxDigits = MOBILE_DIGIT_COUNT,
      onChange,
      ...rest
    },
    ref,
  ) => {
    const translate = useTranslation();
    const generatedId = useId();
    const inputId = id ?? rest.name ?? generatedId;
    const [showPasswordVisibility, setShowPasswordVisibility] =
      useState<boolean>(false);

    const handlePasswordVisibility = (
      event: React.MouseEvent<HTMLButtonElement>,
    ) => {
      event.preventDefault();
      setShowPasswordVisibility((prev) => !prev);
    };

    const labelText =
      typeof label === "string" ? translate(label) : label;

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      if (digitsOnly) {
        event.target.value = normalizePhoneDigits(event.target.value, maxDigits);
      } else if (phonePrefix) {
        event.target.value = normalizeMobilePrefix(event.target.value);
      }
      onChange?.(event);
    };

    const field = (
      <div
        className={`input-wrapper ${
          type === "checkbox" ? "input-checkbox-wrapper" : ""
        } ${rest.disabled ? "opacity-90 cursor-not-allowed" : "opacity-100"}`}
      >
        {leftSection && (
          <div className="input-left-section">{leftSection}</div>
        )}
        <input
          ref={ref}
          id={inputId}
          type={
            type === "password" && showPasswordVisibility
              ? "text"
              : digitsOnly || phonePrefix
                ? "tel"
                : type
          }
          inputMode={digitsOnly ? "numeric" : rest.inputMode}
          autoComplete={digitsOnly ? "tel" : rest.autoComplete}
          maxLength={
            digitsOnly
              ? maxDigits
              : phonePrefix
                ? 5
                : rest.maxLength
          }
          className={`input-field ${error ? "input-error-field" : ""}  ${rest.disabled ? "cursor-not-allowed" : "cursor-text"}`}
          {...rest}
          onChange={handleChange}
        />
        {type === "password" && (
          <button
            type="button"
            className="input-right-section cursor-pointer"
            onClick={handlePasswordVisibility}
            aria-label={
              showPasswordVisibility ? "Hide password" : "Show password"
            }
          >
            {showPasswordVisibility ? "🙈" : "👁️"}
          </button>
        )}
        {rightSection && (
          <div className="input-right-section">{rightSection}</div>
        )}
      </div>
    );

    return (
      <div className={`input-container ${className || ""}`}>
        {label ? (
          <label className="input-label-wrap" htmlFor={inputId}>
            <span className="input-label">
              {labelText}{" "}
              {isRequired && <span className="text-red-500">*</span>}
            </span>
            {field}
          </label>
        ) : (
          field
        )}
        {error && (
          <span className="input-error">
            {typeof error === "string" ? error : error.message}
          </span>
        )}
      </div>
    );
  },
);

Input.displayName = "Input"; // Needed for forwardRef components

export default Input;
